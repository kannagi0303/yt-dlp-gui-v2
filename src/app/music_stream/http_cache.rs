use super::*;

pub(super) fn run_http_cache_downloader(
    stream: MusicHttpCacheDownloadInfo,
    paths: MusicCachePaths,
    cache_state: Arc<CacheTransferState>,
    cancel_requested: Option<Arc<AtomicBool>>,
) -> Result<(), String> {
    let info = stream.manifest_info();
    let existing = read_yaml_file::<MusicCacheManifest>(&paths.manifest);
    let prefix = existing
        .filter(|manifest| {
            !manifest.complete
                && manifest.source_url == info.source_url
                && manifest.format_id == info.format_id
                && manifest.ext == info.ext
                && manifest.acodec == info.acodec
        })
        .and_then(|manifest| {
            normalize_ranges(manifest.ranges)
                .into_iter()
                .next()
                .filter(|range| {
                    range.start == 0
                        && range.end <= fs::metadata(&paths.media).ok().map_or(0, |m| m.len())
                })
        });
    cache_state.seed_ranges(prefix.into_iter().collect());
    cache_state.set_complete(false);
    write_cache_manifest(
        &paths,
        &info,
        false,
        cache_state.expected_bytes(),
        cache_state.ranges_snapshot(),
    )?;

    // An extractor estimate or an old manifest can inform progress, but only
    // a validated HTTP response and clean EOF can authorize completion.
    let mut total = None;
    let mut retry_count = 0;
    loop {
        let offset = cache_state.contiguous_end_from_start();
        let result = download_cache_response(
            &stream,
            &paths,
            &cache_state,
            offset,
            &mut total,
            cancel_requested.as_ref(),
        );
        match result {
            Ok(true) => {
                write_cache_manifest(&paths, &info, true, total, cache_state.ranges_snapshot())?;
                cache_state.set_complete(true);
                return Ok(());
            }
            Ok(false) => {
                retry_count = 0;
                write_cache_manifest(&paths, &info, false, total, cache_state.ranges_snapshot())?;
            }
            Err(error) => {
                let _ = write_cache_manifest(
                    &paths,
                    &info,
                    false,
                    total,
                    cache_state.ranges_snapshot(),
                );
                if music_cache_cancel_requested(cancel_requested.as_ref())
                    || cache_state.contiguous_end_from_start() == 0
                    || retry_count >= 8
                {
                    return Err(error);
                }
                retry_count += 1;
                eprintln!(
                    "[music-stream] retrying audio cache download ({retry_count}/8): {error}"
                );
                thread::sleep(Duration::from_millis(700));
            }
        }
    }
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
        })
        .map(|(name, value)| (name.trim().to_owned(), value.trim().to_owned()))
        .collect::<Vec<_>>();
    headers.push(("Accept-Encoding".to_owned(), "identity".to_owned()));
    if offset > 0 {
        headers.push(("Range".to_owned(), format!("bytes={offset}-")));
    }
    let client = async_http::build_client(ClientOptions::new("yt-dlp-gui-v2 music stream"))?;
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
        let content_range = response
            .headers()
            .get("content-range")
            .map(|value| value.to_str().unwrap_or(""));
        let range = ResponseRange::from_response(
            response.status().as_u16(),
            offset,
            response.content_length(),
            content_range,
        )?;
        if offset > 0
            && known_total
                .zip(range.total)
                .is_some_and(|(previous, current)| previous != current)
        {
            return Err("Audio stream size changed while resuming the cache.".to_owned());
        }
        if let Some(total) = range.total {
            *known_total = Some(total);
            cache_state.set_expected_bytes(Some(total));
        }

        let mut file = OpenOptions::new()
            .create(true)
            .truncate(false)
            .read(true)
            .write(true)
            .open(&paths.media)
            .map_err(|error| format!("Could not open audio stream cache: {error}"))?;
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
                    return Err("Audio stream changed while resuming the cached prefix.".to_owned());
                }
            }
            file.write_all(&chunk[overlap..])
                .map_err(|error| format!("Could not write audio stream cache: {error}"))?;
            cache_state.add_range(cursor + overlap as u64, next);
            cursor = next;
        }
        check_cancelled()?;
        if cursor == 0
            || cursor < offset
            || range.end.is_some_and(|end| cursor != end)
            || (range.end.is_none() && known_total.is_some_and(|total| cursor != total))
        {
            return Err(
                "Audio stream ended before completing its declared HTTP byte range.".to_owned(),
            );
        }
        file.flush()
            .map_err(|error| format!("Could not flush audio stream cache: {error}"))?;
        let total = *known_total.get_or_insert(cursor);
        cache_state.set_expected_bytes(Some(total));
        Ok(cursor == total)
    })
}
