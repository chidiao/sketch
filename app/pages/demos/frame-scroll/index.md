# 帧动画：滚动驱动的 360° 帧序列

一条长滚动轨道把 24 张帧图串成一段连续动画：往下滚，画面里的物体随滚动旋转；停下来时会在边界处轻微对齐。

## 功能

- **滚动即播放**：滚轮、触摸滚动直接推进帧序列，没有「播放」按钮。
- **线性推进**：滚动多少走多少，帧序号与进度条实时同步。
- **边界吸附**：停手时靠近边界自动补位，滚出帧动画区不会出现「半个身子」卡在中间。
- **HUD**：常驻显示当前第几帧、进度走到百分之几。
- **响应式**：画布随视口高度收缩；行程按 `vh` 计，移动端更矮则行程等比缩短。
- **降级**：开启系统「减弱动效」时不跟随滚动，只静态展示中段一帧。

## 文件

| 文件 | 职责 |
|---|---|
| `app/components/demos/frame-scroll/index.vue` | 案例本体：帧数据、进度映射、绘制、吸附、滚动层，全部写在这一个文件里 |
| `app/pages/demos/frame-scroll/index.vue` | 页面：前后占位区、浅蓝格子背景 |
| `app/pages/demos/frame-scroll/index.md` | 本文档 |

组件只管帧动画本身，页面负责占位区与内容流。

## 基本原理

### 1. 滚动轨道 + 吸顶舞台

区域高度 = 一屏 + 滚动行程，内部舞台用 `position: sticky` 钉在视口顶端。滚动时舞台不动，只有画布内容在换帧。

```vue
<section ref="region" class="frame-region" :style="{ '--frame-scroll-range': scrollRange }">
  <div class="frame-stage">
    <canvas ref="canvas" class="frame-canvas" />
  </div>
</section>
```

```css
.frame-region {
  position: relative;
  height: calc(100vh + var(--frame-scroll-range, 200vh));
}

.frame-stage {
  position: sticky;
  top: 0;
  height: 100vh;
}
```

整段动画的滚动行程固定 200vh，再按帧数均分：每帧 200 / 24 ≈ 8.3vh。

```ts
const SCROLL_TOTAL_VH = 200
const SCROLL_PER_FRAME_VH = SCROLL_TOTAL_VH / FRAME_COUNT
const scrollRange = `${(FRAME_COUNT * SCROLL_PER_FRAME_VH).toFixed(1)}vh`
```

### 2. 进度 → 帧号（线性映射）

滚动进度 0→1 线性对应帧序列的首尾：进度走一半，帧号也走到一半。

```ts
const index = Math.round(next * (FRAME_COUNT - 1))
```

进度本身由滚动位置算出：区域顶部对齐视口顶是 0，区域底部对齐视口底是 1。

```ts
const rect = region.value!.getBoundingClientRect()
const scrollable = rect.height - window.innerHeight
applyProgress(scrollable > 0 ? -rect.top / scrollable : 0)
```

### 3. 停手才吸附

吸附点有三个来源：帧动画区起点、画布播完仍吸顶的位置、页面上标记 `data-snap-stop` 的占位区起点。

判定时机放在「停手 140ms 后」，滚动过程中完全不干预；再配合 18% 视口高度的阈值，只有靠近边界才补位。

补位目标必须**只看滚动方向上的边界**：站在边界上继续往外滚时，如果还把边界当候选，就会被一直拽回来，表现为原地打转、滚不回去。

```ts
const SNAP_THRESHOLD = 0.18
const SNAP_DELAY = 140

const snapTarget = (y: number, direction: number): number | null => {
  const candidates = snapStops().filter((s) => (direction > 0 ? s > y + 1 : s < y - 1))
  if (!candidates.length) return null
  const nearest = candidates.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a))
  return Math.abs(nearest - y) <= window.innerHeight * SNAP_THRESHOLD ? nearest : null
}
```

## 具体实现代码

### 帧预载：先出第一帧，其余后台补齐

```ts
const MAX_DPR = 2
const PRELOAD_CONCURRENCY = 6
const images: (HTMLImageElement | undefined)[] = []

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
```

### 绘制：backing store 按 DPR 放大，CSS 尺寸不动

帧图带透明通道，直接落在页面底色上，不加背板。

```ts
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
```

帧号变了才重画，滚动时同一帧不会反复重绘：

```ts
const applyProgress = (p: number) => {
  const next = clamp(p, 0, 1)
  progress.value = next
  const index = Math.round(next * (FRAME_COUNT - 1))
  if (index !== frameIndex.value) {
    frameIndex.value = index
    draw(index)
  }
}
```

### 吸附点收集

```ts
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
```

### 滚动层：Lenis 平滑滚动 + 停手吸附

```ts
lenis = new Lenis({ autoRaf: true, lerp: 0.1, smoothKeyboard: true })

let lastY = window.scrollY
let direction = 1
let snapTimer = 0

lenis.on('scroll', () => {
  // 进度
  const rect = region.value!.getBoundingClientRect()
  const scrollable = rect.height - window.innerHeight
  applyProgress(scrollable > 0 ? -rect.top / scrollable : 0)

  // 滚动方向
  const y = window.scrollY
  if (y !== lastY) {
    direction = y > lastY ? 1 : -1
    lastY = y
  }

  // 停手才判定吸附：滚动过程中完全自由
  clearTimeout(snapTimer)
  snapTimer = window.setTimeout(() => {
    const target = snapTarget(window.scrollY, direction)
    if (target == null) return
    // 不加 lock：Lenis 收到用户输入会 animate.stop()，补位随时可被接管
    lenis!.scrollTo(target, { duration: 0.6, easing: (t) => 1 - Math.pow(1 - t, 3) })
  }, SNAP_DELAY)
})
```

### HUD：帧序号 + 进度条

```vue
<div class="frame-hud">
  <span class="frame-count">帧 {{ frameIndex + 1 }} / {{ FRAME_COUNT }}</span>
  <span class="frame-track"><i :style="{ transform: `scaleX(${progress})` }" /></span>
</div>
```

## 注意点

- **`overflow-x: clip` 而不是 `hidden`**：祖先一旦变成滚动容器，内部 `position: sticky` 会失效，吸顶舞台就散了。
- **格子背景用 `position: fixed` + `isolation: isolate`**：`background-attachment: fixed` 在 iOS 上失效，而 `z-index: -1` 的伪元素如果不在独立层叠上下文里会被 `body` 背景盖住。
- **吸附补间不加 `lock`**：加了之后补位动画会压过用户的滚动意图，手感变成「推不动」。
- **`prefers-reduced-motion: reduce`**：不跟随滚动，只取中段一帧静态展示。
- **DPR 与断点**：backing store 上限 2×，`ResizeObserver` 在断点切换后重绘当前帧。
- **箭头用 `@lucide/vue` 具名组件**（`ChevronDown` / `ChevronUp`，`stroke-width: 1.6`），不用字符或 emoji 充当图标。

## 库版对照

`/demos/frame-scroll-gsap` 把滚动层换成 GSAP ScrollTrigger，帧数据、映射、吸附策略与本页一致，手感可直接对照，细节见那页的拆解文档。