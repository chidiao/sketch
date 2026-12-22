<script setup>
// 案例页外壳
import { Fullscreen } from '@lucide/vue'

const props = defineProps({ isCase: { type: Boolean, default: false } })
const route = useRoute()

const IDLE_MS = 3000
const chromeVisible = ref(false)
let idleTimer
let suppressUntil = 0

function showChrome() {
  if (!props.isCase || Date.now() < suppressUntil) return
  chromeVisible.value = true
  clearTimeout(idleTimer)
  idleTimer = setTimeout(() => { chromeVisible.value = false }, IDLE_MS)
}

function onVisibilityChange() {
  chromeVisible.value = false
  clearTimeout(idleTimer)
  suppressUntil = Date.now() + 600
}

watch(() => route.path, onVisibilityChange)
onMounted(() => {
  onVisibilityChange()
  window.addEventListener('pointermove', showChrome)
  window.addEventListener('pointerdown', showChrome)
  window.addEventListener('keydown', showChrome)
})
onBeforeUnmount(() => {
  clearTimeout(idleTimer)
  window.removeEventListener('pointermove', showChrome)
  window.removeEventListener('pointerdown', showChrome)
  window.removeEventListener('keydown', showChrome)
})
</script>

<template>
  <div
    v-if="isCase"
    class="fixed left-6 top-[72px] z-10 transition-opacity duration-500"
    :class="chromeVisible ? 'opacity-100' : 'pointer-events-none opacity-0'"
    @pointerenter="showChrome"
  >
    <NuxtLink
      :to="`/full${route.path}`"
      class="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/14 bg-[#0b0c0e]/70 text-white/75 backdrop-blur-md transition-colors hover:border-[#d2ff30]/50 hover:text-[#d2ff30]"
      title="全屏展示"
      aria-label="全屏展示"
    >
      <Fullscreen :size="15" :stroke-width="2.4" />
    </NuxtLink>
  </div>
</template>
