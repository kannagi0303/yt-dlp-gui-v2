const ANALYSIS_ACTIONS = new Set(['analyze', 'analyzeSelected', 'analyzeSources', 'analyzeIndexedSources', 'galleryRead']);

export async function withExtractorRecognition(request, matcherReady) {
  if (!ANALYSIS_ACTIONS.has(request.action) && !(request.action === 'download' && request.backend === 'g')) return request;
  const matcher = await matcherReady;
  const { url, y, g } = matcher.classify(request.url);
  return {
    ...request,
    extractorRecognition: {
      url,
      yt: y ? { sourceScope: y.sourceScope, working: y.working ?? null, approximate: y.approximate } : null,
      gallery: g ? { name: g.name, key: g.extractorKey ?? null, approximate: g.approximate,
        delegated: g.metadata?.basis === 'upstream-dispatch' && g.metadata?.postRange === 'delegated' } : null,
    },
  };
}
