<script setup>
// 多案例整屏翻页容器：滚动引擎见同目录 useSnapDeck，每屏插入一个案例组件
// 传入 AppCaseStudy 的 scroll-wrapper getter 时改为容器内滚动，默认以 window 为滚动载体
import { useSnapDeck } from './useSnapDeck'

const props = defineProps({
  scrollWrapper: { type: [Object, Function], default: undefined },
})

const stage = useTemplateRef('stage')
const { activeIndex } = useSnapDeck(stage, () => toValue(props.scrollWrapper) ?? undefined)
</script>

<template>
  <div ref="stage" class="snap-deck" :data-active="activeIndex">
    <slot />
  </div>
</template>

<style scoped>
.snap-deck {
  position: relative;
  min-height: var(--deck-screen-h, 100vh);
  overflow-x: hidden;
  background: #0b0c0e;
}
</style>
