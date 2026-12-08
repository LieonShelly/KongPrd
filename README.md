# 空在产品文档仓库

给产品团队使用的 PRD 与原型集中仓库。产品同事在这里写需求、放原型；研发和设计执行 `git pull` 就能拿到最新版本，不需要再收文件。

## 产品同事怎么用

**第一次使用、或不懂 Git：先读 [`docs/产品经理上手指南.md`](docs/产品经理上手指南.md)，里面有可以直接发给 AI 的配置提示词。**

首次使用：

```bash
git clone https://github.com/LieonShelly/KongPrd.git KongPrd
cd KongPrd
npm install
npm run dev
```

浏览器打开终端提示的地址（通常是 `http://localhost:5173`），即可看到文档首页、PRD 列表和原型列表。

日常更新：

```bash
git pull          # 先拉取同事的改动
# 写 PRD 或让 AI 新增原型
npm run dev       # 本地预览
git add -A
git commit -m "docs: 更新每日 Check-in 需求"
git push
```

## 两类内容放在哪里

| 内容 | 位置 | 方式 |
| --- | --- | --- |
| PRD、调研、会议结论 | `docs/prd/` | 写 Markdown，保存后自动出现在「产品文档」 |
| 可点击的原型 | `src/prototypes/<slug>/` | React 页面，登记后出现在「原型」，按 iPhone 390px 宽预览 |
| 图片、PDF、旧 HTML 原型 | `docs/prd/` 下与 PRD 同目录 | 作为附件自动列出 |
| 原型专用图片 | `public/prototypes/<slug>/` | 在原型组件里用 `/prototypes/<slug>/文件名` 引用 |

文档模板见 `docs/PRD模板.md`，原型模板见 `src/prototypes/_template/`，完整规则见 `AGENTS.md`。

## 光球呼吸

| 版本 | 用途与变更 |
| --- | --- |
| [V1.1 正式开发规范](docs/prd/glow-breath/nylos-breath-motion-development-spec-v1.1.md) | 2026-12-08 更新，替代 V1.0。明确吐气末段的回吸曲线、光晕与中心光点融合、感知同步及真机验收要求。 |
| [V14 最终动效参考](docs/prd/glow-breath/nylos-breath-motion-reference-v14.html) | 蓝色模式的动效与奖励转场参考，替代 V12、V13，并精修吐气末段。 |
| [V1.0 开发规范存档](docs/archives/glow-breath/nylos-breath-motion-development-spec-v1.0.md) | 历史版本，供回溯。 |

## 让 AI 帮你做

把仓库路径告诉 AI，并说明要做什么，例如：

> 读一遍 AGENTS.md。在 docs/prd/ 新增《每日 Check-in 需求》，按 docs/PRD模板.md 的结构写，负责人写我，状态写草稿。

> 读一遍 AGENTS.md。基于 src/prototypes/_template 新建一个「每日 Check-in」原型，登记到 registry，最后跑 npm run check 和 npm run build。

`AGENTS.md` 已经写清技术栈、目录规范、组件用法和验证命令，AI 按它执行即可。

## 给研发

- 技术栈：React 19 + Vite 7 + TypeScript 5 + react-router-dom（HashRouter）+ react-markdown。
- 构建：`npm run build`，产物在 `dist/`，纯静态，可放任意静态服务器或对象存储。
- 路由使用 Hash 模式，刷新与深链不需要服务器 rewrite。
- 文档与附件通过 Vite 的 `import.meta.glob` 在构建时打包，新增 Markdown 无需改代码。

## 目录速览

```
KongProduct/
├── AGENTS.md                 # AI 与产品同事的协作约束（先读）
├── docs/
│   ├── PRD模板.md            # 写 PRD 时复制这个结构
│   └── prd/                  # 产品文档正文与附件
├── src/
│   ├── components/           # 外壳组件与原型 UI 套件
│   ├── lib/                  # 文档读取、展示工具
│   ├── pages/                # 首页、文档、原型页面
│   ├── prototypes/
│   │   ├── registry.ts       # 原型登记表
│   │   ├── _template/        # 新建原型时复制这里
│   │   └── demo/             # 示例原型
│   └── styles/               # 设计变量与全局样式
└── public/                   # 图标、原型静态资源
```
