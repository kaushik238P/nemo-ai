/**
 * Shared foundational TypeScript types for Nemo AI.
 */

export type NemoCharacterState =
  | 'idle'
  | 'thinking'
  | 'happy'
  | 'concerned'
  | 'speaking'
  | 'celebrating';

export type DataSourceTag = 'sample' | 'actual' | 'estimated';

export type AsyncStatus = 'idle' | 'loading' | 'success' | 'error';
