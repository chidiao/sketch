<script setup>
import { computed } from 'vue'
import { Sparkles } from '@lucide/vue'
import { sites } from '~/data/sites'
import { demos } from '~/data/demos'

// 首页卡片数据
const items = computed(() => [
  ...sites.flatMap((s) => [
    { key: `site-${s.slug}`, label: s.name, short: '官网', to: s.url, cover: s.cover, hue: s.hue, external: true },
    ...s.cases.map((c) => ({
      key: `case-${c.to}`,
      label: s.name,
      short: c.label || c.title,
      to: c.to,
      cover: c.cover,
      hue: c.hue || s.hue,
    })),
  ]),
  ...demos.map((d) => ({
    key: `demo-${d.slug}`,
    label: d.label || d.title,
    short: d.short,
    to: d.to,
    cover: d.cover,
    hue: d.hue,
  })),
])
</script>

<template>
  <!-- Hero -->
  <main class="mx-auto max-w-[1200px] px-6 pb-20">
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

    <section class="border-t border-white/8 pt-9">
      <div class="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        <CaseCard v-for="(item, i) in items" :key="item.key" :item="item" :index="i" />
      </div>
    </section>
  </main>
</template>
