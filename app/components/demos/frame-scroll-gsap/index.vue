<script setup lang="ts">
// 帧动画 · GSAP 版：滚动驱动的 360° 帧序列
//
// 这个文件是这个案例的全部实现，逻辑不与其他案例共用，可以单独读。
//
// 原理三步：
// 1) 滚动轨道 —— 一块 300vh 高的区域，内部 sticky 固定一层画布，滚动时画布停在视口里；
// 2) 进度映射 —— 轨道可滚动区间换算成 0→1 的进度，线性映射到帧号；
// 3) 边界吸附 —— 停下来时若靠近边界，补一段缓动对齐；滚动过程中不抢位置。
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'

// ── 帧数据 ──────────────────────────────────────────────
const FRAME_SOURCES = [
  '/frames/f01.webp', '/frames/f02.webp', '/frames/f03.webp', '/frames/f04.webp',
  '/frames/f05.webp', '/frames/f06.webp', '/frames/f07.webp', '/frames/f08.webp',
  '/frames/f09.webp', '/frames/f10.webp', '/frames/f11.webp', '/frames/f12.webp',
  '/frames/f13.webp', '/frames/f14.webp', '/frames/f15.webp', '/frames/f16.webp',
  '/frames/f17.webp', '/frames/f18.webp', '/frames/f19.webp', '/frames/f20.webp',
  '/frames/f21.webp', '/frames/f22.webp', '/frames/f23.webp', '/frames/f24.webp'
]

const FRAME_COUNT = FRAME_SOURCES.length

/** 整段动画的滚动行程（vh），按帧数均分 */
const SCROLL_TOTAL_VH = 200
const SCROLL_PER_FRAME_VH = SCROLL_TOTAL_VH / FRAME_COUNT

// ── 画布与状态 ─────────────────────────────────────────
const region = useTemplateRef('region')
const canvas = useTemplateRef('canvas')
const ready = ref(false)
const loaded = ref(0)
const frameIndex = ref(0)
const progress = ref(0)

const MAX_DPR = 2
const PRELOAD_CONCURRENCY = 6
const images: (HTMLImageElement | undefined)[] = []
let observer: ResizeObserver | null = null

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/** 把一帧画到 canvas 上：backing store 按 DPR 放大，保持 CSS 尺寸 */
const draw = (index: number) => {
  const el = canvas.value
  const img = images[index]
  if (!el || !img?.complete || !img.naturalWidth) return
  const ctx = el.getContext('2d')
  if (!ctx) return
  const dpr = Math.min(MAX_DPR, window.devicePixelRatio || 1)
  const w = el.clientWidth
  const h = el.clientHeight
  if (!w || !h) return
  const bw = Math.round(w * dpr)
  const bh = Math.round(h * dpr)
  if (el.width !== bw || el.height !== bh) {
    el.width = bw
    el.height = bh
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, w, h)
  ctx.drawImage(img, 0, 0, w, h)
}

/** 进度变了就换帧：进度线性映射到帧号 */
const applyProgress = (p: number) => {
  const next = clamp(p, 0, 1)
  progress.value = next
  const index = Math.round(next * (FRAME_COUNT - 1))
  if (index !== frameIndex.value) {
    frameIndex.value = index
    draw(index)
  }
}

/** 预载一帧：解码完成即可绘制 */
const loadFrame = async (i: number) => {
  const img = new Image()
  img.decoding = 'async'
  img.src = FRAME_SOURCES[i]
  images[i] = img
  try {
    await img.decode()
  } catch {
    return
  }
  loaded.value++
  ready.value = true
  draw(frameIndex.value)
}

/** 剩余帧后台并发预载 */
const preloadRest = async () => {
  let cursor = 1
  while (cursor < FRAME_COUNT) {
    const batch: number[] = []
    while (cursor < FRAME_COUNT && batch.length < PRELOAD_CONCURRENCY) batch.push(cursor++)
    await Promise.all(batch.map((i) => loadFrame(i)))
  }
}

// ── 边界吸附 ───────────────────────────────────────────
/** 距边界多近才吸附（视口高度比例） */
const SNAP_THRESHOLD = 0.18
/** 停止滚动多久后判定吸附（ms） */
const SNAP_DELAY = 140

/** 吸附点：帧动画区起点、画布播完仍吸顶的位置、页面上标记 data-snap-stop 的占位区起点 */
const snapStops = (): number[] => {
  const el = region.value
  if (!el) return []
  const top = el.getBoundingClientRect().top + window.scrollY
  const set = new Set<number>([
    Math.round(top),
    Math.round(top + el.offsetHeight - window.innerHeight),
  ])
  for (const stop of document.querySelectorAll<HTMLElement>('[data-snap-stop]')) {
    set.add(Math.round(stop.getBoundingClientRect().top + window.scrollY))
  }
  return Array.from(set).sort((a, b) => a - b)
}

/**
 * 选出吸附目标。
 * 只考虑滚动方向上的边界：站在边界上继续往外滚时不会被拽回来，
 * 否则每一下滚动都被覆盖，表现为原地打转、滚不回去。
 */
const snapTarget = (y: number, direction: number): number | null => {
  const candidates = snapStops().filter((s) => (direction > 0 ? s > y + 1 : s < y - 1))
  if (!candidates.length) return null
  const nearest = candidates.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a))
  return Math.abs(nearest - y) <= window.innerHeight * SNAP_THRESHOLD ? nearest : null
}

const scrollRange = `${(FRAME_COUNT * SCROLL_PER_FRAME_VH).toFixed(1)}vh`

onMounted(() => {
  // 帧预载：先出第一帧，其余后台补齐
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // 降级：滚动不驱动动画，取中段一帧静态展示
    applyProgress(0.5)
    void loadFrame(frameIndex.value)
  } else {
    void loadFrame(0)
    void preloadRest()
  }
  // 断点切换 / DPR 变化后重绘当前帧
  observer = new ResizeObserver(() => draw(frameIndex.value))
  if (canvas.value) observer.observe(canvas.value)

  // 滚动层：ScrollTrigger 给进度，scrollEnd 做边界吸附
  gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)
  let lastY = window.scrollY
  let direction = 1
  let snapTween: gsap.core.Tween | null = null

  // 用户一动手就掐掉吸附补间：补间只做补位，不能压过用户的滚动意图
  const killSnap = () => {
    snapTween?.kill()
    snapTween = null
  }
  window.addEventListener('wheel', killSnap, { passive: true })
  window.addEventListener('touchstart', killSnap, { passive: true })

  ScrollTrigger.create({
    trigger: region.value!,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => {
      applyProgress(self.progress)
      const y = window.scrollY
      if (y !== lastY) {
        direction = y > lastY ? 1 : -1
        lastY = y
      }
    },
  })

  // scrollEnd 在最后一次滚动后 200ms 触发，正好是“停手才吸附”
  ScrollTrigger.addEventListener('scrollEnd', () => {
    const target = snapTarget(window.scrollY, direction)
    if (target == null) return
    snapTween?.kill()
    snapTween = gsap.to(window, {
      scrollTo: { y: target, autoKill: true },
      duration: 0.6,
      ease: 'power3.out',
      overwrite: true,
    })
  })
})

onBeforeUnmount(() => {
  observer?.disconnect()
  ScrollTrigger.getAll().forEach((t) => t.kill())
})

</script>

<template>
  <section ref="region" class="frame-region" :style="{ '--frame-scroll-range': scrollRange }">
    <div class="frame-stage">
      <canvas
        ref="canvas"
        class="frame-canvas"
        role="img"
        aria-label="滚动驱动的 360 度旋转帧序列"
      />
      <p v-if="!ready" class="frame-loading">正在加载帧序列 {{ loaded }} / {{ FRAME_COUNT }}</p>

      <div class="frame-hud">
        <span class="frame-count">帧 {{ frameIndex + 1 }} / {{ FRAME_COUNT }}</span>
        <span class="frame-track"><i :style="{ transform: `scaleX(${progress})` }" /></span>
      </div>
    </div>
  </section>
</template>


<style scoped>
/* 滚动轨道：可视区一屏 + 可滚动行程；内部舞台吸顶，帧随滚动推进 */
.frame-region {
  position: relative;
  height: calc(100vh + var(--frame-scroll-range, 200vh));
}

.frame-stage {
  position: sticky;
  top: 0;
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: clamp(10px, 2vh, 20px);
  padding: var(--nav-h) 16px clamp(16px, 4vh, 44px);
}

/* 帧画布：帧图带透明通道，直接落在页面底色上
   宽度同时受可用宽度与可用高度约束，保证画布 + HUD 一起落在视口内不裁切 */
.frame-canvas {
  display: block;
  width: min(100%, 1500px, calc((100vh - var(--nav-h) - 132px) * 16 / 9));
  height: auto;
  aspect-ratio: 16 / 9;
}

.frame-loading {
  margin: 0;
  font-size: 12px;
  letter-spacing: 0.14em;
  color: #64748b;
}

/* HUD：帧序号 + 进度条 */
.frame-hud {
  display: flex;
  align-items: center;
  gap: 12px;
}

.frame-count {
  font-size: 12px;
  letter-spacing: 0.12em;
  color: #64748b;
  font-variant-numeric: tabular-nums;
}

.frame-track {
  position: relative;
  display: block;
  width: clamp(120px, 22vw, 260px);
  height: 2px;
  border-radius: 2px;
  background: #c9d6e8;
  overflow: hidden;
}

.frame-track i {
  position: absolute;
  inset: 0;
  transform-origin: left center;
  background: linear-gradient(90deg, #0ea5e9, #65a30d);
}
</style>

