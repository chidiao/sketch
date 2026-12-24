// 站点 → 案例 数据源
export const sites = [
  {
    slug: 'gamehub',
    name: '盖世游戏',
    host: 'gamehub.xiaoji.com',
    url: 'https://gamehub.xiaoji.com/zh-cn/',
    cover: '/covers/gamehub.webp',
    hue: ['#4285F4', '#34A853'],
    intro: '游戏兼容性查询平台的首页交互，含机型弹层、游戏卡入场与数字滚动。',
    cases: [
      {
        title: '时间轴状态动画',
        label: '界面演示动画',
        desc: 'compat 与 import 右侧演示 + 三幕最小版 · 时间轴切状态类 + CSS 过渡',
        to: '/gamehub/timeline',
        cover: '/covers/gamehub/compat.webp',
        hue: ['#F97316', '#7C3AED'],
        tags: ['Vue 3', 'Nuxt 4', 'Web Animation']
      },
      {
        title: 'SVG 驱动动画',
        label: '路径流光 · 仪表盘',
        desc: '描边流光 + rAF 圆弧刻度补间 · 两屏翻页展示',
        to: '/gamehub/svg',
        cover: '/covers/gamehub/svg.webp',
        hue: ['#84CC16', '#22D3EE'],
        tags: ['Vue 3', 'SVG', 'CSS Animation', 'rAF']
      },
      {
        title: '玩家评价滚动',
        label: '评论滚动动画',
        desc: '双向跑马灯 · 无缝循环 + 悬停暂停 + 两侧渐隐',
        to: '/gamehub/reviews',
        cover: '/covers/gamehub/reviews.webp',
        hue: ['#F5C518', '#22D3EE'],
        tags: ['Vue 3', 'CSS Animation']
      },
      {
        title: '首屏动态背景',
        label: '实机演示动画',
        desc: '倾斜滑动的封面墙 + 居中实机录屏，无文案与按钮',
        to: '/gamehub/hero',
        cover: '/covers/gamehub/hero.webp',
        hue: ['#84CC16', '#2563EB'],
        tags: ['Vue 3', 'CSS Animation', 'Video']
      },
      {
        title: '整屏滚动吸附',
        label: '整屏滚动',
        desc: 'Lenis 平滑滚动 + 整屏吸附，一次手势翻一屏',
        to: '/gamehub/scroll',
        cover: '整屏滚动',
        hue: ['#7C3AED', '#22D3EE'],
        tags: ['Vue 3', 'Lenis', 'Scroll Snap']
      }
    ]
  }
]

export function findSite(slug) {
  return sites.find((s) => s.slug === slug)
}
