# Cockpit — fraq-plugin-doudizhu

Focus: 完成人机斗地主阵营策略并保持群聊/私聊交互回归；后台已加入两名机器人初始手牌日志。

## In flight

- `work/fraq-foundation/`：官方 Fraq CLI 与插件知识已完成，后续实现本插件时复用。
- `work/doudizhu-mvp/`：MVP、手牌私聊/明牌公开、GamePick 经典牌型解析、注册持久化、「结束游戏」命令和开局叫地主引导已完成；`0.1.4` 已安装并通过 Fraq/Milky 启动冒烟。

## Next

- Release `0.1.4` completed with signed tag, successful workflow and npm provenance. `v0.1.5` is signed and pushed, GitHub workflow succeeded, npm `0.1.5` has SLSA provenance, and `my-fraq-app/app` resolves the local linked package at `0.1.5`.
- Release `0.1.4` is published with `结束游戏` and the post-deal @-player bidding guide; `my-fraq-app/app` resolves `0.1.4`, and Fraq loaded the plugin while connected to Milky. The temporary smoke instance has been stopped.
- 下一步在真实群聊验证 `/结束游戏`、发牌/叫地主提示、出牌图片、私聊发牌和好友限制兜底。
- 机器人已支持随机叫地主／不叫，轮到真人操作时会 @ 真人并显示对应命令；群内上一手出牌消息及更新手牌前的旧私聊手牌都会撤回。
- 地主/农民 AI 辅助出牌策略已发布为 `v0.1.7`：签名标签已推送，GitHub workflow `51917080254` 成功，npm latest 与 `my-fraq-app/app` 安装版本均为 `0.1.7`。
- `v0.1.8` 已签名推送，GitHub 发布工作流 `52229778952` 成功并发布到 npm；`my-fraq-app` 已同步版本并通过 pnpm 链接解析本地 `0.1.8`。
- `v0.1.9` 提交与签名标签已在本地完成，推送待重试；my-fraq-app 已用 pnpm 链接安装本地 `0.1.9`。

- 机器人在真人“要不起”后会枚举当前所有可压牌型并选择出牌张数最多的一手；无上一手牌时保持普通出牌策略，测试已扩展到 25 项。

## Open questions

- 真人 PK 的入座、观战和房间匹配指令尚未定义。
