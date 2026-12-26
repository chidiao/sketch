<script setup lang="ts">
import { computed } from 'vue'
import { PenLine, Sparkles } from '@lucide/vue'
import { ofCategory, SHOW_PROJECTS_SECTION } from '~/data/cases'
import type { CaseItem, HomeCardItem, HomeGroup } from '~/data/types'

const toCard = (item: CaseItem, no: number): HomeCardItem => ({ ...item, key: item.id, no })

// 首页卡片数据：统一按 category 过滤，项目在独立分区前暂并入「随笔」
const groups = computed<HomeGroup[]>(() => {
  let no = 0
  const next = (items: CaseItem[]) => items.map((item) => toCard(item, ++no))
  const result: HomeGroup[] = [
    { id: 'cases', no: '01', label: '案例', en: 'CASES', items: next(ofCategory('case')) },
    {
      id: 'demos',
      no: '02',
      label: '随笔',
      en: 'NOTES',
      items: next([
        ...ofCategory('demo'),
        ...(SHOW_PROJECTS_SECTION ? [] : ofCategory('project')),
      ]),
    },
    { id: 'components', no: '03', label: '组件', en: 'COMPONENTS', items: next(ofCategory('component')) },
  ]
  if (SHOW_PROJECTS_SECTION) {
    result.push({
      id: 'projects',
      no: '04',
      label: '项目',
      en: 'PROJECTS',
      items: next(ofCategory('project')),
    })
  }
  return result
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
        <div class="mt-7">
          <NuxtLink
            to="/play"
            class="inline-flex items-center gap-2 rounded-[11px] border border-[#d2ff30]/30 bg-[#d2ff30]/8 px-4 py-2.5 text-[13px] font-medium text-[#d2ff30] transition-colors duration-300 hover:border-[#d2ff30]/60 hover:bg-[#d2ff30]/14"
          >
            <PenLine :size="14" :stroke-width="1.8" />
            Playground
          </NuxtLink>
        </div>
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
