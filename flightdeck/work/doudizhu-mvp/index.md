# 斗地主人机对局 MVP

状态：核心人机对局、群房间、中文指令和图片牌面已实现；手牌已改为私聊发送、明牌改为群内公开。已按 GamePick 经典规则补齐牌型解析、四带二和机器人组合牌生成，并完成地主/农民阵营辅助出牌策略；测试、类型检查和构建通过，真实协议端验证仍待执行。

## Progress
- `v0.1.9` 发布提交 `ccc2a44` 与签名标签已在本地创建并验证；GitHub 推送待重试。my-fraq-app 已通过 pnpm 链接解析本地 `0.1.9`，npm latest 仍为 `0.1.8`。
- 叫地主操作提示发出后，把三张底牌单独渲染到群内，牌间与四周留白均为 12px；布局测试确认图片为 `408x191`，集成测试确认底牌图片发送。测试 23 项、类型检查和构建通过。
- 所有轮到真人的提示统一只发送带 @ 的操作命令；开始叫地主不再附加开局说明，第二轮叫地主、加倍后出牌和两家不要后的出牌权提示不再额外发送重复阶段公告。`pnpm test` 22 项、`pnpm check`、`pnpm build` 通过。
- 删除地主确定后不带 @ 的重复加倍公告，只保留带 @ 和可执行命令的轮到用户提示；插件集成测试确认旧公告不再发送。`pnpm test` 22 项、`pnpm check`、`pnpm build` 均通过。
- `v0.1.8` 发布提交 `ce09275` 与签名标签已推送；GitHub 发布工作流 `52229778952` 成功，npm `0.1.8` 已发布，`my-fraq-app/versions.yml` 已同步为 `0.1.8`，生成应用通过 pnpm 本地链接解析本仓库版本 `0.1.8`，入口 `dist/index.mjs` 存在。
- 开局发牌后，后台通过 `ctx.logger.info` 输出房间编号及两名机器人的初始手牌；插件集成测试断言日志包含两名机器人。
- 变更后 `pnpm test` 通过（22 项），`pnpm check` 与 `pnpm build` 通过；基线也通过。
- `v0.1.7` 已签名并推送，GitHub 发布工作流 `51917080254` 成功，npm `latest` 为 `0.1.7`；`D:\bot\fraq-plugins\my-fraq-app` 的 `versions.yml`、生成应用 manifest 和实际解析包均为 `0.1.7`，`dist/index.mjs` 存在。
- AI 出牌已拆到 `src/ai.ts`：地主沿用普通最小压牌，农民在队友少于自己 5 张以上时进入辅助模式；队友已压地主的牌时直接要不起，地主出牌时优先选择能压住的最小单张，没有单张则选择最小对子，队友剩 2 张时优先对子。
- `src/rules.ts` 新增 `findAiPlays`，为辅助策略提供全部合法压牌候选；新增 `test/ai.test.ts` 覆盖地主、农民让牌、最小单张和最小对子。

- `0.1.6` 已提交并签名打 tag；之后修正了大小王显示图片对应关系，使彩色大王显示为大王、黑白小王显示为小王。


- 每次真人成功出牌后会私聊发送更新后的剩余手牌，并撤回该玩家上一条手牌私聊；群内出牌消息不再撤回。撤回失败时保留旧消息序号，后续发送手牌会重试。大小王点数为大王 17、小王 16；对应牌图也按彩色大王、黑白小王绑定。

- `0.1.5` 已通过测试、类型检查与构建；签名提交 `fd525bc` 和签名标签 `v0.1.5` 已推送。发布工作流 `51899193926` 成功，npm `0.1.5` 已发布且带 SLSA provenance；`my-fraq-app` 的外层链接与 `app/node_modules` 均解析本地 `0.1.5`，`versions.yml` 已同步。

- 真人成功出牌后，插件会撤回该房间上一条群内出牌消息；每个房间独立记录消息序号，并在结束或超时后清除。撤回失败会记录错误但保留当前出牌消息。

- 每次轮到真人操作时，群内会 @ 真人并显示当前阶段可用命令；加倍提示为 `[加倍/不加倍/超级加倍]`，出牌与叫地主阶段也分别给出提示。插件集成测试确认 mention 和加倍指令文案。

- 机器人叫地主现在先独立随机决定叫或不叫；选择叫时仍使用原有手牌强度评分，并且不会低于当前最高叫分。新增固定随机源测试覆盖两种选择和最高分限制。


- Outbound hand, revealed-card, and played-card images are now sorted from high to low in `CardImageRenderer`; game state remains ascending for rule evaluation. Added a regression test for the display sort.
- Release `0.1.3` was the prior release; `v0.1.4` is now published and latest, including `结束游戏` and the ordered post-deal prompt with a real mention. GitHub workflow passed, npm `latest` is `0.1.4` with provenance, and `v0.1.4` is signed.
- Tests, type check, and build passed before publishing `0.1.4`.
- `v0.1.2` was signed, pushed with `main`, and the target `my-fraq-app` was refreshed with a pnpm local link resolving to `0.1.2`; `dist/index.mjs` is present.
- The target npm lockfile remains stale because npm does not support the `link:` protocol used by the pnpm local link; `pnpm-lock.yaml` is the authoritative lockfile for this install.
- `0.1.3` introduced the former `退出游戏` command in `69f1e20`; it has now been renamed to `结束游戏` in the working tree, and the old name is not retained as an alias.
- `my-fraq-app` outer pnpm link resolves to the local repository; `versions.yml` and generated `app/package.json` now pin `0.1.4`, and `app/node_modules/fraq-plugin-doudizhu` resolves the npm `0.1.4` package with `dist/index.mjs` present.
- 现场排查发现 `my-fraq-app/app/package.json` 与 `app/node_modules/fraq-plugin-doudizhu` 曾锁在 `0.1.1`，实际运行入口不含新命令；外层 pnpm 链接不会自动刷新生成应用。`fraq.yml` 设置 `/` prefix，调用需为 `/结束游戏`，并且玩家要在当前群有活动房间。

- 已实现 54 张牌模型、洗牌发牌、基础牌型判断、机器人出牌和牌局状态机。
- 每个群独立维护房间池，默认最多 2 个房间；每个房间固定 1 名真人和 2 名人机。
- 已注册 `开始斗地主`、`明牌`、`叫地主`、`抢地主`、`不叫`、`加倍`、`超级加倍`、`不加倍`、`出牌`、`要不起`。
- 手牌和出牌事件通过 `/image` 目录牌图横向叠放，输出 `base64://` 图片并缓存。
- 操作超时会结束牌局、释放房间并向群发送通知；连续三轮无人叫地主后随机选地主。
- 已补充项目 README，记录安装方式、`fraq.yml` 配置、群聊指令、牌型边界、图片牌面、本地开发命令和当前限制。
- `.github` 的 Issue 模板、发布脚本和 GitHub Actions 工作流已完成斗地主项目化适配。
- 手牌（发牌和地主拿底牌后的手牌）改为通过 `ctx.client.send_private_message` 私聊发送，群内只保留出牌结果和提示文本；私聊失败时在群里提示先加好友并写 `ctx.logger.error`。
- `明牌` 改为在群内公开自己的手牌，消息带玩家名和手牌张数；开局提示同步改成「手牌已通过私聊发送」。
- 新增 `test/plugin.test.ts`：用 `@fraqjs/plugin-mock` 驱动 `注册` → `开始斗地主` → `明牌`，断言手牌只走私聊、群里不出现手牌图片、明牌图片只走群聊。
- 已确认发布失败点在第 10 步「发布到 npm」，后续两个 Release job 被跳过；`npm view` 长期只有 `0.1.0`。
- 根因是 `package.json` 的 `repository.url` 仍指向上游 `fraqjs/fraq-plugin-doudizhu`，与运行工作流的本仓库不一致，可信发布的 provenance 校验因此失败；npm 上的 Trusted Publisher 本身早就配好了。
- 已把 `repository.url` 改成本仓库（commit 67500b6），把 `v0.1.1` 标签重指到该提交并强推；run 35299004203 的发布、检查历史、创建 Release 三个 job 全部成功。
- npm 现在有 `0.1.0` 与 `0.1.1`，`latest` 指向 `0.1.1`，`0.1.1` 带正确的 `repository` 和 `slsa.dev/provenance/v1` 证明；GitHub Release `v0.1.1` 已生成，更新日志只取了改动 `src/` 的 commit。
- 目标工作区已升级：`package.json` 与 `versions.yml` 的斗地主插件改为 `0.1.1`，`pnpm install` 与 `npm install --package-lock-only --legacy-peer-deps` 均已刷新，`node_modules` 解析到 `0.1.1`。
- `fraq start --no-install` 冒烟测试通过：日志出现 `Applying plugin doudizhu`，Hono 正常监听 `127.0.0.1:4649`（端口冲突已消失），只有 milky 的 `127.0.0.1:8787` WebSocket 连不上（协议端没在跑）。
- 冒烟测试进程已全部关闭，4649 端口测试结束后恢复空闲。
- 已按用户指定的 GamePick 经典规则收紧顺子、连对和飞机边界；新增四带两张单牌、四带两对，并让机器人生成三带、飞机和四带组合牌。
- `analyzePlay` 现在接收上一手牌以便在飞机带牌存在歧义时匹配相同牌型与长度；牌局调用已传入 `previousPlay`。
- 玩家注册已改用 `@fraqjs/plugin-kysely` 的 SQLite 服务；`doudizhu` migration 创建注册表，重复注册幂等，重启上下文后仍能识别已注册用户。
- 群聊指令现命名为 `结束游戏`：移除当前玩家的房间、清理计时器与会话引用，并允许立即重新开局；插件集成测试覆盖结束后重开。
- 对局开始时先私聊发送手牌，随后群发两行引导：说明 `[明牌]`，并真实 @ 真人提示发送 `[叫地主/不叫]`；不重复发送“轮到你操作”。集成测试验证顺序、文案和 mention 的 `user_id`。

- 机器人跟牌逻辑新增 `preferMostCards`：真人发送“要不起”后，机器人从 `findAiPlays` 返回的所有可压牌型中按出牌张数降序选择，张数相同取主体点数较小者；无上一手牌的新一轮不继承该偏好。新增 AI 与集成测试，`pnpm test` 25 项、`pnpm check`、`pnpm build` 通过。

## Next

- 在已连接的 Milky 真实群聊中验证中文路由、群聊指令、出牌图片及手牌私聊。
- The `0.1.4` runtime was smoke-started through Fraq, loaded `doudizhu`, and connected its Milky WebSocket; the temporary process was stopped cleanly. Still verify `/结束游戏` and the prompt in a real group game.
- 在真实环境验证私聊：机器人需要和玩家是好友，非好友时确认群内兜底提示是否清楚。
- `0.1.5` 发布完成；下一步继续真实群聊验证，之后根据牌局反馈完善飞机带翅膀、机器人策略和真人 PK 扩展接口。
- 真实环境启动前确认 `fraq.yml` 同时启用 `kysely` 与 `doudizhu`，并确认 `sqliteUrl` 指向持久化位置。
- `fraq install` alone does not regenerate the CLI's `app/package.json`; `fraq start` synced the version lock, regenerated the app, installed `0.1.4`, and completed the runtime smoke check.
- 继续用真实牌局验证四带二与飞机带翅膀的用户输入体验，必要时再明确不同地区规则差异。
- 下一个版本发布前，先核对 `package.json` 的 `repository` / `homepage` 是否仍指向本仓库。
- `0.1.4` 发布与启动冒烟已完成；真实群聊中的实际牌局流程仍待验证。

## Open questions

- 真人 PK 的入座、观战和房间匹配指令尚未定义。

## Read now

- `flightdeck/knowledge/fraq/plugin.md`
- `flightdeck/knowledge/fraq/plugin-message-targets.md`
- `flightdeck/knowledge/doudizhu/image-layout.md`
- `flightdeck/knowledge/doudizhu/classic-rules.md`
- `flightdeck/knowledge/fraq/kysely-persistence.md`
- `flightdeck/knowledge/doudizhu/room-lifecycle.md`

## Read if

- npm 发布提示版本已存在或需要重跑 Release 工作流时，读取 `flightdeck/knowledge/fraq/npm-release-retry.md`。
- 从标签工作流用 OIDC 可信发布、或发布莫名失败时，读取 `flightdeck/knowledge/fraq/npm-trusted-publish.md`。
- git push 到 github.com 超时或被重置时，读取 `flightdeck/knowledge/fraq/github-push-blocked.md`。
- 需要无 gh 查看 Actions 失败步骤时，读取 `flightdeck/knowledge/fraq/actions-status-check.md`。
- 本地链接插件安装后无法加载或指令无响应时，读取 `flightdeck/knowledge/fraq/local-plugin-install.md`。
- Fraq 加载插件后因监听端口被占用而退出时，读取 `flightdeck/knowledge/fraq/runtime-port-conflict.md`。
- 编写 plugin-mock 测试遇到空结果、stub client 报错或上下文已停止时，读取 `flightdeck/knowledge/fraq/plugin-mock-async.md`。
- 复制或调整 `.github` 工作流和 Issue 模板时，读取 `flightdeck/knowledge/fraq/github-workflows.md`。
- 从 PowerShell 改本仓库之外的文件时，读取 `flightdeck/knowledge/tooling/powershell-file-edit.md`。
- 提交或打标签前要确认签名状态时，读取 `flightdeck/knowledge/tooling/git-signing-keys.md`。
