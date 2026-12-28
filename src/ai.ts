import type { Card } from './cards';
import { findAiPlays, type Play } from './rules';

export interface AiPlayerState {
  readonly hand: readonly Card[];
}

export interface AiPlayContext {
  readonly playerIndex: number;
  readonly landlordIndex?: number;
  readonly players: readonly AiPlayerState[];
  readonly previousPlay?: Play;
  readonly lastPlayer?: number;
  readonly random?: () => number;
  readonly preferMostCards?: boolean;
}

function getTeammateIndex(playerIndex: number, landlordIndex: number, playerCount: number): number | undefined {
  if (playerIndex === landlordIndex) return undefined;
  return Array.from({ length: playerCount }, (_, index) => index).find(
    (index) => index !== playerIndex && index !== landlordIndex,
  );
}

function chooseRandom<T>(items: readonly T[], random: () => number): T | undefined {
  if (items.length === 0) return undefined;
  const index = Math.min(items.length - 1, Math.floor(random() * items.length));
  return items[index];
}

function chooseSmallSupportPlay(candidates: readonly Play[], teammateHandSize: number, random: () => number): Play | undefined {
  const preferredKind = teammateHandSize === 2 ? 'pair' : 'single';
  const preferred = candidates.filter((candidate) => candidate.kind === preferredKind);
  if (preferred.length > 0) return preferred[0];

  const pair = candidates.filter((candidate) => candidate.kind === 'pair');
  if (pair.length > 0) return pair[0];

  return chooseRandom(candidates, random);
}

function chooseMostCards(candidates: readonly Play[]): Play | undefined {
  return candidates.reduce<Play | undefined>((selected, candidate) => {
    if (!selected || candidate.cards.length > selected.cards.length) return candidate;
    if (candidate.cards.length === selected.cards.length && candidate.mainValue < selected.mainValue) return candidate;
    return selected;
  }, undefined);
}

export function findAiPlayForPlayer(hand: readonly Card[], context: AiPlayContext): Play | undefined {
  const candidates = findAiPlays(hand, context.previousPlay);
  if (candidates.length === 0) return undefined;
  if (context.preferMostCards) return chooseMostCards(candidates);

  const regularPlay = candidates[0];
  const landlordIndex = context.landlordIndex;
  if (landlordIndex === undefined || context.playerIndex === landlordIndex) return regularPlay;

  const teammateIndex = getTeammateIndex(context.playerIndex, landlordIndex, context.players.length);
  if (teammateIndex === undefined) return regularPlay;
  const teammateHandSize = context.players[teammateIndex]?.hand.length;
  if (teammateHandSize === undefined || teammateHandSize >= hand.length - 5) return regularPlay;

  // 队友已经压住地主时，让队友继续保留出牌权，自己不再抢牌。
  if (context.previousPlay && context.lastPlayer === teammateIndex) return undefined;

  const random = context.random ?? Math.random;
  return chooseSmallSupportPlay(candidates, teammateHandSize, random);
}
