<script setup lang="ts">
// 首页卡片的瓷砖外观：只管外观与链接，内容由插槽提供
import { computed, resolveComponent } from 'vue'
import type { Hue } from '~/data/types'

const props = defineProps<{ to: string; external?: boolean; hue?: Hue }>()
const hue = computed<Hue>(() => props.hue ?? ['#d2ff30', '#7ee8c8'])

const tag = computed(() => (props.external ? 'a' : resolveComponent('NuxtLink')))
const linkAttrs = computed(() => (props.external
  ? { href: props.to, target: '_blank', rel: 'noopener noreferrer' }
  : { to: props.to }))
</script>

<template>
  <component
    :is="tag"
    v-bind="linkAttrs"
    class="tile group"
    :style="{ '--h': hue[0], '--h2': hue[1] }"
  >
    <slot />
  </component>
</template>

<style scoped>
.tile {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 18px;
  padding: 14px 14px 0;
  background-color: #0e0f16;
  background-image:
    radial-gradient(70% 62% at 32% 30%, color-mix(in oklab, var(--h) 16%, transparent), transparent 72%),
    radial-gradient(62% 56% at 86% 92%, color-mix(in oklab, var(--h2) 11%, transparent), transparent 72%);
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.08);
}

/* hover 光晕：压在封面上，混合模式叠加 */
.tile::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 2;
  opacity: 0;
  pointer-events: none;
  mix-blend-mode: screen;
  background-image: radial-gradient(58% 48% at 50% 46%, color-mix(in oklab, var(--h) 9%, transparent), transparent 74%);
  transition: opacity 700ms cubic-bezier(0.22, 1, 0.36, 1);
}

.tile:hover::before {
  opacity: 1;
}
</style>
