// 组件案例数据源
export const components = [
  {
    slug: 'bubble',
    label: '光泽泡泡',
    short: '纯 CSS 光泽球',
    desc: 'inset 阴影模拟玻璃质感 + 伪元素高光，尺寸与配色可配',
    cover: 'Bubble',
    hue: ['#86b0ed', '#9013fe'],
    to: '/components/bubble',
  },
]

export function findComponent(slug) {
  return components.find((c) => c.slug === slug)
}
