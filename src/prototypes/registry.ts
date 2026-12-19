import type { ComponentType } from 'react'

export type PrototypeMeta = {
  slug: string
  title: string
  summary: string
  updated: string
  /** 必须是 `src/prototypes/<slug>/index.tsx` 的默认导出组件。 */
  load: () => Promise<{ default: ComponentType }>
}

export const prototypes: PrototypeMeta[] = [
  {
    slug: "body-scan",
    title: "NYLÖS · 正念身体扫描",
    summary: "草稿 · 本轮仅评审 Flow，重点看引导、跳过、记录、完成和返回路径。UI 与字幕暂不验收。",
    updated: "2026-12-20",
    load: () => import("./body-scan"),
  },
  {
    slug: 'demo',
    title: '示例原型 · 每日 Check-in',
    summary: '展示原型框架的页面结构、卡片、按钮与状态标签用法，新建原型时可复制此目录。',
    updated: '2026-12-03',
    load: () => import('./demo'),
  },
  {
    slug: 'nylos-breath-circular',
    title: 'Nylös · 圆形呼吸光晕',
    summary: '光球按吸 3 秒、停 1 秒、呼 4 秒的节奏扩张收缩，验证纯动画界面的呼吸引导与渲染降级。',
    updated: '2026-12-06',
    load: () => import('./nylos-breath-circular'),
  },
]
