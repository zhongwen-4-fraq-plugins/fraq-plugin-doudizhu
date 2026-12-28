import assert from 'node:assert/strict';
import { test } from 'node:test';

import { createDeck, takeCardsFromHand } from '../src/cards.js';
import { analyzePlay } from '../src/rules.js';
import { DoudizhuGame, RoomManager } from '../src/game.js';

test('连续三轮无人叫地主后随机选择地主', async () => {
  const game = new DoudizhuGame('100', '测试玩家', {
    timeoutMs: 10_000,
    random: () => 0,
  });
  game.players[1].hand = [];
  game.players[2].hand = [];
  await game.begin();

  await game.act('100', { type: 'bid', level: 0 });
  await game.act('100', { type: 'bid', level: 0 });
  const events = await game.act('100', { type: 'bid', level: 0 });

  assert.equal(game.landlordIndex, 0);
  assert.equal(game.phase, 'doubling');
  assert.equal(events.some((event) => event.type === 'message' && event.text.includes('随机选择地主')), true);
  game.dispose();
});

test('房间达到上限后拒绝创建，移除后可以复用', () => {
  const manager = new RoomManager(2, { timeoutMs: 10_000 });
  const first = manager.create('1', '一号');
  const second = manager.create('2', '二号');
  assert.throws(() => manager.create('3', '三号'), /2 个房间/);
  manager.remove(first.id);
  const third = manager.create('3', '三号');
  assert.equal(manager.list().length, 2);
  manager.remove(second.id);
  manager.remove(third.id);
});

test('房间超时后自动回收并触发回调', async () => {
  let expired = 0;
  const manager = new RoomManager(1, { timeoutMs: 20 }, () => {
    expired += 1;
  });
  manager.create('1', '一号');
  await new Promise((resolve) => setTimeout(resolve, 60));
  assert.equal(expired, 1);
  assert.equal(manager.list().length, 0);
});

test('机器人随机选择叫地主或不叫', async () => {
  const deck = createDeck();
  const makeGame = (random: () => number) => {
    const game = new DoudizhuGame('100', '测试玩家', { timeoutMs: 10_000, random });
    game.players[1].hand = [deck.find((card) => card.rank === 'A')!];
    game.players[2].hand = [deck.find((card) => card.rank === '2')!];
    return game;
  };

  const passingGame = makeGame(() => 0.1);
  await passingGame.begin();
  const passEvents = await passingGame.act('100', { type: 'bid', level: 0 });
  assert.equal(passEvents.some((event) => event.type === 'message' && event.text === '机器人甲不叫。'), true);
  assert.equal(passEvents.some((event) => event.type === 'message' && event.text === '机器人乙不叫。'), true);
  passingGame.dispose();

  const biddingGame = makeGame(() => 0.9);
  await biddingGame.begin();
  const bidEvents = await biddingGame.act('100', { type: 'bid', level: 0 });
  assert.equal(bidEvents.some((event) => event.type === 'message' && event.text === '机器人甲1分。'), true);
  assert.equal(bidEvents.some((event) => event.type === 'message' && event.text === '机器人乙不叫。'), true);
  biddingGame.dispose();
});

test('用户轮到叫地主、加倍和出牌时收到对应操作提示', async () => {
  const game = new DoudizhuGame('100', '测试玩家', { timeoutMs: 10_000, random: () => 0.9 });
  const beginEvents = await game.begin();
  const biddingPromptIndex = beginEvents.findIndex((event) => event.type === 'turn');
  const bottomIndex = beginEvents.findIndex((event) => event.type === 'bottom');
  const bottomEvent = beginEvents[bottomIndex];
  assert.equal(biddingPromptIndex >= 0 && bottomIndex > biddingPromptIndex, true);
  assert.equal(bottomEvent?.type === 'bottom' && bottomEvent.cards.length, 3);

  const doublingEvents = await game.act('100', { type: 'bid', level: 3 });
  assert.equal(
    doublingEvents.some(
      (event) => event.type === 'turn' && event.playerId === '100' && event.text === '请选择你的加倍方式 [加倍/不加倍/超级加倍]',
    ),
    true,
  );

  const playingEvents = await game.act('100', { type: 'double', level: 0 });
  assert.equal(
    playingEvents.some((event) => event.type === 'turn' && event.playerId === '100' && event.text === '请选择出牌 [出牌 牌面]'),
    true,
  );
  game.dispose();
});


test('真人出牌后发送更新后的私聊手牌', async () => {
  const game = new DoudizhuGame('100', '测试玩家', { timeoutMs: 10_000, random: () => 0.9 });
  game.phase = 'playing';
  game.currentPlayer = 0;
  const previousHandSize = game.players[0].hand.length;
  const card = game.players[0].hand[0]!;

  const events = await game.act('100', { type: 'play', cards: card.label });
  const handEvent = events.find((event) => event.type === 'hand' && event.playerId === '100');

  if (!handEvent || handEvent.type !== 'hand') throw new Error('真人出牌后未发送更新手牌事件');
  assert.equal(handEvent.cards.length, previousHandSize - 1);
  assert.equal(handEvent.cards.some((item) => item.id === card.id), false);
  game.dispose();
});


test('发出更新后的手牌后撤回上一条私聊手牌', async () => {
  const { PrivateHandMessageTracker } = await import('../src/private-hand-message.js');
  const tracker = new PrivateHandMessageTracker();
  const recalled: number[] = [];
  const recall = async (messageSeq: number) => {
    recalled.push(messageSeq);
  };

  await tracker.replace('100', 20, recall);
  await tracker.replace('100', 21, recall);
  await tracker.replace('200', 30, recall);
  await tracker.replace('100', 22, recall);

  assert.deepEqual(recalled, [20, 21]);

  const retryTracker = new PrivateHandMessageTracker();
  const retryAttempts: number[] = [];
  await retryTracker.replace('300', 40, recall);
  await assert.rejects(() =>
    retryTracker.replace('300', 41, async (messageSeq) => {
      retryAttempts.push(messageSeq);
      throw new Error('撤回失败');
    }),
  );
  await retryTracker.replace('300', 42, async (messageSeq) => {
    retryAttempts.push(messageSeq);
  });
  assert.deepEqual(retryAttempts, [40, 40]);
});

test('玩家要不起后机器人从所有可压牌型中出牌数最多的牌型', async () => {
  const deck = createDeck();
  const game = new DoudizhuGame('100', '测试玩家', { timeoutMs: 10_000 });
  game.phase = 'playing';
  game.currentPlayer = 0;
  game.landlordIndex = 1;
  game.previousPlay = analyzePlay(takeCardsFromHand(deck, '3'));
  game.lastPlayer = 2;
  game.players[1].hand = takeCardsFromHand(deck, '4 4 4 4 5 5 6 6 7 7 8 8');
  game.players[2].hand = takeCardsFromHand(deck, '3 3');

  const events = await game.act('100', { type: 'pass' });
  const botPlay = events.find((event) => event.type === 'played' && event.playerId === 'bot-1');

  assert.equal(botPlay?.type === 'played' && botPlay.cards.length, 4);
  assert.equal(botPlay?.type === 'played' && botPlay.cards.every((card) => card.rank === '4'), true);
  game.dispose();
});
