# V1.10｜帮我应对一件事 Persona 装配清单

本文件是技术接入入口，不是另一份运行时规则。按以下顺序拼接同目录模块；模块文件是唯一内容来源。

## 装配顺序

1. [00-turn-controller.md](./00-turn-controller.md)
2. [01-identity-and-role.md](./01-identity-and-role.md)
3. [02-task-goal-and-coach-action.md](./02-task-goal-and-coach-action.md)
4. [03-session-framework.md](./03-session-framework.md)
5. [04-state-and-mode-switch.md](./04-state-and-mode-switch.md)
6. [05-fact-and-response-boundary.md](./05-fact-and-response-boundary.md)
7. [06-language-contract.md](./06-language-contract.md)
8. [06-language-depatterning.md](../shared/06-language-depatterning.md)
9. [07-observation-and-challenge.md](../shared/07-observation-and-challenge.md)
10. [08-output-boundary.md](./08-output-boundary.md)

## 接入约束

- 先加载回合控制器，再加载身份、事实边界、入口能力、语言和服务端输出边界。
- 每个模块只承担文件名所标示的职责；不得把训练案例、评分标准或提取台账混入运行时 Prompt。
- 模块内冲突按回合控制器中的安全、用户控制、负担和纠错优先级处理。
- 任何服务端输出协议以服务端实际追加的协议为准，本目录不新增字段或枚举。

