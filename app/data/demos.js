// 自有案例数据源
export const demos = [
  {
    slug: 'code-rain',
    title: '代码雨',
    label: '代码雨',
    short: 'Canvas 字符雨',
    desc: 'Canvas 逐帧绘制的字符雨，容器自适应，缩放自动重置列数',
    cover: '/covers/demos/code-rain.webp',
    hue: ['#22D3EE', '#0E7490'],
    kind: '视觉',
    tags: ['Vue 3', 'Canvas', 'setInterval'],
    to: '/demos/code-rain',
  },
  {
    slug: 'picsum',
    title: '占位图墙',
    label: '占位图墙',
    short: 'Picsum 随机画廊',
    desc: 'Lorem Picsum 随机取图，杂志式拼贴排布，点击复制图片地址',
    cover: '/covers/demos/picsum.webp',
    hue: ['#818CF8', '#22D3EE'],
    kind: '视觉',
    tags: ['Vue 3', 'Fetch', 'CSS Grid'],
    to: '/demos/picsum',
  },
  {
    slug: 'css-patterns',
    title: 'CSS 背景图案',
    label: 'CSS 背景图案',
    short: '纯 CSS 平铺纹理',
    desc: '棋盘格、圆点、斜纹、网格等纯 CSS 背景，逐屏展示核心代码',
    cover: '/covers/demos/css-patterns.webp',
    hue: ['#d2ff30', '#f472b6'],
    kind: '视觉',
    tags: ['Vue 3', 'CSS', 'Lenis'],
    to: '/demos/css-patterns',
  },
]

export function findDemo(slug) {
  return demos.find((d) => d.slug === slug)
}
