<script setup>
// 首页卡片
import { computed, resolveComponent } from 'vue'
import { ArrowUpRight } from '@lucide/vue'

const props = defineProps({
  item: { type: Object, required: true },
  index: { type: Number, required: true },
})
const label = computed(() => props.item.label || props.item.name || props.item.title)
const tag = computed(() => (props.item.external ? 'a' : resolveComponent('NuxtLink')))
const attrs = computed(() => (props.item.external
  ? { href: props.item.to, target: '_blank', rel: 'noopener noreferrer' }
  : { to: props.item.to || `/${props.item.slug}` }))
</script>

<template>
  <component
    :is="tag"
    v-bind="attrs"
    class="site-tile group"
    :style="{ '--h': item.hue[0], '--h2': item.hue[1] }"
    :aria-label="`查看 ${label}`"
  >
    <img
      :src="item.cover"
      :alt="label"
      loading="lazy"
      class="z-1 block aspect-[8/5] w-full flex-none rounded-[11px] object-cover shadow-[0_8px_24px_rgba(0,0,0,.5)]"
    >
    <div class="relative z-4 flex items-start gap-2 px-[5px] py-4">
      <b class="mt-[2px] flex-none font-mono text-[10px] font-semibold text-white/50">{{ String(index + 1).padStart(3, '0') }}</b>
      <div class="min-w-0 flex-1">
        <p class="m-0 flex items-center gap-1 truncate text-[12.5px] font-semibold text-white/85 transition-colors duration-300 group-hover:text-white">
          <span class="truncate">{{ label }}</span>
          <ArrowUpRight v-if="item.external" :size="11" :stroke-width="1.8" class="ml-auto flex-none text-white/35 transition-colors duration-300 group-hover:text-white/75" />
        </p>
        <p class="m-0 mt-[5px] truncate text-[11px] leading-[1.5] text-white/40">{{ item.short }}</p>
      </div>
    </div>
  </component>
</template>
