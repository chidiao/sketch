<script setup>
import { computed } from 'vue'
import { Sparkles } from '@lucide/vue'
import { sites } from '~/data/sites'
import { demos } from '~/data/demos'
import { components } from '~/data/components'

// 首页卡片数据
const groups = computed(() => {
  let no = 0
  const withNo = (arr) => arr.map((item) => ({ ...item, no: ++no }))
  const cases = sites.flatMap((s) => [
    { key: `site-${s.slug}`, label: s.name, short: '官网', to: s.url, cover: s.cover, hue: s.hue, external: true },
    ...s.cases.map((c) => ({
      key: `case-${c.to}`,
      label: s.name,
      short: c.label || c.title,
      to: c.to,
      cover: c.cover,
      hue: c.hue || s.hue,
    })),
  ])
  return [
    { id: 'cases', no: '01', label: '案例', en: 'CASES', items: withNo(cases) },
    { id: 'demos', no: '02', label: '随笔', en: 'NOTES', items: withNo(demos.map((d) => ({
      key: `demo-${d.slug}`, label: d.label || d.title, short: d.short, to: d.to, cover: d.cover, hue: d.hue,
    }))) },
    { id: 'components', no: '03', label: '组件', en: 'COMPONENTS', items: withNo(components.map((c) => ({
      key: `component-${c.slug}`, label: c.label, short: c.short, to: c.to, cover: c.cover, hue: c.hue,
    }))) },
  ]
})
</script>

<template>
  <!-- Hero -->
  <main class="mx-auto min-h-screen max-w-[1200px] px-6 pt-nav pb-[49vh]">
    <header class="grid items-center gap-10 py-14 md:grid-cols-[minmax(0,.9fr)_minmax(0,1fr)] md:gap-20 md:py-20">
      <div class="flex items-center gap-6">
        <img class="h-[76px] w-[76px] flex-none md:h-[104px] md:w-[104px]" src="/logo.svg" alt="Sketch logo">
        <div>
          <div class="bg-clip-text text-[clamp(34px,4.4vw,52px)] font-bold leading-none tracking-[.02em] text-transparent [-webkit-background-clip:text] [background-image:linear-gradient(100deg,#f4ffd0_0%,#d2ff30_52%,#7ee8c8_100%)]">Sketch</div>
          <div class="mt-3 flex items-center gap-[7px] text-[11px] tracking-[.18em] text-white/35">
            <Sparkles :size="12" :stroke-width="1.6" />
            SELECTED WORK
          </div>
        </div>
      </div>
      <div>
        <h1 class="m-0 bg-clip-text text-[clamp(23px,3vw,34px)] font-semibold leading-[1.5] tracking-[.08em] text-transparent [-webkit-background-clip:text] [background-image:linear-gradient(100deg,#f4ffd0_0%,#d2ff30_52%,#7ee8c8_100%)]">让细节，动起来</h1>
        <p class="mt-4 max-w-[460px] text-[14px] leading-[1.95] text-white/50">
          滚动的节奏、光影的层次、刚好停住的那一帧。<br>
          把让人多看一眼的瞬间，重新做一遍。
        </p>
      </div>
    </header>

    <section
      v-for="(group, gi) in groups"
      :id="group.id"
      :key="group.id"
      class="scroll-mt-[72px] border-t border-white/8 pt-9"
      :class="gi ? 'mt-14' : ''"
    >
      <div class="mb-6 flex items-center gap-4">
        <span class="inline-flex h-[22px] flex-none items-center rounded-[5px] border border-[#d2ff30]/25 bg-[#d2ff30]/8 px-[7px] font-mono text-[10px] tracking-[.12em] text-[#d2ff30]/85">{{ group.no }}</span>
        <h2 class="m-0 flex-none text-[19px] font-semibold tracking-[.08em] text-white/90">{{ group.label }}</h2>
        <span class="flex-none font-mono text-[10px] tracking-[.18em] text-white/28">{{ group.en }}</span>
        <span class="h-px flex-1 bg-white/8" />
        <span class="flex-none font-mono text-[11px] text-white/30">{{ String(group.items.length).padStart(2, '0') }}</span>
      </div>
      <div class="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        <AppCaseCard v-for="item in group.items" :key="item.key" :item="item" :index="item.no - 1" />
      </div>
    </section>
  </main>
</template>
