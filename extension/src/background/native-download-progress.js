/** Preserve the desktop's monotonic per-slot progress. Never infer a row from an item total. */
export function nativeDownloadProgress(data, request, previous = {}, previousItemPercent = 0) {
  const streamProgress = { ...previous };
  const stream = data.stream;
  if (stream === 'postprocess' && Number.isFinite(data.streamPercent)) {
    // The shared worker emits this only after the producer has exited and the
    // actual media family has been verified. Match the desktop stage switch.
    // A fallback encoder can restart this stage; do not fake monotonic conversion.
    streamProgress.video = 100;
    streamProgress.audio = 100;
    streamProgress.postprocess = Math.max(0, Math.min(99, data.streamPercent));
    return { streamProgress, itemPercent: Math.max(previousItemPercent, 99) };
  }
  // Never let a late transfer sample regress a managed conversion stage.
  if (Number.isFinite(streamProgress.postprocess)) {
    return { streamProgress, itemPercent: previousItemPercent };
  }
  const hasStream = ['video', 'audio', 'both', 'subtitle'].includes(stream) && Number.isFinite(data.streamPercent);
  if (hasStream) {
    const percentage = Math.max(0, Math.min(100, data.streamPercent));
    const slots = stream === 'both' ? ['video', 'audio'] : [stream];
    for (const slot of slots) {
      streamProgress[slot] = Math.max(streamProgress[slot] ?? 0, percentage);
    }
  }
  const split = request.contentKind !== 'audio' && !request.videoIsMuxed
    && request.videoFormatId && request.audioFormatId;
  const hasMediaProgress = Number.isFinite(streamProgress.video) || Number.isFinite(streamProgress.audio);
  const percent = request.exportKind ? streamProgress[request.exportKind] ?? previousItemPercent
    : hasMediaProgress
    ? request.contentKind === 'audio' ? streamProgress.audio ?? 0
      : split ? ((streamProgress.video ?? 0) + (streamProgress.audio ?? 0)) / 2
        : Math.max(streamProgress.video ?? 0, streamProgress.audio ?? 0)
    : stream === 'subtitle' ? previousItemPercent : data.percent;
  // Only the terminal delivery event may report 100% for the whole item.
  return {
    streamProgress,
    itemPercent: Math.max(previousItemPercent, Number.isFinite(percent) ? Math.max(0, Math.min(99, percent)) : 0),
  };
}
