<script setup>
// 复刻原站 dimensity 演示的「上方仪表盘区域」：46 根刻度 + rAF 驱动的渐变圆弧 + 中心芯片光晕。
// 时间轴与补间参数沿用原站 tr()/er()：loop 7600 / speed 1.5、1200ms 上扬、470ms 回收。
import { ref, onMounted, onBeforeUnmount } from 'vue'

const SPEED = 1.5
const LOOP = 7600
const TICKS = 46
const ARC = 556

const stepMs = (ms) => Math.round(ms / SPEED)
const easeOutCubic = (t) => 1 - (1 - t) ** 3

// 原站 Qn：围绕 (150,150) 从 135° 起铺满 270° 的 46 根刻度
const tickLines = Array.from({ length: TICKS }, (_, i) => {
  const a = (i / 45) * 270 * Math.PI / 180
  return {
    x1: 150 + 134 * Math.cos(a),
    y1: 150 + 134 * Math.sin(a),
    x2: 150 + 142 * Math.cos(a),
    y2: 150 + 142 * Math.sin(a)
  }
})

const vcRef = ref(null)
const dmRef = ref(null)
const arcRef = ref(null)
const ticksRef = ref(null)

let timers = []
let raf = 0
let playing = false
let reduced = false
let observer = null
const state = ref('')

const setState = (...names) => {
  state.value = names.join(' ')
}

const paint = (progress) => {
  if (arcRef.value) arcRef.value.style.strokeDashoffset = (ARC * (1 - progress)).toFixed(1)
  const lit = Math.round(progress * TICKS)
  ticksRef.value?.querySelectorAll('line').forEach((line, i) => {
    line.classList.toggle('on', i < lit)
  })
}

function tween(duration, update, ease = (t) => t) {
  let id = 0
  const start = performance.now()
  const frame = (now) => {
    const t = Math.min(1, Math.max(0, (now - start) / duration))
    update(ease(t))
    if (t < 1) id = requestAnimationFrame(frame)
  }
  id = requestAnimationFrame(frame)
  return () => cancelAnimationFrame(id)
}

function countUp() {
  cancelAnimationFrame(raf)
  paint(0)
  raf = tween(1200, paint, easeOutCubic)
}

function drain() {
  cancelAnimationFrame(raf)
  raf = tween(470, (t) => paint(1 - t))
}

const clearTimers = () => {
  timers.forEach(clearTimeout)
  timers = []
}

// 与原站 mn(e, 1.5) 一致：把 CSS transition 的播放速率同步到 time scale
function syncTransitionRate(e) {
  e.target.getAnimations().forEach((a) => {
    if (a.transitionProperty === e.propertyName) a.playbackRate = SPEED
  })
}

function start() {
  if (playing || reduced) return
  playing = true
  const loop = () => {
    clearTimers()
    cancelAnimationFrame(raf)
    setState()
    paint(0)
    timers.push(setTimeout(() => setState('s1'), stepMs(300)))
    timers.push(setTimeout(() => {
      setState('s1', 's2')
      countUp()
    }, stepMs(1300)))
    timers.push(setTimeout(() => {
      setState('s1', 's2', 's3')
      drain()
    }, stepMs(6600)))
    timers.push(setTimeout(loop, stepMs(LOOP)))
  }
  loop()
}

function stop() {
  playing = false
  clearTimers()
  cancelAnimationFrame(raf)
  setState()
  paint(0)
}

onMounted(() => {
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  paint(reduced ? 1 : 0)
  if (reduced) {
    setState('s1', 's2')
    return
  }
  vcRef.value?.addEventListener('transitionrun', syncTransitionRate)
  observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => (entry.isIntersecting ? start() : stop()))
  }, { threshold: 0.25 })
  observer.observe(dmRef.value)
})

onBeforeUnmount(() => {
  stop()
  observer?.disconnect()
  vcRef.value?.removeEventListener('transitionrun', syncTransitionRate)
})
</script>

<template>
  <div ref="vcRef" class="relative isolate grid h-screen w-full place-items-center overflow-hidden bg-black p-6">
    <img
      class="vc-bg"
      src="https://gamehub.xiaoji.com/assets/fe5c1e109b.webp"
      alt=""
      aria-hidden="true"
    >

    <div ref="dmRef" :class="['dm relative -mt-7 flex flex-col items-center gap-1', state]">
      <div class="gauge relative aspect-square w-[320px]">
        <svg viewBox="0 0 300 300" aria-hidden="true" class="absolute inset-0 h-full w-full rotate-[135deg]">
          <defs>
            <linearGradient id="gg" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stop-color="#7CFFB2" />
              <stop offset="1" stop-color="#D4FF3A" />
            </linearGradient>
          </defs>
          <g ref="ticksRef" id="ticks">
            <line v-for="(t, i) in tickLines" :key="i" :x1="t.x1" :y1="t.y1" :x2="t.x2" :y2="t.y2" />
          </g>
          <circle class="trk" cx="150" cy="150" r="118" />
          <circle ref="arcRef" class="arc" cx="150" cy="150" r="118" />
        </svg>

        <div class="absolute inset-0 flex flex-col items-center justify-center">
          <svg
            class="chip"
            viewBox="0 0 64 64"
            fill="none"
            stroke="url(#gg)"
            stroke-width="2.4"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <rect x="14" y="14" width="36" height="36" rx="7" />
            <rect x="23" y="23" width="18" height="18" rx="3" stroke-width="2" />
            <path d="M24 14V6M32 14V6M40 14V6M24 58v-8M32 58v-8M40 58v-8M14 24H6M14 32H6M14 40H6M58 24h-8M58 32h-8M58 40h-8" />
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 案例核心：原站 .vc 氛围底图、仪表盘渐变弧与刻度、中心芯片光晕 */
.vc-bg {
  position: absolute;
  z-index: -2;
  top: 6%;
  left: 8%;
  width: 84%;
  height: 80%;
  object-fit: cover;
  opacity: 0.22;
  filter: blur(70px) saturate(1.5) brightness(0.85);
  -webkit-mask-image: radial-gradient(closest-side, #000 25%, transparent);
  mask-image: radial-gradient(closest-side, #000 25%, transparent);
  animation: 16s ease-in-out infinite alternate vcpan;
}

@keyframes vcpan {
  0% {
    transform: scale(1) translate(0);
  }
  100% {
    transform: scale(1.12) translate(-3%, 2%);
  }
}

.gauge .trk,
.gauge .arc {
  fill: none;
  stroke-width: 6px;
  stroke-linecap: round;
  stroke-dasharray: 556 1000;
}

.gauge .trk {
  stroke: #ffffff12;
}

.gauge .arc {
  stroke: url(#gg);
  stroke-dashoffset: 556px;
  filter: drop-shadow(0 0 8px #d4ff3a8c);
}

.gauge #ticks line {
  stroke: #ffffff24;
  stroke-width: 2px;
  stroke-linecap: round;
  transition: stroke 0.3s;
}

.gauge #ticks line.on {
  stroke: #d4ff3ad9;
}

.chip {
  width: 34%;
  height: auto;
  filter: drop-shadow(0 0 18px #d4ff3a59);
  animation: 3.2s ease-in-out 1.3s infinite chipglow;
}

@keyframes chipglow {
  50% {
    filter: drop-shadow(0 0 30px #d4ff3a99);
  }
}

@media (prefers-reduced-motion: reduce) {
  .vc-bg,
  .chip {
    animation: none !important;
  }
  .gauge #ticks line {
    transition: none !important;
  }
}
</style>
