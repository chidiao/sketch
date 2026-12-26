// 全站统一案例数据源：案例 / 随笔 / 组件 / 项目
import type { CaseItem, Category } from './types'

export const cases = [
  // ── 案例（复刻）──────────────────────────────
  {
    id: 'gamehub-site',
    category: 'case',
    label: '盖世游戏',
    short: '官网',
    desc: '游戏兼容性查询平台的首页交互，含机型弹层、游戏卡入场与数字滚动。',
    to: 'https://gamehub.xiaoji.com/zh-cn/',
    cover: '/covers/gamehub.webp',
    hue: ['#4285F4', '#34A853'],
    external: true,
  },
  {
    id: 'gamehub-timeline',
    category: 'case',
    label: '盖世游戏',
    short: '界面演示动画',
    title: '时间轴状态动画',
    desc: 'compat 与 import 右侧演示 + 三幕最小版 · 时间轴切状态类 + CSS 过渡',
    to: '/gamehub/timeline',
    cover: '/covers/gamehub/compat.webp',
    hue: ['#F97316', '#7C3AED'],
    tags: ['Vue 3', 'Nuxt 4', 'Web Animation'],
    siteId: 'gamehub',
  },
  {
    id: 'gamehub-svg',
    category: 'case',
    label: '盖世游戏',
    short: '路径流光 · 仪表盘',
    title: 'SVG 驱动动画',
    desc: '描边流光 + rAF 圆弧刻度补间 · 两屏翻页展示',
    to: '/gamehub/svg',
    cover: '/covers/gamehub/svg.webp',
    hue: ['#84CC16', '#22D3EE'],
    tags: ['Vue 3', 'SVG', 'CSS Animation', 'rAF'],
    siteId: 'gamehub',
  },
  {
    id: 'gamehub-reviews',
    category: 'case',
    label: '盖世游戏',
    short: '评论滚动动画',
    title: '玩家评价滚动',
    desc: '双向跑马灯 · 无缝循环 + 悬停暂停 + 两侧渐隐',
    to: '/gamehub/reviews',
    cover: '/covers/gamehub/reviews.webp',
    hue: ['#F5C518', '#22D3EE'],
    tags: ['Vue 3', 'CSS Animation'],
    siteId: 'gamehub',
  },
  {
    id: 'gamehub-hero',
    category: 'case',
    label: '盖世游戏',
    short: '实机演示动画',
    title: '首屏动态背景',
    desc: '倾斜滑动的封面墙 + 居中实机录屏，无文案与按钮',
    to: '/gamehub/hero',
    cover: '/covers/gamehub/hero.webp',
    hue: ['#84CC16', '#2563EB'],
    tags: ['Vue 3', 'CSS Animation', 'Video'],
    siteId: 'gamehub',
  },
  {
    id: 'gamehub-scroll',
    category: 'case',
    label: '盖世游戏',
    short: '整屏滚动',
    title: '整屏滚动吸附',
    desc: 'Lenis 平滑滚动 + 整屏吸附，一次手势翻一屏',
    to: '/gamehub/scroll',
    cover: '整屏滚动',
    hue: ['#7C3AED', '#22D3EE'],
    tags: ['Vue 3', 'Lenis', 'Scroll Snap'],
    siteId: 'gamehub',
  },

  // ── 随笔（自有 demo / 学习记录）──────────────
  {
    id: 'code-rain',
    category: 'demo',
    label: '代码雨',
    short: 'Canvas 字符雨',
    desc: 'Canvas 逐帧绘制的字符雨，容器自适应，缩放自动重置列数',
    cover: '/covers/demos/code-rain.webp',
    hue: ['#22D3EE', '#0E7490'],
    tags: ['Vue 3', 'Canvas', 'setInterval'],
    to: '/demos/code-rain',
  },
  {
    id: 'picsum',
    category: 'demo',
    label: '占位图墙',
    short: 'Picsum 随机画廊',
    desc: 'Lorem Picsum 随机取图，杂志式拼贴排布，点击复制图片地址',
    cover: '/covers/demos/picsum.webp',
    hue: ['#818CF8', '#22D3EE'],
    tags: ['Vue 3', 'Fetch', 'CSS Grid'],
    to: '/demos/picsum',
  },
  {
    id: 'css-background',
    category: 'demo',
    label: 'CSS 背景',
    short: '纯 CSS 背景效果',
    desc: '光晕、棋盘格、圆点、斜纹等纯 CSS 背景，逐屏展示核心代码',
    cover: '/covers/demos/css-background.webp',
    hue: ['#d2ff30', '#f472b6'],
    tags: ['Vue 3', 'CSS', 'Lenis'],
    to: '/demos/css-background',
  },
  {
    id: 'frame-scroll',
    category: 'demo',
    label: '帧动画',
    short: '滚动驱动帧序列',
    desc: '滚动驱动的 360° 帧序列：等间隔抽帧 24 张，滚动直接推进帧',
    cover: '/covers/demos/frame-scroll.webp',
    hue: ['#22D3EE', '#d2ff30'],
    tags: ['Vue 3', 'Canvas', 'Lenis'],
    to: '/demos/frame-scroll',
  },
  {
    id: 'frame-scroll-gsap',
    category: 'demo',
    label: '帧动画 · 库版',
    short: 'ScrollTrigger 对照',
    desc: '同一套帧内核，改用 GSAP ScrollTrigger 驱动进度与边界吸附',
    cover: '/covers/demos/frame-scroll.webp',
    hue: ['#a855f7', '#6366f1'],
    tags: ['Vue 3', 'Canvas', 'GSAP'],
    to: '/demos/frame-scroll-gsap',
  },

  // ── 组件（展示型可复用件）───────────────────
  {
    id: 'bubble',
    category: 'component',
    label: '光泽泡泡',
    short: '纯 CSS 光泽球',
    desc: 'inset 阴影模拟玻璃质感 + 伪元素高光，尺寸与配色可配',
    cover: '/covers/components/bubble.webp',
    hue: ['#86b0ed', '#9013fe'],
    to: '/components/bubble',
  },
  {
    id: 'codeBlock',
    category: 'component',
    label: '窗口代码块',
    short: '窗口风格代码面板',
    desc: 'macOS 圆点标题栏 + tab 切换，Shiki 构建期预渲染全部代码',
    cover: '/covers/components/code-window.webp',
    hue: ['#ff5f57', '#28c840'],
    to: '/components/code-window',
  },

  // ── 项目（真实项目模块摘录，待补充）──────────
] satisfies CaseItem[]

/** 按分类筛选条目 */
export function ofCategory(category: Category) {
  return cases.filter((item) => item.category === category)
}

/** 按原站筛选子案例（官网卡无 siteId，不会混入） */
export function ofSite(siteId: string) {
  return cases.filter((item) => item.siteId === siteId)
}

/** 首页是否把「项目」拆成独立第 04 区；false 时暂并入「随笔」 */
export const SHOW_PROJECTS_SECTION = false
