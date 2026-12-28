import { strict as assert } from 'node:assert';
import test from 'node:test';
import { findAiPlayForPlayer } from '../src/ai.js';
import { createDeck, takeCardsFromHand } from '../src/cards.js';
import { analyzePlay } from '../src/rules.js';

function cards(input: string) {
  return takeCardsFromHand(createDeck(), input);
}

function state(hand: ReturnType<typeof cards>) {
  return [{ hand: cards('3 3 4 4 5 5') }, { hand: cards('3 4 5 6 7 8 9 10') }, { hand }];
}

test('农民在辅助模式下不抢队友已经压住的牌', () => {
  const previousPlay = analyzePlay(cards('4 4 4 4'))!;
  const hand = cards('SJ BJ 2 A K Q J 10');
  const play = findAiPlayForPlayer(hand, {
    playerIndex: 2,
    landlordIndex: 0,
    players: [{ hand: cards('3 3 4') }, { hand: cards('3') }, { hand }],
    previousPlay,
    lastPlayer: 1,
    random: () => 0.9,
  });

  assert.equal(play, undefined);
});

test('地主不会使用农民辅助策略', () => {
  const previousPlay = analyzePlay(cards('3'))!;
  const hand = cards('4 5 6 7 8 9 10 J');
  const play = findAiPlayForPlayer(hand, {
    playerIndex: 0,
    landlordIndex: 0,
    players: state(hand),
    previousPlay,
  });

  assert.equal(play?.cards[0]?.rank, '4');
});

test('辅助队友时优先出能压住地主的最小单张', () => {
  const previousPlay = analyzePlay(cards('3'))!;
  const hand = cards('4 5 6 7 8 9 10 J');
  const play = findAiPlayForPlayer(hand, {
    playerIndex: 2,
    landlordIndex: 0,
    players: state(hand),
    previousPlay,
    lastPlayer: 0,
  });

  assert.equal(play?.kind, 'single');
  assert.equal(play?.cards[0]?.rank, '4');
});

test('没有可用单张时辅助队友出最小对子，队友两张牌时仍优先对子', () => {
  const previousPlay = analyzePlay(cards('3 3'))!;
  const hand = cards('4 4 5 5 6 6 7 7');
  const play = findAiPlayForPlayer(hand, {
    playerIndex: 2,
    landlordIndex: 0,
    players: [{ hand: cards('3 3 4 4 5 5') }, { hand: cards('3 4') }, { hand }],
    previousPlay,
    lastPlayer: 0,
  });

  assert.equal(play?.kind, 'pair');
  assert.equal(play?.cards[0]?.rank, '4');
});

test('玩家要不起后机器人选择当前能出的最多张数牌型', () => {
  const previousPlay = analyzePlay(cards('3'))!;
  const hand = cards('4 4 4 4 5 5 6 6 7 7 8 8');
  const play = findAiPlayForPlayer(hand, {
    playerIndex: 0,
    players: [{ hand }, { hand: cards('3') }, { hand: cards('4 5 6') }],
    previousPlay,
    preferMostCards: true,
  });

  assert.equal(play?.kind, 'bomb');
  assert.equal(play?.cards.length, 4);
});
