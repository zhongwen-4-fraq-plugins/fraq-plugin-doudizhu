import KyselyPlugin from '@fraqjs/plugin-kysely';
import { createMockContext, inmsg } from '@fraqjs/plugin-mock';

import DoudizhuPlugin from '../src/index.js';

import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

const GROUP_ID = 60001;
const USER_ID = 80001;

interface SentMessage {
  user_id?: number;
  group_id?: number;
  message: { type: string; data?: { text?: string; user_id?: number; summary?: string } }[];
}

interface ApiCall {
  endpoint: string;
  params?: unknown;
}

function sentMessages(calls: readonly ApiCall[], endpoint: string): SentMessage[] {
  return calls.filter((call) => call.endpoint === endpoint).map((call) => call.params as SentMessage);
}

function imageCount(messages: readonly SentMessage[]): number {
  return messages.flatMap((item) => item.message).filter((segment) => segment.type === 'image').length;
}

function textOf(messages: readonly SentMessage[]): string {
  return messages
    .flatMap((item) => item.message)
    .map((segment) => segment.data?.text ?? '')
    .join('\n');
}

async function waitFor(condition: () => boolean, timeoutMs = 3_000): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (!condition()) {
    if (Date.now() > deadline) throw new Error('等待斗地主插件响应超时');
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

async function withDatabaseContext(
  databasePath: string,
  run: (ctx: ReturnType<typeof createMockContext>) => Promise<void>,
  turnTimeoutMs = 1_000,
  logMessages: string[] = [],
): Promise<void> {
  const ctx = createMockContext({ logHandler: ({ message }) => logMessages.push(message) });
  ctx.install(KyselyPlugin, { sqliteUrl: databasePath, autoVacuum: { enabled: false } });
  ctx.install(DoudizhuPlugin, { turnTimeoutMs });
  await ctx.start();
  try {
    await run(ctx);
  } finally {
    await ctx.stop();
  }
}

test('注册信息写入 Kysely 数据库并在重启后保留', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'fraq-doudizhu-'));
  const databasePath = join(directory, 'players.sqlite');
  try {
    const logMessages: string[] = [];
    await withDatabaseContext(databasePath, async (ctx) => {
      const calls = ctx.mock.apiCalls;
      const send = (text: string) => ctx.mock.receiveGroup({ groupId: GROUP_ID, userId: USER_ID }, inmsg`${text}`);

      await send('开始斗地主');
      await waitFor(() => sentMessages(calls, 'send_group_message').length === 1);
      assert.match(textOf(sentMessages(calls, 'send_group_message')), /请先发送“注册”/);

      await send('注册');
      await waitFor(() => sentMessages(calls, 'send_group_message').length === 2);
      assert.match(textOf(sentMessages(calls, 'send_group_message')), /注册成功/);

      await send('注册');
      await waitFor(() => sentMessages(calls, 'send_group_message').length === 3);
      assert.match(textOf(sentMessages(calls, 'send_group_message')), /已经注册过/);

      calls.length = 0;
      await send('开始斗地主');
      await waitFor(
        () =>
          sentMessages(calls, 'send_private_message').length > 0 &&
          sentMessages(calls, 'send_group_message').some((message) => message.message[0]?.type === 'mention') &&
          sentMessages(calls, 'send_group_message').some((message) =>
            message.message.some((segment) => segment.type === 'image' && segment.data?.summary === '底牌'),
          ),
      );

      const botHandsLog = logMessages.find((message) => message.includes('斗地主机器人手牌'));
      assert.match(botHandsLog ?? '', /机器人甲: (?:.+ )+.+；机器人乙: (?:.+ )+.+/);
      assert.equal((botHandsLog?.match(/机器人(?:甲|乙):/g) ?? []).length, 2);

      const hands = sentMessages(calls, 'send_private_message');
      const groupMessages = sentMessages(calls, 'send_group_message');
      assert.equal(hands.length, 1);
      assert.equal(hands[0]?.user_id, USER_ID);
      assert.equal(imageCount(hands), 1);
      assert.match(textOf(hands), /手牌/);
      assert.equal(imageCount(sentMessages(calls, 'send_group_message')), 1, '群内只发送底牌图片，不发送手牌图片');
      assert.equal(calls.findIndex((call) => call.endpoint === 'send_private_message') < calls.findIndex((call) => call.endpoint === 'send_group_message'), true);
      assert.equal(groupMessages.length, 2);
      assert.deepEqual(
        groupMessages[0]?.message.find((segment) => segment.type === 'mention')?.data,
        { user_id: USER_ID },
      );
      assert.equal(groupMessages[0]?.message[1]?.data?.text, ' 请选择是否叫地主 [叫地主/不叫]');
      assert.equal(groupMessages[1]?.message.some((segment) => segment.type === 'image' && segment.data?.summary === '底牌'), true);
      assert.doesNotMatch(textOf(groupMessages), /轮到你操作/);

      calls.length = 0;
      await send('叫地主');
      await waitFor(() =>
        sentMessages(calls, 'send_group_message').some(
          (message) => message.message[1]?.data?.text === ' 请选择你的加倍方式 [加倍/不加倍/超级加倍]',
        ),
      );
      const turnMessages = sentMessages(calls, 'send_group_message');
      const turnPrompt = turnMessages.find(
        (message) => message.message[1]?.data?.text === ' 请选择你的加倍方式 [加倍/不加倍/超级加倍]',
      )!;
      assert.doesNotMatch(textOf(turnMessages), /成为地主，底牌已加入手牌/);
      assert.deepEqual(turnPrompt.message[0]?.data, { user_id: USER_ID });
      assert.equal(turnPrompt.message[1]?.data?.text, ' 请选择你的加倍方式 [加倍/不加倍/超级加倍]');

      calls.length = 0;
      await send('明牌');
      await waitFor(() => imageCount(sentMessages(calls, 'send_group_message')) === 1);
      assert.equal(sentMessages(calls, 'send_private_message').length, 0);
      assert.match(textOf(sentMessages(calls, 'send_group_message')), /明牌/);

      await waitFor(() => textOf(sentMessages(calls, 'send_group_message')).includes('超时'));
    }, 1_000, logMessages);

    await withDatabaseContext(databasePath, async (ctx) => {
      const calls = ctx.mock.apiCalls;
      await ctx.mock.receiveGroup({ groupId: GROUP_ID + 1, userId: USER_ID }, inmsg`开始斗地主`);
      await waitFor(() => sentMessages(calls, 'send_private_message').length > 0);
      assert.equal(sentMessages(calls, 'send_private_message')[0]?.user_id, USER_ID);
      assert.doesNotMatch(textOf(sentMessages(calls, 'send_group_message')), /请先发送“注册”/);
      await waitFor(() => textOf(sentMessages(calls, 'send_group_message')).includes('超时'));
    });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test('结束游戏会释放房间，玩家可以重新开局', async () => {
  const directory = mkdtempSync(join(tmpdir(), 'fraq-doudizhu-'));
  const databasePath = join(directory, 'players.sqlite');
  try {
    await withDatabaseContext(
      databasePath,
      async (ctx) => {
        const calls = ctx.mock.apiCalls;
        const send = (text: string) => ctx.mock.receiveGroup({ groupId: GROUP_ID, userId: USER_ID }, inmsg`${text}`);

        await send('注册');
        await waitFor(() => sentMessages(calls, 'send_group_message').length === 1);
        await send('开始斗地主');
        await waitFor(() => sentMessages(calls, 'send_private_message').length === 1);

        await send('结束游戏');
        await waitFor(() => textOf(sentMessages(calls, 'send_group_message')).includes('你已退出本局'));

        await send('开始斗地主');
        await waitFor(() => sentMessages(calls, 'send_private_message').length === 2);
        assert.equal(imageCount(sentMessages(calls, 'send_private_message')), 2);

        await send('结束游戏');
        await waitFor(() => textOf(sentMessages(calls, 'send_group_message')).split('你已退出本局').length === 3);
      },
      10_000,
    );
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
