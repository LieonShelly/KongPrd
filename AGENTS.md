# AGENTS.md — 产品文档仓库协作约束

本文件是产品同事、AI 助手和研发共同遵守的规则。**在本仓库做任何改动前，先完整读完本文件。**

## 1. 仓库是做什么的

这是空在产品团队的 PRD 与原型集中仓库。目标是：

- 产品同事把 PRD、调研、会议结论写成 Markdown，放进 `docs/prd/`；
- 产品同事用 AI 把需求做成可点击的 React 原型，放进 `src/prototypes/`；
- 研发、设计、测试执行 `git pull` 即拿到最新版本，不再通过聊天工具收文件。

仓库本身是一个静态网站：首页、产品文档列表/详情、原型列表/详情。没有后端、没有数据库、不连真实接口。

> 产品同事第一次使用（尤其不懂 Git）先读 `docs/产品经理上手指南.md`；本文件是给 AI 和改动代码的人看的规则。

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
public/prototypes/<slug>/     原型专用媒体资源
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
- 图片放 `public/prototypes/<slug>/images/`，引用路径写 `/prototypes/<slug>/images/xxx.png`。
- 不修改 `src/pages/`、`src/components/Layout.tsx`、`src/styles/app.css`，除非任务明确要求改外壳。
- 不删除别人的原型；废弃原型只从 `registry.ts` 移除登记，并保留目录一个版本周期。

### 5.3 原型完成标准

- 首屏能直接看出这是什么产品、当前在什么状态。
- 关键动作（按钮、选项、流程）可点、有可见反馈。
- 空状态、加载中、错误状态至少各有一个示例（如适用）。
- 在 iPhone 宽度（390px）下不横向溢出，触控目标不小于 44×44。
- `npm run check`、`npm run build` 通过。

### 5.4 移动端（iOS）适配（强制）

本仓库所有原型对应的都是 **iOS App**，不是网页、不是 Android、不是桌面端。AI 产出的原型必须按 iOS 手机界面设计，禁止按桌面网页缩放。

硬性要求：

- **目标视口**：以 iPhone 390×844（iPhone 14/15 逻辑尺寸）为基准设计；外壳已把原型放在 390px 宽的模拟手机画布中预览。不要写 `min-width` 大于 390px 的布局，不要在窄屏下出现横向滚动。
- **安全区**：顶部与底部要能容纳 iOS 状态栏和 Home Indicator。使用 `padding-top: env(safe-area-inset-top)`、`padding-bottom: env(safe-area-inset-bottom)`，或在模拟画布内预留至少 44px 顶部、24px 底部空间。
- **触控优先**：按钮、列表项、图标的可点区域至少 44×44px；交互不能依赖 hover；点击反馈要立即可见。禁止使用只有鼠标才能触发的交互（右键、拖拽悬停、tooltip 常驻）。
- **iOS 信息结构**：使用 App 内的导航栏、Tab Bar、列表、卡片、底部操作区等移动端模式；不使用网站式顶部通栏、页脚、面包屑、多列桌面布局。
- **字体与语言**：使用系统字体栈（`-apple-system` / `PingFang SC`），正文不小于 13px；界面文案中文优先，符合 iOS 常用语（「返回」「完成」「取消」）。
- **键盘与输入**：输入框要说明键盘弹出时的布局变化；主要操作不能被键盘遮挡（可放在底部固定区域并上移）。
- **图片与媒体**：图片按手机宽度铺满或等比缩放，禁止固定桌面大图；不自动播放音频/视频。
- **状态覆盖**：至少体现首屏、进行中、完成、空数据、失败中的适用状态；系统权限弹窗用界面内提示模拟，不调用真实 API。
- **禁止事项**：不写 `@media (min-width: ...)` 的桌面布局；不引入桌面端组件形态；不做横屏适配（默认竖屏）；不引用外部字体、图标库、CDN 资源。

自检方法：在 390px 宽度下逐屏检查，确认无横向滚动、无被裁切的按钮、底部内容不被 Home Indicator 遮挡。外壳的「原型」页已按该宽度预览。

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

### 6.3 分支与提交（强制）

- **只在 `main` 分支工作。** 不新建、不切换分支。禁止 `git checkout -b`、`git switch -c`、`git branch <name>`。
- 提交与推送只用一条命令：

  ```bash
  npm run ship -- "docs: 更新每日 Check-in 验收标准" docs/prd/checkin/每日Check-in.md
  ```

  依次执行：确认在 `main` → `npm run check` → `npm run build` → 只提交传入路径 → `git pull --rebase --autostash origin main` → `git push origin main`。
  未提交的其他改动会被临时暂存并在拉取后恢复；冲突时停止并报告。
- 一次提交只传同一类路径：文档与原型分开提交。
- 禁止 `git push --force`、`git reset --hard`、`git add -A`、`git add .`、`--no-verify`。
- 仓库里可能有别人未提交的改动：只操作你传入的路径，不暂存、不还原其他文件。
- 不在 `main`、有冲突、pull/push 被拒：**立即停止**，把命令与报错原文交给产品经理。不改用分支或别的方式绕过。
- `.githooks/pre-commit` 是第二道闸门，拒绝在非 `main` 分支提交；不要禁用它。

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

## 9. 持续迭代、媒体归档与 UAT

### 9.1 一项业务保留一个入口

- 动手前先查原 PRD、登记表、实现和资源。沿用原文档路径、原型 slug 与目录，更新对应的 `updated`。第 5.1 节的复制步骤仅用于全新业务。
- 先列清每个页面的入口、操作、下一步和返回路径。在同一原型目录内按页拆分 React 函数组件，入口组件用本地状态串联。不要为每轮迭代增加路由、复制目录、另发 HTML 或把整个流程打包进一个文件。
- 通过 Git 提交追溯历史。产品确认的研发交付和 UAT 基准用版本标签标识，记录对应提交。日常草稿无需打标签，不以文件名区分轮次。
- 产品未确认前保留草稿或评审中。分别标记素材选定、原型接入、UI 适配、真机验收进度。单项确认不改变整稿状态。

### 9.2 资源按业务、类型和用途归档

- 专属资源放 `public/prototypes/<slug>/`，跨业务共用资源放 `public/prototypes/shared/`。音频、图片、视频、字体分别放 `audio/`、`images/`、`videos/`、`fonts/`，按需建目录。同一资源仅保留一份，各页面用路径引用，禁止将媒体以 Base64 内嵌到 HTML、CSS 或代码。
- 练习音频按 `audio/narration/` 真人朗读、`audio/background/` 背景音、`audio/effects/` 提示音分类。电台曲目归电台业务。占位音轨如需保留，单放 `audio/demo/` 并标明用途，不得冒充正式录音。
- 在原型的 `audio.ts` 集中配置声线、路径、时长与背景音，在 `timeline.ts` 按声线维护字幕时间点，正文与时间点分离。更换录音时逐句复核起止、停顿、断行和混音，测试暂停、恢复与自然结束。
- 原 PRD 维护资源清单、来源、用途和接入状态。仓库只放演示或验收实际使用的文件，母带、制作工程和未采用素材留在团队素材库。
- 入库前检查文件格式、体积、忽略规则、重复引用及构建产物。按仓库限制和团队配额决定是否使用 Git LFS。启用时仅跟踪必要路径，将对应的 `.gitattributes` 一并纳入版本管理，验证拉取及构建后可播放。

### 9.3 从草稿到真机验收

- 在原 PRD 维护验收清单，关联原型入口、交付标签或提交、iOS 构建号、机型和系统版本。逐项记录预期、实测、结论、问题与复测结果。未执行写「待验」，未决行为列入待确认问题。
- UAT 在实际 iOS App 上执行。覆盖视觉与安全区、键盘、动效、流程返回、保存与异常恢复。涉及媒体时还要覆盖人声与背景音、字幕同步、暂停续播、锁屏、来电和耳机切换。
- 本地构建和原型预览只能证明对应检查通过。UAT 反馈在同一 PRD 和原型内修订，保留问题与修复版本的关联，产品确认后再变更状态。
