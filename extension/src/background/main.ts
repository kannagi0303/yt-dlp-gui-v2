import { RECOGNIZE_URL, type RecognitionReply } from '../shared/recognition-client';
import { recognizeUrl } from './recognition';
import { registerXmpMessages } from './xmp';
import { registerFormatSolver } from './format-solver';
import './background.js';

chrome.runtime.onMessage.addListener((message, sender, send: (reply: RecognitionReply) => void) => {
  if (message?.type !== RECOGNIZE_URL || sender.id !== chrome.runtime.id
      || !sender.url?.startsWith(chrome.runtime.getURL('/'))) return;
  recognizeUrl(message.url).then(
    value => send({ ok: true, value }),
    error => send({ ok: false, error: error instanceof Error ? error.message : 'Recognition failed' }),
  );
  return true;
});

registerXmpMessages();
registerFormatSolver();
