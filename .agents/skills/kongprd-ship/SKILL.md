---
name: kongprd-ship
description: Use when 产品经理在 KongPrd 仓库要求提交改动、新建或修改 PRD、新增或更新原型，或遇到分支、推送、冲突问题时。
---

# KongPrd 提交与交付

先读 `AGENTS.md` 第 4、5、6 节。

1. 改动按 `AGENTS.md` 落盘：PRD 复制 `docs/PRD模板.md`；原型复制 `src/prototypes/_template/` 并在 `src/prototypes/registry.ts` 登记。
2. 提交只运行 `npm run ship -- "<提交信息>" <改动路径...>`。
3. 命令失败就停，把报错原文交给产品经理；不建分支，不换命令绕过。
4. 成功后汇报：提交信息、包含文件、已推送 `origin/main`。
