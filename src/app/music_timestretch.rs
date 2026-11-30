use std::borrow::Cow;
use std::thread;
#[cfg(debug_assertions)]
use std::time::Duration;

use timestretch::{
    Parameters, PreparedSession, ProcessStatus, SessionConfig, SessionError, TempoRate,
};

use super::music_stream::resample_interleaved_frames;

const MUSIC_MIX_STRETCH_MIN_RATE: f64 = 0.965;
const MUSIC_MIX_STRETCH_MAX_RATE: f64 = 1.035;
const MUSIC_MIX_STRETCH_MIN_GAP: f64 = 0.0065;

#[cfg(debug_assertions)]
const MUSIC_MIX_STRETCH_MAX_SECONDS: f64 = 13.5;
#[cfg(not(debug_assertions))]
const MUSIC_MIX_STRETCH_MAX_SECONDS: f64 = 15.0;

#[cfg(debug_assertions)]
const MUSIC_MIX_STRETCH_MAX_FRAMES: usize = 648_000;
#[cfg(not(debug_assertions))]
const MUSIC_MIX_STRETCH_MAX_FRAMES: usize = 720_000;

#[cfg(debug_assertions)]
const MUSIC_MIX_STRETCH_CHUNK_FRAMES: usize = 256;
#[cfg(not(debug_assertions))]
const MUSIC_MIX_STRETCH_CHUNK_FRAMES: usize = 512;

#[cfg(debug_assertions)]
const MUSIC_MIX_STRETCH_CHUNK_SLEEP_EVERY: usize = 2;
#[cfg(not(debug_assertions))]
const MUSIC_MIX_STRETCH_CHUNK_SLEEP_EVERY: usize = 4;

#[derive(Clone, Debug)]
pub(crate) struct MusicMixStretchResult {
    pub samples: Vec<f32>,
    pub applied_rate: f64,
    pub preserve_pitch: bool,
    pub detail: String,
}

pub(crate) fn stretch_mix_transition_preserve_pitch(
    source: &[f32],
    sample_rate: u32,
    channels: usize,
    transition_source_rate: f64,
) -> Result<MusicMixStretchResult, String> {
    stretch_mix_transition_preserve_pitch_dynamic(
        source,
        sample_rate,
        channels,
        transition_source_rate,
        &[],
    )
}

pub(crate) fn stretch_mix_transition_preserve_pitch_to_frames(
    source: &[f32],
    sample_rate: u32,
    channels: usize,
    transition_source_rate: f64,
    target_output_frames: usize,
) -> Result<MusicMixStretchResult, String> {
    stretch_mix_transition_preserve_pitch_dynamic_to_frames(
        source,
        sample_rate,
        channels,
        transition_source_rate,
        &[],
        target_output_frames,
    )
}

pub(crate) fn stretch_mix_transition_preserve_pitch_high_quality(
    source: &[f32],
    sample_rate: u32,
    channels: usize,
    transition_source_rate: f64,
) -> Result<MusicMixStretchResult, String> {
    let channels = channels.max(1);
    if source.is_empty() || sample_rate == 0 || source.len() < channels {
        return Err("empty transition buffer".to_owned());
    }

    let source_frames = source.len() / channels;
    let source_seconds = source_frames as f64 / sample_rate.max(1) as f64;
    if source_seconds > MUSIC_MIX_STRETCH_MAX_SECONDS
        || source_frames > MUSIC_MIX_STRETCH_MAX_FRAMES
    {
        return Err(format!(
            "preserve-pitch high-quality skipped: preview budget ({source_seconds:.1}s)"
        ));
    }

    let active_rate =
        transition_source_rate.clamp(MUSIC_MIX_STRETCH_MIN_RATE, MUSIC_MIX_STRETCH_MAX_RATE);
    if (active_rate - 1.0).abs() < MUSIC_MIX_STRETCH_MIN_GAP {
        return Ok(MusicMixStretchResult {
            samples: source.to_vec(),
            applied_rate: 1.0,
            preserve_pitch: false,
            detail: "tempo neutral".to_owned(),
        });
    }

    // Preview-worker path: render the short B transition as one offline buffer
    // instead of feeding many tiny realtime chunks.  This is intentionally only
    // used for the mix preview segment, never for the main playback stream.
    let tempo = TempoRate::new(active_rate)
        .map_err(|error| format!("invalid preserve-pitch tempo: {error}"))?;
    let mut stretched =
        render_in_supported_format(source, sample_rate, channels, |audio, rate, channels, _| {
            timestretch::render(
                audio,
                SessionConfig {
                    channels,
                    source_sample_rate: rate,
                    output_sample_rate: rate,
                    parameters: Parameters::keylock(tempo),
                    ..SessionConfig::default()
                },
            )
            .map(|rendered| rendered.samples)
        })
        .map_err(|error| format!("preserve-pitch high-quality stretch failed: {error}"))?;

    trim_denormals_and_non_finite(&mut stretched);
    if stretched.len() < channels {
        return Err("preserve-pitch high-quality stretch produced an empty buffer".to_owned());
    }

    Ok(MusicMixStretchResult {
        samples: stretched,
        applied_rate: active_rate,
        preserve_pitch: true,
        detail: format!(
            "preserve-hq B render {:+.1}% · offline",
            (active_rate - 1.0) * 100.0
        ),
    })
}

pub(crate) fn stretch_mix_transition_preserve_pitch_dynamic(
    source: &[f32],
    sample_rate: u32,
    channels: usize,
    initial_transition_source_rate: f64,
    rate_changes: &[(usize, f64)],
) -> Result<MusicMixStretchResult, String> {
    let channels = channels.max(1);
    if source.is_empty() || sample_rate == 0 || source.len() < channels {
        return Err("empty transition buffer".to_owned());
    }

    let source_frames = source.len() / channels;
    let source_seconds = source_frames as f64 / sample_rate.max(1) as f64;
    if source_seconds > MUSIC_MIX_STRETCH_MAX_SECONDS
        || source_frames > MUSIC_MIX_STRETCH_MAX_FRAMES
    {
        return Err(format!(
            "preserve-pitch stretch skipped: realtime budget ({source_seconds:.1}s)"
        ));
    }

    let initial_rate = initial_transition_source_rate
        .clamp(MUSIC_MIX_STRETCH_MIN_RATE, MUSIC_MIX_STRETCH_MAX_RATE);
    let active_rate = rate_changes
        .iter()
        .fold(initial_rate, |rate, (_, next_rate)| {
            if (next_rate - 1.0).abs() > (rate - 1.0).abs() {
                next_rate.clamp(MUSIC_MIX_STRETCH_MIN_RATE, MUSIC_MIX_STRETCH_MAX_RATE)
            } else {
                rate
            }
        });
    if (active_rate - 1.0).abs() < MUSIC_MIX_STRETCH_MIN_GAP {
        return Ok(MusicMixStretchResult {
            samples: source.to_vec(),
            applied_rate: 1.0,
            preserve_pitch: false,
            detail: "tempo neutral".to_owned(),
        });
    }

    let changes = normalized_rate_changes(rate_changes, source_frames);
    let output_frames = dynamic_output_frame_count(source_frames, initial_rate, &changes);
    let mut stretched = render_dynamic_keylock(
        source,
        sample_rate,
        channels,
        initial_rate,
        &changes,
        output_frames,
    )
    .map_err(|error| format!("preserve-pitch keylock failed: {error}"))?;

    trim_denormals_and_non_finite(&mut stretched);
    if stretched.len() < channels {
        return Err("preserve-pitch stretch produced an empty buffer".to_owned());
    }

    let detail = if changes.is_empty() {
        format!(
            "preserve-stream B micro {:+.1}% · {}f chunks",
            (initial_rate - 1.0) * 100.0,
            MUSIC_MIX_STRETCH_CHUNK_FRAMES
        )
    } else {
        let last_rate = changes
            .last()
            .map(|(_, rate)| *rate)
            .unwrap_or(initial_rate);
        format!(
            "preserve-stream tempo-feather {:+.1}%→{:+.1}% · {} steps · {}f chunks",
            (initial_rate - 1.0) * 100.0,
            (last_rate - 1.0) * 100.0,
            changes.len(),
            MUSIC_MIX_STRETCH_CHUNK_FRAMES
        )
    };

    Ok(MusicMixStretchResult {
        samples: stretched,
        applied_rate: active_rate,
        preserve_pitch: true,
        detail,
    })
}

pub(crate) fn stretch_mix_transition_preserve_pitch_dynamic_to_frames(
    source: &[f32],
    sample_rate: u32,
    channels: usize,
    initial_transition_source_rate: f64,
    rate_changes: &[(usize, f64)],
    target_output_frames: usize,
) -> Result<MusicMixStretchResult, String> {
    let channels = channels.max(1);
    if source.is_empty() || sample_rate == 0 || source.len() < channels {
        return Err("empty transition buffer".to_owned());
    }

    let target_output_frames = target_output_frames.max(1);
    let target_output_samples = target_output_frames.saturating_mul(channels);
    let source_frames = source.len() / channels;
    let source_seconds = source_frames as f64 / sample_rate.max(1) as f64;
    if source_seconds > MUSIC_MIX_STRETCH_MAX_SECONDS
        || source_frames > MUSIC_MIX_STRETCH_MAX_FRAMES
    {
        return Err(format!(
            "preserve-pitch stretch skipped: realtime budget ({source_seconds:.1}s)"
        ));
    }

    let initial_rate = initial_transition_source_rate
        .clamp(MUSIC_MIX_STRETCH_MIN_RATE, MUSIC_MIX_STRETCH_MAX_RATE);
    let active_rate = rate_changes
        .iter()
        .fold(initial_rate, |rate, (_, next_rate)| {
            if (next_rate - 1.0).abs() > (rate - 1.0).abs() {
                next_rate.clamp(MUSIC_MIX_STRETCH_MIN_RATE, MUSIC_MIX_STRETCH_MAX_RATE)
            } else {
                rate
            }
        });
    if (active_rate - 1.0).abs() < MUSIC_MIX_STRETCH_MIN_GAP {
        let mut samples = fit_interleaved_to_frames(source, channels, target_output_frames);
        trim_denormals_and_non_finite(&mut samples);
        return Ok(MusicMixStretchResult {
            samples,
            applied_rate: 1.0,
            preserve_pitch: false,
            detail: "tempo neutral · reservoir-fit".to_owned(),
        });
    }

    let changes = normalized_rate_changes(rate_changes, source_frames);
    let mut stretched = render_dynamic_keylock(
        source,
        sample_rate,
        channels,
        initial_rate,
        &changes,
        target_output_frames,
    )
    .map_err(|error| format!("preserve-pitch keylock failed: {error}"))?;
    stretched.truncate(target_output_samples);

    trim_denormals_and_non_finite(&mut stretched);
    if stretched.len() < channels {
        return Err("preserve-pitch reservoir produced an empty buffer".to_owned());
    }

    let detail = if changes.is_empty() {
        format!(
            "preserve-stream reservoir {:+.1}% · {}f chunks",
            (initial_rate - 1.0) * 100.0,
            MUSIC_MIX_STRETCH_CHUNK_FRAMES
        )
    } else {
        let last_rate = changes
            .last()
            .map(|(_, rate)| *rate)
            .unwrap_or(initial_rate);
        format!(
            "preserve-stream reservoir feather {:+.1}%→{:+.1}% · {} steps · {}f chunks",
            (initial_rate - 1.0) * 100.0,
            (last_rate - 1.0) * 100.0,
            changes.len(),
            MUSIC_MIX_STRETCH_CHUNK_FRAMES
        )
    };

    Ok(MusicMixStretchResult {
        samples: stretched,
        applied_rate: active_rate,
        preserve_pitch: true,
        detail,
    })
}

fn normalized_rate_changes(
    rate_changes: &[(usize, f64)],
    source_frames: usize,
) -> Vec<(usize, f64)> {
    let mut changes: Vec<(usize, f64)> = rate_changes
        .iter()
        .filter_map(|(frame, rate)| {
            (*frame > 0 && *frame < source_frames).then_some((
                *frame,
                rate.clamp(MUSIC_MIX_STRETCH_MIN_RATE, MUSIC_MIX_STRETCH_MAX_RATE),
            ))
        })
        .collect();
    changes.sort_by_key(|(frame, _)| *frame);
    changes.dedup_by(|next, previous| {
        if next.0 == previous.0 {
            previous.1 = next.1;
            true
        } else {
            false
        }
    });
    changes
}

fn dynamic_output_frame_count(
    source_frames: usize,
    initial_rate: f64,
    changes: &[(usize, f64)],
) -> usize {
    let mut output_frames = 0.0_f64;
    let mut previous_source_frame = 0_usize;
    let mut rate = initial_rate;
    for &(source_frame, next_rate) in changes {
        output_frames += source_frame.saturating_sub(previous_source_frame) as f64 / rate;
        previous_source_frame = source_frame;
        rate = next_rate;
    }
    output_frames += source_frames.saturating_sub(previous_source_frame) as f64 / rate;
    output_frames.round().max(1.0) as usize
}

fn render_dynamic_keylock(
    source: &[f32],
    sample_rate: u32,
    channels: usize,
    initial_rate: f64,
    changes: &[(usize, f64)],
    target_output_frames: usize,
) -> Result<Vec<f32>, SessionError> {
    render_in_supported_format(
        source,
        sample_rate,
        channels,
        |audio, rate, channels, multiplier| {
            render_scheduled_keylock(
                audio,
                rate,
                channels,
                initial_rate,
                changes,
                target_output_frames,
                multiplier,
            )
        },
    )
}

fn render_in_supported_format(
    source: &[f32],
    sample_rate: u32,
    channels: usize,
    render: impl Fn(&[f32], u32, usize, usize) -> Result<Vec<f32>, SessionError>,
) -> Result<Vec<f32>, SessionError> {
    if !(8_000..=192_000).contains(&sample_rate)
        || !(1..=8).contains(&channels)
        || source.len() % channels != 0
    {
        return Err(SessionError::InvalidFormat);
    }
    // Keep the previous input range while the new session accepts 32 kHz and up.
    let multiplier = if sample_rate < 32_000 {
        [44_100, 48_000]
            .into_iter()
            .find(|rate| rate % sample_rate == 0)
            .map_or_else(
                || 32_000_u32.div_ceil(sample_rate),
                |rate| rate / sample_rate,
            )
    } else {
        1
    };
    let render_rate = sample_rate * multiplier;
    let source = if multiplier == 1 {
        Cow::Borrowed(source)
    } else {
        Cow::Owned(resample_interleaved_frames(
            source,
            sample_rate,
            render_rate,
            channels,
            None,
        ))
    };

    let samples = if channels <= 2 {
        render(&source, render_rate, channels, multiplier as usize)?
    } else {
        // The session supports mono and stereo. Render channel pairs with identical timing.
        let mut interleaved = Vec::new();
        for first in (0..channels).step_by(2) {
            let end = (first + 2).min(channels);
            let pair_channels = end - first;
            let pair: Vec<f32> = source
                .chunks_exact(channels)
                .flat_map(|frame| frame[first..end].iter().copied())
                .collect();
            let rendered = render(&pair, render_rate, pair_channels, multiplier as usize)?;
            let frames = rendered.len() / pair_channels;
            if first == 0 {
                interleaved.resize(frames * channels, 0.0);
            } else if interleaved.len() / channels != frames {
                return Err(SessionError::InvalidState);
            }
            for (frame, pair) in interleaved
                .chunks_exact_mut(channels)
                .zip(rendered.chunks_exact(pair_channels))
            {
                frame[first..end].copy_from_slice(pair);
            }
        }
        interleaved
    };

    if multiplier == 1 {
        Ok(samples)
    } else {
        Ok(resample_interleaved_frames(
            &samples,
            render_rate,
            sample_rate,
            channels,
            None,
        ))
    }
}

fn render_scheduled_keylock(
    source: &[f32],
    sample_rate: u32,
    channels: usize,
    initial_rate: f64,
    changes: &[(usize, f64)],
    target_output_frames: usize,
    frame_multiplier: usize,
) -> Result<Vec<f32>, SessionError> {
    let mut session = PreparedSession::new(SessionConfig {
        channels,
        source_sample_rate: sample_rate,
        output_sample_rate: sample_rate,
        source_frames: Some((source.len() / channels) as u64),
        parameters: Parameters::keylock(TempoRate::new(initial_rate)?),
        max_commands: changes.len().max(1),
        ..SessionConfig::default()
    })?
    .activate();

    let mut scheduled_output_frame = 0.0_f64;
    let mut previous_source_frame = 0_usize;
    let mut rate = initial_rate;
    for (index, &(source_frame, next_rate)) in changes.iter().enumerate() {
        scheduled_output_frame += source_frame.saturating_sub(previous_source_frame) as f64
            * frame_multiplier as f64
            / rate;
        session.schedule(
            index as u64 + 1,
            scheduled_output_frame.round() as u64,
            Parameters::keylock(TempoRate::new(next_rate)?),
        )?;
        previous_source_frame = source_frame;
        rate = next_rate;
    }

    let target_samples = target_output_frames
        .saturating_mul(frame_multiplier)
        .saturating_mul(channels);
    let mut block = vec![0.0_f32; MUSIC_MIX_STRETCH_CHUNK_FRAMES * channels];
    let mut rendered = Vec::with_capacity(target_samples);
    let mut chunks_processed = 0_usize;

    while !session.finished() && rendered.len() < target_samples {
        match session.advance(4).status {
            ProcessStatus::NeedSource => {
                let request = session.source_request().ok_or(SessionError::InvalidState)?;
                let start = request.start_frame as usize * channels;
                session.supply(request, &source[start..start + request.frames * channels])?;
            }
            ProcessStatus::Fault => {
                return Err(session.fault().unwrap_or(SessionError::InvalidState));
            }
            _ => {}
        }
        while session.next_applied().is_some() {}

        let read_capacity = block.len().min(target_samples - rendered.len());
        let stamp = session.read_output(&mut block[..read_capacity])?;
        if stamp.frames == 0 {
            continue;
        }
        rendered.extend_from_slice(&block[..stamp.frames * channels]);
        session.acknowledge(stamp.consumed(stamp.frames)?)?;

        chunks_processed += 1;
        if chunks_processed % MUSIC_MIX_STRETCH_CHUNK_SLEEP_EVERY == 0 {
            thread::yield_now();
            #[cfg(debug_assertions)]
            thread::sleep(Duration::from_millis(1));
        }
    }

    // Keep the transition reservoir's requested length if the source ends early.
    if !rendered.is_empty() {
        rendered.resize(target_samples, 0.0);
    }
    Ok(rendered)
}

fn fit_interleaved_to_frames(source: &[f32], channels: usize, target_frames: usize) -> Vec<f32> {
    let channels = channels.max(1);
    let source_frame_count = source.len() / channels;
    if source_frame_count == 0 || target_frames == 0 {
        return Vec::new();
    }

    let mut output = Vec::with_capacity(target_frames.saturating_mul(channels));
    for output_frame in 0..target_frames {
        let source_position = if target_frames <= 1 || source_frame_count <= 1 {
            0.0
        } else {
            output_frame as f64 * source_frame_count.saturating_sub(1) as f64
                / target_frames.saturating_sub(1) as f64
        };
        let left = source_position.floor().max(0.0) as usize;
        let right = (left + 1).min(source_frame_count.saturating_sub(1));
        let left = left.min(source_frame_count.saturating_sub(1));
        let frac = (source_position - left as f64).clamp(0.0, 1.0) as f32;
        for channel in 0..channels {
            let a = source
                .get(left.saturating_mul(channels) + channel)
                .copied()
                .unwrap_or(0.0);
            let b = source
                .get(right.saturating_mul(channels) + channel)
                .copied()
                .unwrap_or(a);
            output.push(a + (b - a) * frac);
        }
    }
    output
}

fn trim_denormals_and_non_finite(samples: &mut [f32]) {
    for sample in samples {
        if !sample.is_finite() || sample.abs() < 1.0e-20 {
            *sample = 0.0;
        } else {
            *sample = sample.clamp(-1.0, 1.0);
        }
    }
}
