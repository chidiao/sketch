# SVG 驱动动画：路径流光与仪表盘

这一页的两屏都把 SVG 当作动画主角，但驱动方式恰好是两种典型套路：第一屏**纯 CSS 关键帧**推动 `stroke-dashoffset` 与 `background-position`，第二屏用 **rAF 直接写 SVG 属性**，把同一个进度同时映射到圆弧和 46 根刻度上。

页面由 `AppCaseSnapDeck` + `AppCaseSnapDeckScreen` 翻屏组织，两屏各自独立、不互相复用代码：

| 屏 | 组件 | 驱动方式 | 核心属性 |
|---|---|---|---|
| 1 | `app/components/gamehub/svg/Trace.vue` | CSS `@keyframes` + `animation-delay` | `stroke-dasharray` / `stroke-dashoffset`、`background-position` |
| 2 | `app/components/gamehub/svg/Dimensity.vue` | `requestAnimationFrame` 写 DOM 样式 | `stroke-dashoffset`、`classList` |

## 一、路径流光：让光点沿线条跑

### 1. 暗线打底 + 亮线流动

每条轨迹画两遍：暗线用渐变描边（靠近中心亮、向外淡出），亮线只画一小段虚线并不断位移，于是看起来像光点在电路里穿行。

```html
<svg viewBox="0 0 1200 592" aria-hidden="true">
  <g class="tr">
    <path v-for="(d, i) in paths" :key="i" :d="d" :stroke="`url(#lg${i})`" />
  </g>
  <path
    v-for="p in trails"
    :key="p"
    class="fx"
    pathLength="100"
    :d="paths[p]"
  />
</svg>
```

`pathLength="100"` 是关键：它把不同实际长度的路径统一归一化到 `0~100`，所以所有流光可以共用同一组 `dasharray` / `dashoffset`，不必逐条计算周长。

```css
.fx {
  fill: none;
  stroke: #e4ff7a;
  stroke-width: 2px;
  stroke-dasharray: 9 120;   /* 9 单位亮线 + 120 单位空白 */
  stroke-dashoffset: 9px;
  filter: drop-shadow(0 0 3px #d2ff30e6) drop-shadow(0 0 8px #d2ff3073);
  animation: 4.6s cubic-bezier(.45, .05, .55, .95) infinite trace;
}
@keyframes trace {
  0%       { stroke-dashoffset: 9px; opacity: 0; }
  6%, 50%  { opacity: 1; }
  64%, to  { stroke-dashoffset: -80px; opacity: 0; }
}
```

3 条主轨迹（`trails = [0, 2, 5]`）用 `animation-delay: 0 / 1.5s / 3s` 错峰，刚好把 4.6s 周期均分成三段。

### 2. 连线扫光：用背景渐变代替第二条 SVG

另外 12 条连线更短、更密，不必再叠 SVG：底层是一条 `linear-gradient` 暗线，上层 `.sh` 用一条 400% 宽的荧光渐变做 `background-position` 位移。

```css
.sh {
  background: linear-gradient(90deg, #0000 0 45%, #d2ff3026 47%,
    #e4ff7a 50%, #d2ff3026 53%, #0000 55% 100%) 100% 0 / 400% 100%;
  animation: 4.2s cubic-bezier(.45, .05, .55, .95) infinite shine;
  animation-delay: var(--d);        /* 0 ~ 3.4s 交错 */
  animation-direction: var(--dir);  /* normal / reverse */
}
@keyframes shine {
  0%      { background-position: 100% 0; }
  70%, to { background-position: 0 0; }
}
```

每条连线的数据写成数组 `[left, top, innerWidth, innerHeight, transform, delay, direction]`，用 `v-for` 渲染；同一个 `.sh` 类靠 `--d` / `--dir` 两个 CSS 变量产生 12 种相位与方向。中心 `corep` 光晕同理，用 `3.2s ease-out infinite` 做 `scale(.9) → 1.35` 的呼吸扩散。

> 周边 6 个端点是 SKETCH 大写字母毛玻璃卡片，静态外观全部交给 UnoCSS 类名，不参与动画。

## 二、仪表盘：rAF 把进度写进 SVG

圆环半径 `r = 118`，整周约 `741`，其中 `270°` 的弧长 `741 × 270/360 ≈ 556`——原站用 `stroke-dasharray: 556 1000` 正好留出 90° 缺口。初始 `stroke-dashoffset: 556px` 等于整条弧被推到视窗外，随着 offset 降到 `0`，弧线从 0% 长到 100%。

### 1. 生成 46 根刻度

原站用等角公式把刻度铺在 135° 起、跨 270° 的扇面上：

```ts
const TICKS = 46
const tickLines = Array.from({ length: TICKS }, (_, i) => {
  const a = (i / 45) * 270 * Math.PI / 180
  return {
    x1: 150 + 134 * Math.cos(a), y1: 150 + 134 * Math.sin(a),
    x2: 150 + 142 * Math.cos(a), y2: 150 + 142 * Math.sin(a)
  }
})
```

SVG 整体 `rotate(135deg)`，因此刻度与圆弧自动对齐到左下开口、向右上绕行的位置。

### 2. 一个进度，两处响应

`paint(progress)` 是整屏的核心：同一个 `0 → 1` 的值既写 `strokeDashoffset`，又决定点亮多少根刻度。

```ts
const ARC = 556
const paint = (progress) => {
  arcRef.value.style.strokeDashoffset = (ARC * (1 - progress)).toFixed(1)
  const lit = Math.round(progress * TICKS)
  ticksRef.value.querySelectorAll('line').forEach((line, i) => {
    line.classList.toggle('on', i < lit)
  })
}
```

刻度的过渡只是一条 CSS 规则，颜色变化不需要 JS 逐帧插值：

```css
.gauge #ticks line       { stroke: #ffffff24; stroke-width: 2px; transition: stroke .3s; }
.gauge #ticks line.on    { stroke: #d4ff3ad9; }
.gauge .arc {
  stroke: url(#gg);        /* #7CFFB2 → #D4FF3A */
  stroke-dasharray: 556 1000;
  stroke-dashoffset: 556px;
  filter: drop-shadow(0 0 8px #d4ff3a8c);
}
```

### 3. 补间函数与时间轴

`steps` 沿用原站 `tr()` 的节拍，`speed = 1.5` 是统一节拍器（实际毫秒 = 源码时刻 ÷ speed）：

| 源码时刻 | 实际时刻 | 动作 |
|---|---|---|
| `0` | 0ms | 清空状态类、重置弧线与刻度 |
| `300` | 200ms | 挂 `s1` |
| `1300` | 867ms | 挂 `s2`，`countUp()` 用 1200ms `easeOutCubic` 上扬到满 |
| `6600` | 4400ms | 挂 `s3`，`drain()` 用 470ms 线性回收 |
| `7600` | 5067ms | 重新开始下一轮 |

```ts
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

const easeOutCubic = (t) => 1 - (1 - t) ** 3
function countUp() { cancelAnimationFrame(raf); paint(0); raf = tween(1200, paint, easeOutCubic) }
function drain()   { cancelAnimationFrame(raf); raf = tween(470, (t) => paint(1 - t)) }
```

中心芯片是常驻的第二层氛围：SVG 描边同样走 `#gg` 渐变，带 `drop-shadow(0 0 18px #d4ff3a59)` 与 `3.2s` 循环的 `chipglow`，它不参与弧线进度。氛围底图沿用原站线上图片，但把 `opacity` 压到 `0.22` 并加 `brightness(.85)`，避免全屏舞台下背景过亮抢走仪表盘的注意力。

## 三、两种驱动怎么选

| 方式 | 适合 | 本页例子 |
|---|---|---|
| CSS `@keyframes` + `animation-delay` | 固定节奏、多路错峰、无需与状态联动，交给合成器更省心 | 3 条轨迹流光、12 条连线扫光、中心光晕、`chipglow` |
| `rAF` 写 SVG 属性 | 一个进度要同时驱动多个元素，或需要缓动曲线、反向回收 | 圆弧 `strokeDashoffset` + 46 根刻度点亮 |

## 四、工程细节：别让动画在切屏后还在跑

两屏都做了减弱动效兜底，第二屏另有一套完整的播放生命周期：

- 第二屏用 `IntersectionObserver`（`threshold: 0.25`）控制进入视口才 `start()`、离屏立即 `stop()`；
- `stop()` 同时 `clearTimeout`、`cancelAnimationFrame` 并重置弧线与刻度，组件卸载也调用它；
- `prefers-reduced-motion: reduce` 时第一屏关闭循环关键帧，第二屏直接把进度定格在 `1`；
- 第二屏还监听 `transitionrun`，把 CSS 过渡的 `playbackRate` 同步到 `1.5`，保证刻度变色的节奏与弧线一致。

## 动手改一改

1. **调节奏**：改第一屏 `.fx` 的 `4.6s` 与三条 `.f2/.f3` 延迟，或改第二屏 `tween(1200, ...)` 的时长，观察光点的疏密与加载感。
2. **换配色**：第一屏改 `--lime` 系的 `#e4ff7a` / `#d2ff30`，第二屏改 `<linearGradient id="gg">` 的两个 `stop-color`，发光 `drop-shadow` 同步换色。
3. **加密刻度**：把 `TICKS` 从 46 改成 60（同时把角度分母 `45` 改成 `TICKS - 1`），`paint()` 会按新数量自动分配点亮进度。
4. **加一条流光**：往 `paths` 添一条 SVG 路径并把下标放进 `trails`，再在 `gradients` 补对应起止坐标即可；`pathLength="100"` 让新路径自动复用现有流光参数。
