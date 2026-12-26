import { extractorRecognition } from './recognition';
const ANALYSIS_ACTIONS = new Set(['analyze', 'analyzeSelected', 'analyzeSources', 'analyzeIndexedSources', 'galleryRead']);

export async function withExtractorRecognition(request) {
  if (!ANALYSIS_ACTIONS.has(request.action) && !(request.action === 'download' && request.backend === 'g')) return request;
  if (request.standardAdd) {
    // Legacy Hosts use the preview. A failed preview must not block a Host
    // with its own authoritative Standard Mode index.
    const hint = await extractorRecognition(request.url).catch(() => undefined);
    return hint ? { ...request, extractorRecognition: hint } : request;
  }
  return { ...request, extractorRecognition: await extractorRecognition(request.url) };
}
