import type { IconName } from '../shared/icons';

export const icons = {
  shuffle: 'shuffle', previous: 'skip-back', play: 'play', pause: 'pause', next: 'skip-forward',
  repeat: 'repeat', one: 'repeat-1', volume: 'volume-2', remote: 'monitor', artwork: 'list-video',
} as const satisfies Record<string, IconName>;
