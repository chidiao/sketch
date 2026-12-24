# 时间轴状态动画：三幕最小实现

这类动画的实质不是「逐帧画出来」，而是**在几个关键时刻切换状态类，把补间交给 CSS**：JS 只负责「什么时候变」，CSS 负责「怎么变」。它比逐帧驱动省心，也比一堆散落的 `setTimeout` 好维护。

本文以本页最后一屏的最小版（`app/components/gamehub/timeline/Simple.vue`）为例，拆解完整写法。为了聚焦动画本身，界面只保留形状：搜索框、下拉按钮、数字、圆点徽章、色块列表、选项与大按钮，不放文字和游戏图。

## 三幕结构

| 幕 | 根节点状态 | 画面变化 | 如何进入下一幕 |
|---|---|---|---|
| 1 | `s1` → `tp` | 搜索框、下拉按钮、数字从 `0` 滚到 `244`、四个带圆点的徽章；下拉按钮出现一次点击波纹 | 波纹之后 `scene = 2` |
| 2 | `s2` | 在第一幕底板上展开 3×2 色块列表，6 个色块按 `--i` 交错淡入上滑 | 停留后 `scene = 3` |
| 3 | `s3` → `pk` | 底板退让模糊、结果面板从底部上滑；3 个选项 + 大按钮，首个选项出现勾选与按钮角标 | 重置并从头循环 |

三幕共用同一个 424×704 的画布，第 1、2 幕是同一张底板（第 2 幕只是把它撑高），第 3 幕是覆盖其上的另一张面板。状态全部挂在画布根节点上，子元素只根据祖先状态做过渡。

## 一、用 `steps` 声明时间轴

把「时刻 → 动作」写成一张表，比在业务代码里到处埋 `setTimeout` 清楚得多：

```ts
const scene = ref(1)
const tap = ref(false)
const picked = ref(false)
const count = ref(0)

const speed = 1.5
const steps = [
  [0,    () => { scene.value = 1; tap.value = false; picked.value = false; count.value = 0 }],
  [200,  () => tween(0, 244, 1300 / speed)],
  [1800, () => { tap.value = true }],
  [2100, () => { scene.value = 2 }],
  [4700, () => { tap.value = false; scene.value = 3 }],
  [6100, () => { picked.value = true }]
]
```

`speed` 是统一节拍器：**实际毫秒 = 源码时刻 ÷ speed**。这里 `speed = 1.5`，整套 `9000 / 1.5 = 6000ms` 循环一次。播放函数负责派发并在结尾重新调用自己：

```ts
function play() {
  timers.forEach(clearTimeout)
  timers = []
  cancelAnimationFrame(rafId)

  steps.forEach(([time, run]) => {
    timers.push(setTimeout(run, Math.round(time / speed)))
  })
  timers.push(setTimeout(play, Math.round(9000 / speed)))
}
```

注意开头先清旧定时器和 rAF：重播、组件卸载、减弱动效分支共用同一个重置入口，不会叠出两条时间轴。

## 二、数字用 rAF 补间，CSS 只管「形」

数字需要连续变化，CSS `transition` 做不到内容插值，用一次三次 ease-out 的 `requestAnimationFrame` 就够了：

```ts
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
```

`document.hidden` 时直接停帧，避免切到后台后回来看到跳变。

## 三、模板只绑定状态，过渡全交给 CSS

根节点拼接状态类，其余元素保持干净的结构：

```vue
<div
  ref="boardRef"
  :class="[
    'absolute left-0 top-0 h-[704px] w-[424px] origin-top-left overflow-hidden',
    `s${scene}`,
    { tp: tap, pk: picked }
  ]"
>
  <div class="card ...">          <!-- 第 1、2 幕底板 -->
    <div class="gallery ...">
      <i v-for="(color, i) in tiles" class="tile ..." :style="{ '--i': i, background: color }" />
    </div>
  </div>
  <div class="result ...">        <!-- 第 3 幕面板 -->
    <div v-for="color in covers" class="row ..."><i class="radio ..." /></div>
  </div>
</div>
```

静态外观（尺寸、圆角、半透明、flex/grid 布局）用 UnoCSS 工具类写掉；需要跨状态维护的过渡、关键帧和交错延迟留在 scoped 样式里：

```css
/* 第 1 → 3 幕：底板退让并模糊压暗 */
.card {
  transition: transform .9s cubic-bezier(.16, 1, .3, 1),
              opacity .7s cubic-bezier(.16, 1, .3, 1), filter .7s;
}
.s3 .card {
  opacity: 0;
  filter: blur(3px) brightness(.6);
  transform: translateY(300px) scale(.84);
}

/* 第 1 → 2 幕：高度展开 + 色块交错入场 */
.gallery { transition: height .9s cubic-bezier(.16, 1, .3, 1); }
.s2 .gallery { height: 474px; }
.tile {
  opacity: 0;
  transform: translateY(18px);
  transition: opacity .5s, transform .7s cubic-bezier(.16, 1, .3, 1);
}
.s2 .tile {
  opacity: 1;
  transform: none;
  transition-delay: calc(var(--i) * 70ms + .25s);
}

/* 第 2 → 3 幕：结果面板上滑 */
.result {
  opacity: 0;
  transform: translateY(611px) scale(.86);
  transition: transform .9s cubic-bezier(.16, 1, .3, 1),
              opacity .7s cubic-bezier(.16, 1, .3, 1);
}
.s3 .result { opacity: 1; transform: none; }

/* 选中反馈：描边 + 勾选回弹 + 按钮角标 */
.pk .row:first-child { box-shadow: inset 0 0 0 2px #565656; }
.pk .row:first-child .radio::after { opacity: 1; transform: none; }
.pk .bigbtn-mark { transform: none; }
```

三个关键点：

- **交错延迟不写 N 条规则**：元素上写 `--i`，CSS 里用 `calc(var(--i) * 70ms + .25s)` 一次算完。
- **回弹手感**：勾选的圆点用 `cubic-bezier(.3, 1.6, .5, 1)`（超过 1 的控制点产生轻微过冲），点击波纹用 `@keyframes tap` 做 0.3→0.8→1.3 的缩放淡出。
- **图标用类名**：下拉箭头写成 `<i class="inline-block i-lucide-chevron-down text-[18px] text-[#a1a1a6]" aria-hidden="true" />`，由 UnoCSS `presetIcons()` 生成 mask，不需要导入组件、也不必引 `<img>`；尺寸跟 `text-[18px]`、颜色跟 `currentColor`。

## 四、固定画布等比缩放

动画坐标按 424×704 设计，运行时按容器尺寸算一个缩放系数 `k`，避免在每个分辨率下重排内部像素：

```ts
function layout() {
  const k = Math.max(.45, Math.min(1,
    (vc.clientWidth - 32) / 424,
    (vc.clientHeight - 48) / 704
  ))
  fit.style.width = `${424 * k}px`
  fit.style.height = `${704 * k}px`
  board.style.transform = `scale(${k.toFixed(4)})`
}
```

`ResizeObserver` 监听外层容器变化并调用 `layout()`；不支持时退回 `window.resize`。因为画布是 `transform: scale()`，内部所有过渡的位移、模糊、圆角会一起等比缩放，无需额外适配。

## 五、收尾两件事

- **减弱动效**：`prefers-reduced-motion: reduce` 时跳过时间轴，直接置最终状态（`scene = 3; picked = true`），并在 CSS 里 `animation: none !important; transition: none !important`。
- **卸载清理**：`onBeforeUnmount` 里清 `timers`、`cancelAnimationFrame(rafId)`、`resizeObserver.disconnect()` 并移除 `resize` 监听。

## 动手改一改

1. **调节奏**：只改 `speed` 就能整体加速/减速；改某一幕停留时长则调 `steps` 里对应的时间点，记得同步最后的循环周期 `9000 / speed`。
2. **换配色**：`dots`（徽章圆点）、`tiles` / `covers`（色块）都是普通数组，直接换色值即可。
3. **加一幕**：扩展 `scene` 的取值 → 在 `steps` 里加一行切换 → 在 scoped 样式里加 `.sN .xxx` 规则；不要改已有幕的过渡。
4. **划分样式归属**：位置、尺寸、圆角、颜色、透明度等静态样式优先 UnoCSS 工具类；跨状态的 `transition`、`@keyframes`、伪元素勾选、`calc(var(--i) * ...)` 交错留在 scoped 里单独维护，读起来最清楚。

一句话：**时间轴定节拍，状态类定画面，CSS 定过程**——掌握这三件事，就能把任意一段演示动画拆成可读、可改的最小实现。
