// /play 预设注册表
// 每个预设 = 一条路由 + 一块空白画布 + 一份可提交的模板
import type { Component } from 'vue'
import { Camera, PenLine } from '@lucide/vue'

export interface PlayPreset {
  /** 预设标识 */
  slug: string
  title: string
  /** 预设的一句话用途 */
  purpose: string
  to: string
  icon: Component
}

export const playPresets: PlayPreset[] = [
  {
    slug: 'plaza',
    title: '随笔广场',
    purpose: '临时随笔与效果验证',
    to: '/play',
    icon: PenLine,
  },
  {
    slug: 'cover',
    title: '封面 / 截图台',
    purpose: '组件封面与通用截图',
    to: '/play/cover',
    icon: Camera,
  },
]
