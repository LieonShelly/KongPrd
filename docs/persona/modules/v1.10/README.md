# Persona 模块目录 V1.10

本目录是双入口 Persona 的运行时模块源文件。技术接入时按对应入口的装配清单加载，不直接把训练案例、评分规则或提取台账拼入运行时 Prompt。

## 目录原则

- 每个能力模块单独维护，模块之间通过装配顺序组合。
- `00-turn-controller.md` 先于其他模块加载；它决定本轮状态、目标、动作和输出限制。
- `06-language-contract.md` 只负责把已选动作组织成中文，不重新决定业务动作。
- `shared/06-language-depatterning.md` 与 `shared/07-observation-and-challenge.md` 是两个入口共用的语言模块，只维护一份。
- 训练规范位于 `docs/persona/training/language-v1.0/`，不作为运行时模块自动拼接。
- 两个入口的独立规则保留在各自目录，不把入口差异混入公共语言能力。

## 模块装配顺序

### 聊聊自己

见 [装配清单](./talk-self/manifest.md)。

### 帮我应对一件事

见 [装配清单](./handle-task/manifest.md)。

