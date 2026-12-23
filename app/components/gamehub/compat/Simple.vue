<script setup>
// GamehubCompat 的三幕最小学习版：
// 按钮 + 数字 + badge 三类元素，保留数字滚动、按钮点击与三幕切换，
// 用单个 scene 状态替代原版的 tp / op / s3 / row，样式由 UnoCSS 承担
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

const scene = ref(1) // 1 全部 → 2 选机型 → 3 结果
const count = ref(0)
const pulse = ref('') // '' | 'trigger' | 'row'
const picked = ref(false)

const devices = ['全部机型', 'REDMAGIC 8S Pro', 'Samsung Galaxy S25 Ultra']
const badgeText = computed(() => scene.value === 3 ? 'Samsung Galaxy S25 Ultra' : '全部')

const speed = 1.5
// 相对原版拉长前两幕的观察停顿：数字滚完停 ~330ms 再点按钮，
// 选项展开后留 ~900ms 再点目标机型，第三幕相应缩短，总周期仍为 6400ms
const steps = [
  [0, () => {
    scene.value = 1
    picked.value = false
    pulse.value = ''
    count.value = 0
  }],
  [300, () => tween(0, 244, 1600 / speed)],
  [2400, () => tap('trigger')],
  [2850, () => { scene.value = 2 }],
  [4650, () => { picked.value = true; tap('row') }],
  [5400, () => {
    scene.value = 3
    tween(244, 49, 900 / speed)
  }]
]

let timers = []
let rafId = 0
let reduceMotion = false

function tap(name) {
  pulse.value = name
  timers.push(setTimeout(() => {
    if (pulse.value === name) pulse.value = ''
  }, 600 / speed))
}

function tween(from, to, duration) {
  cancelAnimationFrame(rafId)
  const start = performance.now()
  function frame(now) {
    if (document.hidden) return
    const t = Math.min(1, Math.max(0, (now - start) / duration))
    count.value = Math.round(from + (to - from) * (1 - Math.pow(1 - t, 3)))
    if (t < 1) rafId = requestAnimationFrame(frame)
  }
  rafId = requestAnimationFrame(frame)
}

function play() {
  timers.forEach(clearTimeout)
  timers = []

  if (reduceMotion) {
    scene.value = 3
    picked.value = true
    pulse.value = ''
    count.value = 49
    return
  }

  steps.forEach(([time, run]) => {
    timers.push(setTimeout(run, Math.round(time / speed)))
  })
  timers.push(setTimeout(play, Math.round(9600 / speed)))
}

onMounted(() => {
  reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  play()
})

onBeforeUnmount(() => {
  timers.forEach(clearTimeout)
  timers = []
  cancelAnimationFrame(rafId)
})
</script>

<template>
  <div class="grid h-screen w-full place-items-center bg-[#111318] text-[#f2f4f8] font-sans">
    <div class="flex w-[420px] max-w-[calc(100vw-32px)] flex-col items-center gap-5 rounded-2xl border border-white/10 bg-white/5 p-6">
      <div
        class="flex w-full flex-nowrap items-center justify-between gap-3 transition-opacity duration-300"
        :class="scene === 2 ? 'opacity-30' : 'opacity-100'"
      >
        <button
          type="button"
          class="relative shrink-0 overflow-hidden whitespace-nowrap rounded-lg bg-white/10 px-3.5 py-2 text-sm text-[#f2f4f8]"
          :class="pulse === 'trigger' && 'simple-tap'"
        >
          选择机型
        </button>
        <span class="shrink-0 whitespace-nowrap rounded-full border border-[#d2ff30]/30 bg-[#d2ff30]/10 px-2.5 py-1 text-xs text-[#d2ff30]">
          {{ badgeText }}
        </span>
      </div>

      <div
        class="text-6xl font-bold tabular-nums transition-opacity duration-300"
        :class="scene === 2 ? 'opacity-30' : 'opacity-100'"
      >
        {{ count }}
      </div>

      <div
        class="flex w-full flex-col gap-2 transition-all duration-300"
        :class="scene === 2 ? 'max-h-40 opacity-100' : 'max-h-0 overflow-hidden opacity-0'"
      >
        <button
          v-for="(name, index) in devices"
          :key="name"
          type="button"
          class="relative overflow-hidden whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm transition-colors"
          :class="[
            picked && index === 2 ? 'bg-[#d2ff30] text-[#111318]' : 'bg-white/10 text-[#f2f4f8]',
            pulse === 'row' && index === 2 && 'simple-tap'
          ]"
        >
          {{ name }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.simple-tap::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: rgba(255, 255, 255, .4);
  pointer-events: none;
  animation: simple-ripple .55s ease-out;
}

@keyframes simple-ripple {
  30% { opacity: 1; transform: scale(.8); }
  to  { opacity: 0; transform: scale(1.3); }
}

@media (prefers-reduced-motion: reduce) {
  .simple-tap::after { animation: none; }
}
</style>
