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
    slug: 'check-in',
    title: 'nylös · 每日 Check-in V5 R55',
    summary: '从感受词开始，返回可体验评分和确认。完成后可模拟时段或主动记录。',
    updated: '2026-12-20',
    load: () => import('./check-in'),
  },
  {
    slug: "body-scan",
    title: "NYLÖS · 正念身体扫描",
    summary: "草稿 · 360° 旋转定位、分级记录、全身预览、保存确认及历史回看。",
    updated: "2026-12-20",
    load: () => import("./body-scan"),
  },
  {
    slug: 'chat-export',
    title: '聊天记录导出（内部调试）',
    summary: '内部构建会话详情「…」→「导出记录」→ JSON + Markdown → 系统分享；含空会话、失败重试与多选导出。',
    updated: '2026-12-31',
    load: () => import('./chat-export'),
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
