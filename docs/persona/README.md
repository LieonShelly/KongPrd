# Persona 提示词（只读副本）

本目录是 `KongServer` 中运行时 Persona 提示词的**只读副本**，供产品团队阅读、讨论文案时使用。

## 唯一真源

真源在后端仓库：`KongServer/app/src/main/resources/persona/`。本目录**不进行编辑**，任何修改都必须回到 KongServer 并走代码评审。

| 文件 | 入口 | 加载位置 |
|---|---|---|
| `v01.txt` | 「聊聊自己」聊天 Persona | `app/src/main/java/com/kongzai/ChatWiringConfig.java` |
| `scan-summary-v01.txt` | 身体扫描结果解读 Persona | 同上 |
| `handle-task-v01.txt` | 「帮我应对一件事」教练 Persona | 同上 |
| `report-v01.txt` | 「这一段的记录」报告整理者 | `app/src/main/java/com/kongzai/ReportWiringConfig.java` |
| `chat-digest-v01.txt` | 聊天记录话题归纳（7 天摘要） | 同上 |

## 同步方式

后端提示词更新后，从 workspace 根目录重新复制：

```bash
cp KongServer/app/src/main/resources/persona/*.txt KongProduct/docs/persona/
```

文件名中的 `vNN` 为版本号；新增版本时同步新增副本，不要改名或合并历史版本。

## 注意

- 这些文件是喂给模型的 system prompt 原文，包含产品语气、边界与输出格式约束；讨论文案改动请标注对应文件与行号。
- 评估脚本与报告在 KongServer（`scripts/evaluate_persona.py`、`scripts/persona-eval-report.md`），不属于本副本范围。

## nylos 产品评审与训练材料

- [聊聊自己 Persona 规则修订稿](聊聊自己Persona规则修订稿.md) 收录产品确认的中文表达与多轮示例。
- [聊聊自己候选提示词](candidates/聊聊自己_候选01.txt) 用于沙盒对照，当前待实测。
- [长期记忆与个人成长观察 PRD](../prd/nylos长期记忆与个人成长观察.md) 定义跨会话观察、用户确认和成长报告的数据来源。
