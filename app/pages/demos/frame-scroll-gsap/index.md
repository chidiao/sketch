# 帧动画 · GSAP ScrollTrigger 对照版

和 [手写版](/case-notes/demos/frame-scroll) 同一个案例，帧数据、进度映射、吸附策略都一致，**只有滚动层换成 GSAP ScrollTrigger**，方便直接对照两套滚动引擎的手感差异。

## 功能

- **滚动即播放**：滚轮、触摸滚动推进 24 帧序列，无播放按钮。
- **线性推进**：滚动多少走多少，帧序号与进度条实时同步。
- **边界吸附**：停手 200ms 后靠近边界自动补位，只朝滚动方向补，不把用户拽回去。
- **HUD**：帧序号 + 进度条。
- **响应式与降级**：画布随视口收缩，行程按 `vh` 等比缩短；开启「减弱动效」时静态展示一帧。

## 文件

| 文件 | 职责 |
|---|---|
| `app/components/demos/frame-scroll-gsap/index.vue` | 案例本体：帧数据、映射、绘制、吸附、ScrollTrigger 滚动层，全部写在这一个文件里 |
| `app/pages/demos/frame-scroll-gsap/index.vue` | 页面：前后占位区、浅蓝格子背景 |
| `app/pages/demos/frame-scroll-gsap/index.md` | 本文档 |

## 基本原理

### 1. 滚动轨道 + 吸顶舞台

与手写版一致：区域高度 = 一屏 + 行程，内部舞台 `position: sticky` 钉在视口顶，滚动时舞台不动，只换画布内容。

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

### 2. 进度 → 帧号（线性映射）

滚动进度 0→1 线性对应帧序列的首尾，进度走一半帧号也走到一半。

```ts
const index = Math.round(next * (FRAME_COUNT - 1))
```

GSAP 版的进度直接由 ScrollTrigger 给：`start: 'top top'` 到 `end: 'bottom bottom'` 正好对应吸顶生效的那一段，`self.progress` 就是 0→1。

### 3. 停手才吸附

吸附点与手写版相同：帧动画区起点、画布播完仍吸顶的位置、页面上 `data-snap-stop` 的占位区起点。判定放在 `scrollEnd`（最后一次滚动后 200ms 触发），滚动过程中不干预。

补位目标**只看滚动方向上的边界**：站在边界上继续往外滚时不会被拽回去，否则每一下滚动都被覆盖，表现为原地打转、滚不回来。

```ts
const snapTarget = (y: number, direction: number): number | null => {
  const candidates = snapStops().filter((s) => (direction > 0 ? s > y + 1 : s < y - 1))
  if (!candidates.length) return null
  const nearest = candidates.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a))
  return Math.abs(nearest - y) <= window.innerHeight * SNAP_THRESHOLD ? nearest : null
}
```

## 具体实现代码

### 为什么不直接用 ScrollTrigger 的 snap

ScrollTrigger 自带的 `snap` 要求瞬时滚动速度低于一个很小的阈值才会触发，而鼠标滚轮是离散跳变：一次滚动事件之后不再有新事件，速度值被冻结在高处，条件长期不成立，`snap` 实际不会触发（实测滚到边界附近停住，位置停在 700，没有吸附到 720）。

所以改用 ScrollTrigger 自己的 `scrollEnd` 事件来判定「停手」，补位交给 ScrollToPlugin 的补间执行。

### 注册插件与 ScrollTrigger

```ts
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin)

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
```

### scrollEnd 里做边界吸附

```ts
let snapTween: gsap.core.Tween | null = null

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
```

两个关键参数：

- `autoKill: true`——用户一旦自己滚动，补间立即让位，不会跟用户抢位置。
- `overwrite: true`——新补间覆盖旧的，避免两次吸附叠加。

### 用户一动就掐掉补间

补间只做补位，不能压过滚动意图。滚轮和触摸开始时直接 kill：

```ts
const killSnap = () => {
  snapTween?.kill()
  snapTween = null
}
window.addEventListener('wheel', killSnap, { passive: true })
window.addEventListener('touchstart', killSnap, { passive: true })
```

### 帧预载与绘制

和手写版一致：先解码第一帧立刻显示，其余帧后台并发预载；帧号变了才重画，backing store 按 DPR 放大（上限 2×）。

```ts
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

### 卸载

```ts
onBeforeUnmount(() => {
  observer?.disconnect()
  ScrollTrigger.getAll().forEach((t) => t.kill())
})
```

## 注意点

- **`overflow-x: clip` 而不是 `hidden`**：祖先变成滚动容器会让内部 `position: sticky` 失效。
- **格子背景用 `position: fixed` + `isolation: isolate`**：`background-attachment: fixed` 在 iOS 上失效，`z-index: -1` 的伪元素需要独立层叠上下文才不会被 `body` 背景盖住。
- **补间不能压过用户**：`autoKill: true` 加上 `wheel` / `touchstart` 时 kill 补间，否则贴边慢滚会出现 `718 → 720 → 718 → 720` 原地打转、大幅回滚无效。
- **`prefers-reduced-motion: reduce`**：不跟随滚动，只取中段一帧静态展示。
- **箭头用 `@lucide/vue` 具名组件**（`ChevronDown` / `ChevronUp`，`stroke-width: 1.6`），不用字符或 emoji 充当图标。

## 与手写版的差异

| | 手写版 | GSAP 版 |
|---|---|---|
| 滚动引擎 | Lenis 平滑滚动 | 原生滚动 + ScrollTrigger |
| 进度来源 | `lenis.on('scroll')` 里算区域进度 | ScrollTrigger `onUpdate` 的 `self.progress` |
| 吸附触发 | 自己计时，停手 140ms 后判定 | ScrollTrigger `scrollEnd`，停手 200ms 后触发 |
| 补位执行 | `lenis.scrollTo` | ScrollToPlugin 补间 + `autoKill` |
| 新增依赖 | 无 | `gsap` |

两版在同一视口下行为一致：滚到 700 停下都吸附到 720，滚到底都停在帧 24 / 24。差异只有一处——手写版用 `lerp: 0.1` 做惯性，帧与滚动之间有轻微延迟；GSAP 版是原生滚动，跟手但没有惯性。