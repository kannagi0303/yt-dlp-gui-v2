use super::*;

pub(super) fn run_http_cache_downloader(
    stream: MusicHttpCacheDownloadInfo,
    paths: MusicCachePaths,
    cache_state: Arc<CacheTransferState>,
    cancel_requested: Option<Arc<AtomicBool>>,
) -> Result<(), String> {
    if stream.direct_url.trim().is_empty() {
        return Err("The completed Music cache is no longer available; resolve the audio source again.".to_owned());
    }
    let info = stream.manifest_info();
    let existing = read_music_cache_manifest(&paths.manifest);
    let mut offset = existing
        .filter(|manifest| !manifest.complete && manifest.audio_only
            && manifest.matches_stream(&info.source_url, &info.ext, &info.format_id, &info.acodec))
        .and_then(|manifest| normalize_ranges(manifest.ranges).into_iter().next())
        .filter(|range| range.start == 0
            && range.end <= regular_music_cache_length(&paths.media).unwrap_or(0))
        .map_or(0, |range| range.end);
    // A saved prefix is only a candidate. Do not let a decoder read it before
    // this response verifies every byte. No signed URL or HTTP credentials are
    // persisted. Strong validators are scoped to this transfer only.
    cache_state.seed_ranges(Vec::new());
    cache_state.set_complete(false);
    let mut total = None;
    let mut identity = None;
    let mut retry_count = 0;
    loop {
        let mut prefix_invalid = false;
        let result = download_cache_response(
            &stream, &paths, &cache_state, offset, &mut total, &mut identity,
            &mut prefix_invalid, cancel_requested.as_ref(),
        );
        if prefix_invalid {
            // Do not truncate or reset ranges exposed to an active reader.
            // Invalidate the persisted prefix for the next independent task.
            write_cache_manifest(&paths, &info, false, None, Vec::new())?;
            return result.and_then(|_| Err("Audio cache prefix is no longer valid.".to_owned()));
        }
        offset = offset.max(cache_state.contiguous_end_from_start());
        let ranges = (offset > 0).then_some(MusicCacheRange { start: 0, end: offset })
            .into_iter().collect();
        match result {
            Ok(true) => {
                write_cache_manifest(&paths, &info, true, total, cache_state.ranges_snapshot())?;
                cache_state.set_complete(true);
                return Ok(());
            }
            Ok(false) => {
                // A successful partial response must advance the offset.
                retry_count = 0;
                write_cache_manifest(&paths, &info, false, total, ranges)?;
            }
            Err(error) => {
                write_cache_manifest(&paths, &info, false, total, ranges)?;
                if music_cache_cancel_requested(cancel_requested.as_ref())
                    || offset == 0 || retry_count >= 8 {
                    return Err(error);
                }
                retry_count += 1;
                eprintln!("[music-stream] retrying audio cache download ({retry_count}/8): {error}");
                thread::sleep(Duration::from_millis(700));
            }
        }
    }
}

#[derive(Clone, PartialEq, Eq)]
struct ResumeIdentity {
    // HTTP strong ETags identify representations of a resource, not arbitrary
    // other URLs. A redirected URL must match too, before any 206 is appended.
    url: String,
    etag: String,
}

fn response_identity(response: &reqwest::Response) -> Option<ResumeIdentity> {
    let tags = response.headers().get_all("etag");
    let mut values = tags.iter();
    let etag = values.next()?.to_str().ok()?;
    if values.next().is_some() || etag.len() < 2 || !etag.starts_with('"')
        || !etag.ends_with('"') || etag[1..etag.len()-1].bytes().any(|b| b == b'"' || b <= 0x20 || b == 0x7f) {
        return None;
    }
    Some(ResumeIdentity { url: response.url().as_str().to_owned(), etag: etag.to_owned() })
}

struct ResponseRange {
    start: u64,
    end: Option<u64>, // Exclusive.
    total: Option<u64>,
}

impl ResponseRange {
    fn from_response(
        status: u16,
        offset: u64,
        length: Option<u64>,
        content_range: Option<&str>,
    ) -> Result<Self, String> {
        match status {
            200 if content_range.is_none() && length.is_none_or(|length| length >= offset) => {
                Ok(Self {
                    start: 0,
                    end: length,
                    total: length,
                })
            }
            206 => {
                let invalid = || {
                    "Audio cache received an invalid or mismatched HTTP Content-Range.".to_owned()
                };
                let (range, total) = content_range
                    .and_then(|value| value.strip_prefix("bytes "))
                    .and_then(|value| value.split_once('/'))
                    .ok_or_else(invalid)?;
                let (start, end) = range.split_once('-').ok_or_else(invalid)?;
                let start = start.parse::<u64>().map_err(|_| invalid())?;
                let end = end
                    .parse::<u64>()
                    .ok()
                    .and_then(|value| value.checked_add(1))
                    .ok_or_else(invalid)?;
                let total = total.parse::<u64>().map_err(|_| invalid())?;
                if start != offset
                    || end <= start
                    || end > total
                    || length.is_some_and(|len| len != end - start)
                {
                    return Err(invalid());
                }
                Ok(Self {
                    start,
                    end: Some(end),
                    total: Some(total),
                })
            }
            _ => Err(format!(
                "Could not resume audio stream cache: unexpected HTTP {status} response."
            )),
        }
    }
}

fn download_cache_response(
    stream: &MusicHttpCacheDownloadInfo,
    paths: &MusicCachePaths,
    cache_state: &CacheTransferState,
    offset: u64,
    known_total: &mut Option<u64>,
    identity: &mut Option<ResumeIdentity>,
    prefix_invalid: &mut bool,
    cancel_requested: Option<&Arc<AtomicBool>>,
) -> Result<bool, String> {
    let check_cancelled = || {
        if music_cache_cancel_requested(cancel_requested) {
            Err("Music cache download cancelled.".to_owned())
        } else {
            Ok(())
        }
    };
    check_cancelled()?;
    let mut headers = stream
        .headers
        .iter()
        .filter(|(name, value)| {
            !name.trim().is_empty()
                && !value.trim().is_empty()
                && !name.trim().eq_ignore_ascii_case("range")
                && !name.trim().eq_ignore_ascii_case("accept-encoding")
                && !name.trim().eq_ignore_ascii_case("if-range")
                && !name.trim().eq_ignore_ascii_case("if-none-match")
                && !name.trim().eq_ignore_ascii_case("if-modified-since")
                && !name.trim().eq_ignore_ascii_case("if-match")
                && !name.trim().eq_ignore_ascii_case("if-unmodified-since")
        })
        .map(|(name, value)| (name.trim().to_owned(), value.trim().to_owned()))
        .collect::<Vec<_>>();
    headers.push(("Accept-Encoding".to_owned(), "identity".to_owned()));
    let requested_identity = identity.clone().filter(|_| offset > 0
        && cache_state.contiguous_end_from_start() == offset);
    if let Some(validator) = requested_identity.as_ref() {
        headers.push(("Range".to_owned(), format!("bytes={offset}-")));
        headers.push(("If-Range".to_owned(), validator.etag.clone()));
    }
    let mut options = ClientOptions::new("yt-dlp-gui-v2 music stream");
    options.proxy_url = Some(&stream.proxy_url);
    options.danger_accept_invalid_certs = stream.no_check_certificates;
    let client = async_http::build_client(options)?;
    async_http::block_on(async {
        let mut response = async_http::send_get(&client, &stream.direct_url, headers)
            .await
            .map_err(|error| format!("Could not open audio stream cache download: {error}"))?;
        if response
            .headers()
            .get("content-encoding")
            .is_some_and(|value| {
                !value
                    .to_str()
                    .is_ok_and(|encoding| encoding.eq_ignore_ascii_case("identity"))
            })
        {
            return Err("Audio cache received an unsupported HTTP Content-Encoding.".to_owned());
        }
        let status = response.status().as_u16();
        let current_identity = response_identity(&response);
        if status == 206 && (requested_identity.is_none() || current_identity != requested_identity) {
            // A 206 without the exact requested strong validator is never
            // appendable. The next bounded attempt must fetch the full body.
            *identity = None;
            return Err("Audio resume response did not match the requested representation.".to_owned());
        }
        if status == 416 && requested_identity.is_some() {
            *identity = None;
            return Err("Audio resume range was rejected; retrying with a full response.".to_owned());
        }
        if status == 200 && response.content_length().is_some_and(|len| len < offset) {
            *prefix_invalid = true;
            return Err("Audio response is shorter than its saved prefix.".to_owned());
        }
        let content_range = response.headers().get("content-range").map(|value| value.to_str().unwrap_or(""));
        let range = match ResponseRange::from_response(status, offset, response.content_length(), content_range) {
            Ok(range) => range,
            Err(error) => { if status == 206 { *identity = None; } return Err(error); }
        };
        if offset > 0 && known_total.zip(range.total).is_some_and(|(previous, current)| previous != current) {
            *prefix_invalid = true;
            return Err("Audio stream size changed while resuming the cache.".to_owned());
        }
        if let Some(total) = range.total {
            *known_total = Some(total);
            cache_state.set_expected_bytes(Some(total));
        }
        // A full response's validator only becomes eligible for a subsequent
        // Range once the old prefix has been completely verified below.
        *identity = if range.start == offset { current_identity.clone() } else { None };

        verify_music_cache_file(&paths.media)?;
        let mut file = OpenOptions::new()
            .create(true)
            .truncate(false)
            .read(true)
            .write(true)
            .open(&paths.media)
            .map_err(|error| format!("Could not open audio stream cache: {error}"))?;
        if file.metadata().map_err(|error| format!("Could not inspect audio cache: {error}"))?.len() < offset {
            *prefix_invalid = true;
            return Err("Saved audio cache prefix disappeared.".to_owned());
        }
        file.set_len(offset)
            .and_then(|()| file.seek(SeekFrom::Start(range.start)))
            .map_err(|error| format!("Could not position audio stream cache: {error}"))?;
        let mut cursor = range.start;
        let mut prefix = Vec::new();
        while let Some(chunk) = response
            .chunk()
            .await
            .map_err(|error| format!("Could not read audio stream cache: {error}"))?
        {
            check_cancelled()?;
            let next = cursor
                .checked_add(chunk.len() as u64)
                .ok_or("Audio cache byte count overflowed.")?;
            if range.end.or(*known_total).is_some_and(|end| next > end) {
                return Err("Audio stream exceeded its declared HTTP byte range.".to_owned());
            }
            // Some servers ignore Range and return 200. Verify the cached
            // prefix before appending so active readers never see a rewrite.
            let overlap = (offset.saturating_sub(cursor)).min(chunk.len() as u64) as usize;
            if overlap > 0 {
                prefix.resize(overlap, 0);
                file.read_exact(&mut prefix)
                    .map_err(|error| format!("Could not verify cached audio prefix: {error}"))?;
                if prefix != chunk[..overlap] {
                    *prefix_invalid = true;
                    return Err("Audio stream changed while resuming the cached prefix.".to_owned());
                }
            }
            if cursor < offset && next >= offset {
                // All saved bytes are now verified, not just the last chunk.
                cache_state.add_range(0, offset);
                *identity = current_identity.clone();
            }
            file.write_all(&chunk[overlap..])
                .map_err(|error| format!("Could not write audio stream cache: {error}"))?;
            cache_state.add_range(cursor + overlap as u64, next);
            cursor = next;
        }
        check_cancelled()?;
        if cursor < offset {
            *prefix_invalid = true;
            return Err("Audio response ended before its saved prefix could be verified.".to_owned());
        }
        if cursor == 0
            || range.end.is_some_and(|end| cursor != end)
            || (range.end.is_none() && known_total.is_some_and(|total| cursor != total))
        {
            return Err(
                "Audio stream ended before completing its declared HTTP byte range.".to_owned(),
            );
        }
        file.sync_all()
            .map_err(|error| format!("Could not sync audio stream cache: {error}"))?;
        let total = *known_total.get_or_insert(cursor);
        cache_state.set_expected_bytes(Some(total));
        Ok(cursor == total)
    })
}
