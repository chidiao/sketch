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
]

export function findDemo(slug) {
  return demos.find((d) => d.slug === slug)
}
