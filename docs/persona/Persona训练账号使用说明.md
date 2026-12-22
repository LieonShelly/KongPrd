# 内部 Persona 训练账号使用说明

> 状态：已实现（BE-026）。测试环境已开启开发登录和内部管理接口，可直接按本说明进行候选 Persona 训练与验证。原沙盒聊天接口和沙盒 summary 接口已下线，不要再使用。

## 1. 训练目标

- 产品经理训练候选 Persona 时，统一走与真实 App 相同的聊天、summary、会话关闭和记忆链路。
- 不再使用沙盒聊天接口和沙盒 summary 接口。
- 普通账号始终使用正式 Prompt；只有服务端白名单内的内部训练账号可以使用候选 Persona。
- 每个候选 Persona 使用独立的内部训练账号，避免不同 Persona 的历史和长期档案互相污染。

## 2. 核心规则

### 2.1 候选 Persona

- 候选 Persona 是一个不可变快照，包含三块 Prompt：
  1. 聊聊自己
  2. 帮我应对
  3. summary
- 上传时允许只提供部分 Prompt，未提供的块回退使用正式 Prompt。
- 候选 Persona 不包含模型名称、采样参数、温度、最大输出等配置。
- 候选上传后得到持久候选 ID，不再 24 小时自动过期。
- 同一个候选 ID 不允许原地修改；任何 Prompt 修改都需要重新上传并生成新的候选 ID。
- 可以同时存在多个候选 Persona；候选失效不是上传下一个候选的前置条件。

### 2.2 输出协议

- V1.3 正文不要再定义 `<<<STATE>>>` 后面的状态 JSON 格式，避免和服务器追加协议冲突。
- 输出格式由服务端唯一规定：
  - 聊聊自己：统一 9 字段。
  - 帮我应对：统一 25 字段。
- 服务端只追加一份规范协议，不再同时拼接两套旧协议。
- 候选 Prompt 只负责教练人设、对话规则和业务约束，不负责定义机器解析字段。

### 2.3 内部训练账号

- 训练脚本通过开发登录获取普通用户登录凭证，后续调用真实 App 接口。
- 一个候选 Persona 使用一个新的内部训练账号；候选、账号、长期档案一一隔离。
- 账号在绑定候选前不得产生任何会话或长期档案；绑定完成后不可更换。
- 需要训练下一个 Persona 时，先让旧候选失效，再新建内部训练账号并绑定新候选。
- 候选绑定由服务端保存，训练客户端不得自行指定或覆盖候选绑定。
- 只有服务端白名单内的内部训练账号可以使用候选 Persona；普通账号即使调用绑定操作也会被拒绝。

### 2.4 记忆与长期档案

- 使用真实 App 的默认长期档案作用域，不按候选 Persona 划分作用域。
- 同一个内部训练账号下的多个会话会正常累积长期档案，行为与 App 一致。
- 需要从完全空白档案重新开始时，直接新建内部训练账号，不共用旧账号。
- 不提供独立的长期档案清空专用接口；仅提供内部档案查看能力用于确认提炼结果。

## 3. 测试环境接入与接口示例

### 3.1 测试环境信息

- 测试环境基址：`https://api.test.niroshere.com`
- 测试环境已开启：
  - 开发登录：`AUTH_DEV_LOGIN_ENABLED=true`
  - 内部管理接口：`LAB_ENABLED=true`
- 内部管理接口统一使用请求头 `X-Lab-Key: <LAB_API_KEY>`；密钥向维护测试环境的同学获取，不要写入代码仓库或提交到 Git。
- 普通聊天接口使用开发登录返回的 `Authorization: Bearer <accessToken>`，并携带 `X-Actor-Id` 请求头。`X-Actor-Id` 在同一训练客户端上保持稳定即可。
- 内部管理接口不需要普通用户 Bearer token；普通聊天接口不需要 `X-Lab-Key`。

### 3.2 接口清单

| 用途 | 方法与路径 | 鉴权 |
|---|---|---|
| 开发登录创建/登录内部训练账号 | `POST /api/v1/auth/dev` | 无（测试环境已开启） |
| 上传候选 Persona | `POST /api/v1/lab/candidates` | `X-Lab-Key` |
| 绑定候选到训练账号 | `POST /api/v1/lab/bindings` | `X-Lab-Key` |
| 真实聊天（SSE） | `POST /api/v1/sessions/{sessionId}/chat` | `Authorization: Bearer` + `X-Actor-Id` |
| 真实 summary | `POST /api/v1/sessions/{sessionId}/summary` | `Authorization: Bearer` + `X-Actor-Id` |
| 真实会话关闭 | `POST /api/v1/sessions/{sessionId}/close` | `Authorization: Bearer` + `X-Actor-Id` |
| 查看长期档案 | `GET /api/v1/lab/training-accounts/{userId}/profile` | `X-Lab-Key` |
| 查看训练快照 | `GET /api/v1/lab/training-snapshots?sessionId=...` 或 `?requestId=...` | `X-Lab-Key` |
| 导出训练快照 | `GET /api/v1/lab/training-snapshots/export?...` | `X-Lab-Key` |
| 失效候选 Persona | `POST /api/v1/lab/candidates/{candidateId}/invalidate` | `X-Lab-Key` |

补充：
- `sessionId`、`requestId` 都必须是 UUID；聊天请求的 `requestId` 用于幂等，重试时使用同一个 `requestId`。
- 首次调用聊天接口时，服务端会按 `sessionId` 自动创建会话。
- 聊天请求体字段：`message`（必填，最多 2000 字）、`requestId`（必填 UUID）、`mode`（`talk_self` 或 `handle_task`，默认 `talk_self`）、`style`（`action`、`listen`、`soothe`，默认 `action`）。
- summary 请求体：`{"requestId":"<UUID>"}`；重复调用同一个 `requestId` 返回 duplicate 状态。
- 会话关闭接口无请求体；关闭后最后一次长期档案提炼异步执行，需轮询内部档案接口确认。

### 3.3 从零开始的一次训练示例

以下命令中的 `BASE`、`LAB_KEY`、`USER_ID`、`CANDIDATE_ID`、`SESSION_ID`、`REQUEST_ID` 按实际值替换；`LAB_KEY` 不要写进仓库。

```bash
BASE=https://api.test.niroshere.com
LAB_KEY='<向维护者获取的测试环境 LAB_API_KEY>'

# 1. 用全新 identity 创建内部训练账号（每次换候选都要换 identity）
curl -sS -X POST "$BASE/api/v1/auth/dev" \
  -H 'Content-Type: application/json' \
  -d '{"identity":"pm-persona-001-20261223"}'
# 从响应中取 user.userId 和 accessToken

# 2. 上传候选 Persona，记录响应中的 candidateId
curl -sS -X POST "$BASE/api/v1/lab/candidates" \
  -H 'Content-Type: application/json' \
  -H "X-Lab-Key: $LAB_KEY" \
  -d '{
    "talkSelfPrompt": "<候选聊聊自己 Prompt>",
    "handleTaskPrompt": "<候选帮我应对 Prompt>",
    "summaryPrompt": "<候选 summary Prompt>"
  }'

# 3. 在账号没有任何会话、没有长期档案前绑定候选
curl -sS -X POST "$BASE/api/v1/lab/bindings" \
  -H 'Content-Type: application/json' \
  -H "X-Lab-Key: $LAB_KEY" \
  -d '{"userId": <USER_ID>, "candidateId": "<CANDIDATE_ID>"}'

# 4. 调用真实聊天接口（SSE；sessionId 使用新 UUID）
curl -N -X POST "$BASE/api/v1/sessions/<SESSION_ID>/chat" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H 'X-Actor-Id: pm-training-client' \
  -H 'Content-Type: application/json' \
  -d '{
    "message": "<用户消息>",
    "requestId": "<REQUEST_ID>",
    "mode": "talk_self",
    "style": "action"
  }'

# 5. 训练结束后先调用真实 summary
curl -sS -X POST "$BASE/api/v1/sessions/<SESSION_ID>/summary" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H 'X-Actor-Id: pm-training-client' \
  -H 'Content-Type: application/json' \
  -d '{"requestId":"<SUMMARY_REQUEST_ID>"}'

# 6. 再调用真实会话关闭
curl -sS -X POST "$BASE/api/v1/sessions/<SESSION_ID>/close" \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H 'X-Actor-Id: pm-training-client'

# 7. 轮询确认长期档案（关闭后后台异步提炼）
curl -sS "$BASE/api/v1/lab/training-accounts/<USER_ID>/profile" \
  -H "X-Lab-Key: $LAB_KEY"

# 8. 查看/导出本次训练快照
curl -sS "$BASE/api/v1/lab/training-snapshots?sessionId=<SESSION_ID>" \
  -H "X-Lab-Key: $LAB_KEY"
curl -sS -OJ "$BASE/api/v1/lab/training-snapshots/export?sessionId=<SESSION_ID>" \
  -H "X-Lab-Key: $LAB_KEY"

# 9. 旧候选训练完成后使其失效；之后新建账号再上传并绑定新候选
curl -sS -X POST "$BASE/api/v1/lab/candidates/<CANDIDATE_ID>/invalidate" \
  -H "X-Lab-Key: $LAB_KEY"
```

### 3.4 常见错误

- `401 lab key invalid`：`X-Lab-Key` 缺失或与测试环境 `LAB_API_KEY` 不一致。
- 开发登录接口返回 `403`：测试环境未开启 `AUTH_DEV_LOGIN_ENABLED`，联系维护者检查测试环境 `.env`。
- 绑定候选返回 `403`：账号已存在会话或长期档案；换一个新的 `identity` 创建新账号。
- 绑定候选返回 `404` 或拒绝：候选不存在或已失效；重新上传候选并确认状态为 `ACTIVE`。
- 账号绑定候选后继续聊天返回 `403`：候选已失效，该账号已冻结；新建账号并绑定新候选。
- summary 失败时先保存响应体；仍应调用会话关闭接口，再单独重试 summary，不要跳过关闭。

## 4. 标准训练流程

### 步骤 1：准备内部训练账号

1. 为当前候选选择一个独立的开发登录身份。
2. 用该身份登录，得到内部训练账号及其普通用户登录凭证。
3. 不要复用上一次候选使用的账号。

### 步骤 2：上传候选 Persona

1. 通过内部管理接口上传三块候选 Prompt。
2. 确认 V1.3 正文已经没有自己的状态 JSON 格式段。
3. 记录返回的持久候选 ID。
4. 如果修改了任何 Prompt 文本，重新上传，得到新的候选 ID。

### 步骤 3：绑定候选

1. 在账号尚未创建任何会话、尚未生成长期档案前，通过内部管理接口把候选 ID 绑定到内部训练账号。
2. 绑定成功后，该账号所有新会话都使用该候选 Persona。
3. 绑定后不能改绑；需要换候选时走“失效旧候选 + 新建账号”。

### 步骤 4：开始训练对话

1. 使用内部训练账号的登录凭证调用与 App 相同的真实会话、聊天接口。
2. 使用与真实 App 一致的 `mode` 和 `style`；默认使用 `action`。
3. 注意：如果传入 `listen` 风格，服务端会追加“优先复述与确认感受”指令；测试“不要复述”等纠正行为时，不要混用 `listen`。
4. 每个训练账号不再受沙盒 40 条消息上限限制。
5. 历史上下文仍使用真实 App 规则：最近 20 条消息、最多 8000 字符。

### 步骤 5：结束训练并确认长期档案

1. 先调用真实 summary 接口。
2. 然后调用真实会话关闭接口。
3. 关闭接口立即返回，最后一次长期档案提炼在后台异步执行。
4. 关闭后轮询内部档案查看接口，确认长期档案版本或其他可验证标记发生变化。
5. 超时仍未确认时，本次训练必须标记为“长期档案未确认/失败”，不能当作成功完成。
6. 如果 summary 最终失败：
   - 仍然必须调用会话关闭接口，确保最后一次长期档案提炼机会不被跳过。
   - 本次结果标记为“summary 失败”。
   - 会话关闭后仍允许单独重试 summary。

## 5. 训练中需要特别注意的行为

### 5.1 失败轮

- AI 调用失败的轮次保留失败审计记录。
- 失败轮的用户消息不进入模型历史、summary 和客户端可见历史。
- 即使已经输出部分正文后失败，也按失败轮处理，不把半截回复当作有效上下文。
- 重试后会话中只保留一条用户消息，不重复注入。

### 5.2 状态块缺失或格式错误

- 模型本轮没有输出状态块，或状态 JSON 解析失败时：
  - 清空本场核心议题和下一轮切口。
  - 保留上次有效的其他会话状态，不用初始值覆盖。
  - 帮我应对的行动状态和行动闭环同样保留上次有效值。
  - 本轮记录解析失败状态。
- 如果状态 JSON 有效，但锚点字段为空，继续沿用旧锚点，避免短句打断上下文。

### 5.3 纠错信息

- 系统通过确定性规则识别用户纠正，例如“别重复”“别总结”“不是……打错了”“你记错了”等。
- 命中的用户原话会写入当前会话纠错笔记。
- 纠错笔记不随 20 条历史消息窗口丢失，在当前会话内持续生效。
- 纠错不自动写入跨会话沟通偏好；跨会话仍由用户偏好和长期档案负责。
- 当前阶段不额外增加模型调用判断纠错。

### 5.4 训练观测快照

- 白名单训练账号的每个训练请求自动保存最终模型输入快照。
- 快照包含：
  - 基础 Prompt、服务端协议、偏好、支持方式、长期档案、纠错笔记、会话锚点。
  - 截断后的历史消息。
  - 模型名称与参数。
  - 原始模型输出和状态解析结果。
  - summary 请求和响应。
- 快照默认保留 7 天，仅用于内部训练排查，不对普通用户开启。

## 6. 切换下一个候选 Persona

训练完成一个候选，准备训练下一个候选时：

1. 确认旧候选下没有活跃会话，且没有正在进行的长期档案提炼；否则先等待或结束它们。
2. 通过内部管理接口让旧候选失效。
3. 失效后：
   - 旧候选不能再绑定任何账号。
   - 旧候选不能创建新会话、不能继续聊天、不能重开会话。
   - 已关闭的旧会话仍可查看和导出。
   - 候选 Prompt 内容保留为只读记录，不物理删除。
4. 上传新的候选 Persona。
5. 用新的开发登录身份创建新的内部训练账号，再绑定新候选。

## 7. 禁止事项

- 不要用普通账号绑定候选 Persona。
- 不要通过修改全局正式 Prompt 来测试候选 Persona。
- 不要在同一个账号上先后训练两个候选 Persona。
- 不要在绑定前就开始聊天或让账号产生长期档案。
- 不要使用旧沙盒聊天和沙盒 summary 接口。
- 不要让已失效候选继续聊天或重开会话。
- 不要把 summary 失败当作可以跳过会话关闭的理由。
- 不要把 `listen` 风格和无复述训练的预期混在一起。

## 8. 训练前快速检查清单

- [ ] 本次候选使用全新内部训练账号。
- [ ] 候选 Prompt 正文不包含状态 JSON 格式定义。
- [ ] 候选已上传并得到持久候选 ID。
- [ ] 账号在无会话、无长期档案状态下完成候选绑定。
- [ ] 聊天、summary、关闭均调用真实接口。
- [ ] 训练结束先 summary，再 close，并轮询确认长期档案。
- [ ] 异常时保存 summary 响应体和快照，便于排查。
- [ ] 训练下一个候选前已完成旧候选失效。
