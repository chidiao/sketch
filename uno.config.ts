import { defineConfig, presetIcons, presetTypography, presetWind4 } from 'unocss'

export default defineConfig({
  presets: [
    presetWind4(),
    // 快速简化原型可用纯 CSS 类名渲染 lucide（i-lucide-*），图标集为 @iconify-json/lucide
    presetIcons(),
    presetTypography({
      cssExtend: {
        a: { color: '#d2ff30', 'text-decoration': 'none' },
        'a:hover': { color: '#e4ff7a' },
        'h2 > a, h3 > a, h4 > a': { color: 'inherit', 'text-decoration': 'none' }
      }
    })
  ],
  shortcuts: [
    // 导航占位：--nav-h 由 :root 提供（有导航 56px，全屏 0px）
    ['pt-nav', 'pt-[var(--nav-h)]'],
    // pt-nav-2 = 占位 + 2 个间距单位；-pt-nav-2 = 占位 − 2 个间距单位（单位同 pt-2）
    [/^pt-nav-(\d+(?:\.\d+)?)$/, ([, n]) => ({ 'padding-top': `calc(var(--nav-h) + var(--spacing) * ${n})` })],
    [/^-pt-nav-(\d+(?:\.\d+)?)$/, ([, n]) => ({ 'padding-top': `calc(var(--nav-h) - var(--spacing) * ${n})` })]
  ]
})
