<script setup lang="ts">
import { ArrowLeft, ArrowUpRight, MoveUpRight } from '@lucide/vue'
import { findSite } from '~/data/sites'
import { ofSite } from '~/data/cases'

const site = findSite('gamehub')
const items = ofSite('gamehub')

useHead({ title: `${site?.name ?? '站点'} · Sketch` })
</script>

<template>
  <main v-if="site" class="mx-auto max-w-[900px] px-6 pb-24 pt-nav">
    <header class="grid grid-cols-1 items-center gap-7 border-b border-white/10 pb-9 md:grid-cols-[300px_1fr]">
      <div class="aspect-[8/5] overflow-hidden rounded-[14px] bg-[#14161a] max-md:max-w-[320px]">
        <img :src="site.cover" :alt="site.name" class="block h-full w-full object-cover object-top">
      </div>
      <div>
        <h1 class="m-0 text-[32px] font-bold">{{ site.name }}</h1>
        <p class="mx-0 my-3 text-sm leading-relaxed text-white/55">{{ site.intro }}</p>
        <a :href="site.url" target="_blank" rel="noopener" class="inline-flex items-center gap-[7px] rounded-full border border-white/16 px-[14px] py-2 text-xs text-white/75 transition-colors hover:border-[#d2ff30]/50 hover:text-[#d2ff30]">
          <ArrowUpRight :size="14" :stroke-width="1.8" />
          访问原站 {{ site.host }}
        </a>
      </div>
    </header>

    <section class="mt-9">
      <div class="flex flex-col gap-2.5">
        <NuxtLink
          v-for="(item, index) in items"
          :key="item.id"
          :to="item.to"
          class="group grid grid-cols-[40px_1fr_auto] items-center gap-4 rounded-[14px] border border-white/10 bg-white/3 px-[18px] py-4 transition-all hover:translate-x-[3px] hover:border-[#d2ff30]/40 hover:bg-white/6"
        >
          <span class="text-[13px] text-white/30 tabular-nums">{{ String(index + 1).padStart(2, '0') }}</span>
          <span class="min-w-0">
            <b class="block text-[15px] font-semibold">{{ item.title || item.label }}</b>
            <small class="mt-1 block text-xs text-white/50">{{ item.desc }}</small>
            <span class="mt-2.5 flex gap-1.5">
              <i v-for="tag in item.tags || []" :key="tag" class="rounded-full border border-white/12 px-[9px] py-[3px] text-[11px] not-italic text-white/50">{{ tag }}</i>
            </span>
          </span>
          <span class="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-[#d2ff30] transition-colors group-hover:border-[#d2ff30]/45">
            <MoveUpRight :size="15" :stroke-width="1.8" />
          </span>
        </NuxtLink>
      </div>
    </section>
  </main>

  <main v-else class="mx-auto max-w-[900px] px-6 pt-nav pb-10">
    <h1 class="text-2xl">站点不存在</h1>
    <NuxtLink to="/" class="inline-flex items-center gap-[7px] text-sm text-[#d2ff30]">
      <ArrowLeft :size="14" :stroke-width="1.8" />回到首页
    </NuxtLink>
  </main>
</template>
