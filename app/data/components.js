// 组件案例数据源
export const components = [
  {
    slug: 'bubble',
    label: '光泽泡泡',
    short: '纯 CSS 光泽球',
    desc: 'inset 阴影模拟玻璃质感 + 伪元素高光，尺寸与配色可配',
    cover: 'Bubble',
    hue: ['#86b0ed', '#9013fe'],
    to: '/components/bubble'
  },
  {
    slug: 'codeBlock',
    label: '窗口代码块',
    short: '窗口风格代码面板',
    desc: 'macOS 圆点标题栏 + tab 切换，Shiki 构建期预渲染全部代码',
    cover: 'CodeBlock',
    hue: ['#ff5f57', '#28c840'],
    to: '/components/code-window'
  }
]

export function findComponent(slug) {
  return components.find((c) => c.slug === slug)
}
