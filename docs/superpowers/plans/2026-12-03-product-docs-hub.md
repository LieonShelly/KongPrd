# 产品文档仓库（KongProduct）实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 为产品同事建立一个可独立 clone/pull 的文档仓库，集中存放 PRD 与 React 原型，并用 AGENTS.md 约束 AI 按统一技术栈新增内容。

**Architecture:** 单个 Vite + React 19 + TypeScript 静态应用。外壳负责导航、PRD 列表与 Markdown 渲染；原型以 `src/prototypes/<slug>/index.tsx` 为独立模块，由 `registry.ts` 显式登记，外壳按路由懒加载。无后端、无数据库，构建产物为纯静态文件。

**Tech Stack:** React 19、Vite 7、TypeScript 5、react-router-dom 7（HashRouter）、react-markdown 10 + remark-gfm、原生 CSS（设计变量）。

**Spec:** 本次对话中用户确认的方案：独立仓库、纯 React 原型、不迁移现有 `docs/prd/`。

## Global Constraints

- 所有文档中文优先；代码标识符与 API 保留英文。
- 不引入 antd / MUI / Tailwind 等 UI 框架；样式只用原生 CSS 与 `src/styles/tokens.css` 变量。
- 原型必须是 React 函数组件 + TypeScript，默认导出，不使用类组件。
- 路由由外壳统一管理，原型内部不自建路由。
- 不提交 `node_modules/`、`dist/`。

## Review Focus

- 中文路径与带空格的文件名：文档 slug、附件 URL 必须正确编码与解码。
- 原型登记遗漏或登记了不存在的 slug：页面应给出可读错误而不是白屏。
- 产品同事按 AGENTS.md 新建原型后：`npm run check` 与 `npm run build` 必须通过。
- 文档目录中混入 PDF/HTML/图片：应作为附件可打开，而不是被当成 Markdown 渲染。
- 部署到任意静态子路径：`base: './'` + HashRouter 保证刷新与深链不 404。

---

### Task 1: 工程骨架

**Files:**
- Create: `package.json`、`tsconfig.json`、`vite.config.ts`、`index.html`、`.gitignore`、`public/favicon.svg`

**Interfaces:**
- Produces: `npm run dev` / `npm run check` / `npm run build` 三个命令；`base: './'` 的 Vite 配置。

- [ ] 写入配置并执行 `npm install`，确认依赖锁定文件生成。

### Task 2: 文档数据层

**Files:**
- Create: `src/lib/types.ts`、`src/lib/docs.ts`

**Interfaces:**
- Produces: `DocEntry { slug, path, title, frontmatter, updated, markdown }`；`loadDocs(): DocEntry[]`；`loadDocAssets(): DocAsset[]`；`getDoc(slug: string): DocEntry | undefined`。
- 使用 `import.meta.glob('../../docs/prd/**/*.md', { query: '?raw', import: 'default', eager: true })` 读取正文；`?url` 读取 pdf/html/图片附件。

- [ ] 实现 frontmatter 解析（`title/owner/status/updated/tags`），标题回退到首个一级标题，再回退到文件名。
- [ ] 中文 slug 通过 `encodeURIComponent` 写入路由，读取时解码。

### Task 3: 应用外壳与页面

**Files:**
- Create: `src/main.tsx`、`src/App.tsx`、`src/components/Layout.tsx`、`src/components/Markdown.tsx`、`src/components/ErrorBoundary.tsx`、`src/pages/{Home, Docs, Doc, Prototypes, Prototype}.tsx`、`src/styles/{tokens,app}.css`

**Interfaces:**
- 路由：`#/`、`#/docs`、`#/docs/<slug>`、`#/prototypes`、`#/prototypes/<slug>`。
- `PrototypeMeta { slug, title, summary, updated, load: () => Promise<{ default: ComponentType }> }`。

- [ ] 首页显示文档/原型数量、最近更新、原型快捷入口。
- [ ] 文档页支持搜索、状态标签、Markdown 表格/任务列表、附件列表。
- [ ] 原型页懒加载组件，加载失败显示错误边界。

### Task 4: 原型框架与模板

**Files:**
- Create: `src/components/PrototypeKit.tsx`、`src/prototypes/registry.ts`、`src/prototypes/_template/{index.tsx,README.md}`、`src/prototypes/demo/{index.tsx,demo.css}`

**Interfaces:**
- Produces: `ProtoPage / ProtoSection / ProtoCard / ProtoButton / ProtoPill`；`prototypes` 数组；示例 slug `demo`。

- [ ] `_template` 提供可复制的最小页面，不登记到 registry。
- [ ] `demo` 展示组件与样式变量用法。

### Task 5: 产品同事文档与约束

**Files:**
- Create: `README.md`、`AGENTS.md`、`docs/PRD模板.md`、`docs/prd/示例产品需求.md`

- [ ] README 面向非技术同事：打开方式、目录含义、git 同步流程。
- [ ] AGENTS.md 面向 AI：技术栈、目录职责、新增 PRD / 原型的步骤、禁止项、验证命令、提交规范。

### Task 6: 验证与提交

- [ ] `npm run check` 通过。
- [ ] `npm run build` 通过。
- [ ] `npm run dev` 后用浏览器逐页验收（首页、文档列表、文档详情、原型列表、示例原型）。
- [ ] `git init` + 初始提交。
