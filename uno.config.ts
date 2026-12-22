import { defineConfig, presetTypography, presetWind4 } from 'unocss'

export default defineConfig({
  presets: [
    presetWind4(),
    presetTypography({
      cssExtend: {
        'a': { color: '#d2ff30', 'text-decoration': 'none' },
        'a:hover': { color: '#e4ff7a' },
        'h2 > a, h3 > a, h4 > a': { color: 'inherit', 'text-decoration': 'none' },
      },
    }),
  ],
  shortcuts: {
    // 导航占位：--nav-h 由有导航的布局设置
    'pt-nav': 'pt-[var(--nav-h)]',
    'min-h-nav': 'min-h-[calc(100vh_-_var(--nav-h))]',
    // 首页卡片
    'site-tile': [
      'relative isolate flex flex-col overflow-hidden rounded-[18px] p-[14px] pb-0',
      'bg-[#0e0f16]',
      '[background-image:radial-gradient(70%_62%_at_32%_30%,color-mix(in_oklab,var(--h)_30%,transparent),transparent_72%),radial-gradient(62%_56%_at_86%_92%,color-mix(in_oklab,var(--h2)_22%,transparent),transparent_72%)]',
      'ring-1 ring-inset ring-white/8',
      'before:absolute before:inset-0 before:z-2 before:opacity-0 before:pointer-events-none',
      'before:mix-blend-screen before:transition-opacity before:duration-700 before:ease-[cubic-bezier(.22,1,.36,1)]',
      'before:bg-[radial-gradient(60%_50%_at_50%_46%,color-mix(in_oklab,var(--h)_34%,transparent),transparent_74%)]',
      'hover:before:opacity-100',
    ].join(' '),
  },
})
