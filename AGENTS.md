# AGENTS.md — 产品文档仓库协作约束

本文件是产品同事、AI 助手和研发共同遵守的规则。**在本仓库做任何改动前，先完整读完本文件。**

## 1. 仓库是做什么的

这是空在产品团队的 PRD 与原型集中仓库。目标是：

- 产品同事把 PRD、调研、会议结论写成 Markdown，放进 `docs/prd/`；
- 产品同事用 AI 把需求做成可点击的 React 原型，放进 `src/prototypes/`；
- 研发、设计、测试执行 `git pull` 即拿到最新版本，不再通过聊天工具收文件。

仓库本身是一个静态网站：首页、产品文档列表/详情、原型列表/详情。没有后端、没有数据库、不连真实接口。

## 2. 给 AI 的硬性约束

### 2.1 技术栈（不得擅自变更）

| 层 | 选型 | 版本约束 |
| --- | --- | --- |
| 框架 | React | 19.x，函数组件 |
| 构建 | Vite | 7.x |
| 语言 | TypeScript | 5.x，`strict: true` |
| 路由 | react-router-dom | 7.x，HashRouter |
| Markdown | react-markdown + remark-gfm | 10.x / 4.x |
| 样式 | 原生 CSS + CSS 变量 | 无 UI 框架、无 Tailwind |

禁止事项：

- 不新增、升级、删除 `package.json` 依赖（确有必要时先让人确认）。
- 不引入 antd、MUI、Chakra、Tailwind、styled-components、CSS-in-JS。
- 不引入状态管理库、请求库、图表库；需要图表时先用原生方式或让人确认。
- 不改 `vite.config.ts` 的 `base: './'`，不改 HashRouter。
- 不提交 `node_modules/`、`dist/`、`.DS_Store`。

### 2.2 语言与风格

- 文档、界面文案、注释一律中文优先；代码标识符、API 名保留英文。
- 界面文案具体、克制，不写营销口号；不出现占位文案如「Lorem ipsum」。
- 不写死颜色、字号、圆角：颜色用 `var(--accent)`、`var(--muted)` 等变量，变量定义在 `src/styles/tokens.css`。
- 组件默认导出；一个文件只承担一个清晰职责。

## 3. 目录职责

```
docs/prd/                     PRD 正文与附件（产品同事主要工作区）
docs/PRD模板.md               写 PRD 时复制的模板
src/pages/                    外壳页面（首页、文档、原型）
src/components/               外壳组件 + PrototypeKit 原型套件
src/lib/                      文档读取与展示工具
src/prototypes/registry.ts    原型登记表（新增原型必须登记）
src/prototypes/_template/     原型模板（复制，不修改）
src/prototypes/<slug>/        每个原型一个目录
src/styles/                   设计变量与全局样式
public/prototypes/<slug>/     原型专用静态图片
```

## 4. 新增或修改 PRD

### 4.1 文件规范

- 位置：`docs/prd/`，可按模块建子目录，例如 `docs/prd/checkin/每日Check-in.md`。
- 格式：`.md`，UTF-8。
- 命名：`功能名.md`，同一模块内不重名；避免空格，用中文或下划线均可。
- 附件：图片、PDF、旧 HTML 原型放在与 PRD **同一目录**，页面会自动列为「同目录附件」。

### 4.2 Frontmatter

Markdown 开头可写：

```yaml
---
title: 每日 Check-in
owner: 产品负责人姓名
status: 草稿
updated: 2026-12-03
tags: 核心流程, 身体扫描
---
```

- `title` 省略时取正文第一个一级标题，再省略时取文件名。
- `status` 建议用：`草稿`、`评审中`、`已确认`、`已发布`。界面会按状态显示不同颜色。
- `updated` 用 `YYYY-MM-DD`，列表按它倒序排列。

### 4.3 内容结构

复制 `docs/PRD模板.md`，至少保留：背景与目标、目标用户与场景、需求范围（含不做的事）、流程与状态、页面与交互、边界与异常、验收标准。需求变更时更新正文和 `updated`，不要新建「最终版」「最终版2」这类文件。

### 4.4 不要做的事

- 不改 `src/lib/docs.ts` 来适配某个具体文档；目录与格式已经统一。
- 不把 Word、Keynote、Axure 源文件直接放进仓库；导出 PDF 或 Markdown。
- 不在 PRD 里放密钥、账号、用户隐私数据。

## 5. 新增或修改原型

### 5.1 五个步骤

1. 复制模板：

   ```bash
   cp -R src/prototypes/_template src/prototypes/<slug>
   ```

   `<slug>` 用小写英文或拼音，短横线分隔，例如 `checkin-v2`、`weekly-report`。

2. 修改 `src/prototypes/<slug>/index.tsx`：保持 `export default function ...`，页面内容用 `ProtoPage / ProtoSection / ProtoCard / ProtoButton / ProtoPill`。
3. 需要样式时在同目录新建 CSS，例如 `styles.css`，并在 `index.tsx` 顶部 `import './styles.css'`。
4. 在 `src/prototypes/registry.ts` 的 `prototypes` 数组登记：

   ```ts
   {
     slug: 'checkin-v2',
     title: '每日 Check-in v2',
     summary: '一句话说明要验证的交互与目标用户。',
     updated: '2026-12-03',
     load: () => import('./checkin-v2'),
   }
   ```

5. 运行验证：

   ```bash
   npm run check
   npm run build
   ```

   两条都通过才算完成。之后 `npm run dev` 打开「原型」页确认能点开。

### 5.2 原型约束

- 只用 React 函数组件 + TypeScript；不使用类组件、不使用 `any` 绕过类型。
- 路由由外壳负责：原型内部不做页面切换路由；一个原型 = 一个页面，复杂流程用页面内的步骤/状态表达。
- 示例数据放在同目录 `data.ts`，不请求真实接口；需要模拟加载时用本地状态。
- 只用 `PrototypeKit` 提供的组件与 CSS 变量；需要新组件时先放进 `src/components/PrototypeKit.tsx` 并保持通用。
- 图片放 `public/prototypes/<slug>/`，引用路径写 `/prototypes/<slug>/xxx.png`。
- 不修改 `src/pages/`、`src/components/Layout.tsx`、`src/styles/app.css`，除非任务明确要求改外壳。
- 不删除别人的原型；废弃原型只从 `registry.ts` 移除登记，并保留目录一个版本周期。

### 5.3 原型完成标准

- 首屏能直接看出这是什么产品、当前在什么状态。
- 关键动作（按钮、选项、流程）可点、有可见反馈。
- 空状态、加载中、错误状态至少各有一个示例（如适用）。
- 桌面宽度 1280 和手机宽度 390 下都不横向溢出。
- `npm run check`、`npm run build` 通过。

## 6. 验证与提交

### 6.1 提交前必跑

```bash
npm run check   # TypeScript 类型检查
npm run build   # 类型检查 + 生产构建
```

需要看界面时：

```bash
npm run dev
```

### 6.2 提交信息

```text
docs: 新增每日 Check-in 需求
docs: 更新身体扫描验收标准
prototype: 新增每日 Check-in v2 原型
fix: 修正文档列表日期排序
```

一次提交只做一类事：文档改动和原型改动分开提交。

### 6.3 分支与同步

- 小改动可直接在当前分支提交并 push。
- 大改（跨多篇 PRD 或重做原型）先建分支：`feature/prd-checkin-v2`。
- 提交前先 `git pull --rebase`，避免覆盖同事内容。

## 7. 遇到不确定时

- 需求含义不清：在 PRD 的「待确认问题」里列出，不要猜测后写成确定结论。
- 技术实现不确定：先看 `src/prototypes/_template/` 与 `src/prototypes/demo/` 的写法，照现有模式做。
- 需要新增依赖、改外壳结构、改文档读取逻辑：先停下来向人确认。
- 不要为了让构建通过而删除别人的内容或放宽 `tsconfig` 的严格检查。

## 8. 快速自检清单

- [ ] 新 PRD 在 `docs/prd/` 下，有 frontmatter 和明确的验收标准
- [ ] 新原型目录名与 `registry.ts` 登记一致，`index.tsx` 默认导出
- [ ] 没有新增依赖，没有写死颜色
- [ ] `npm run check` 通过
- [ ] `npm run build` 通过
- [ ] `npm run dev` 中能打开对应页面
- [ ] 提交信息符合规范，未提交构建产物
