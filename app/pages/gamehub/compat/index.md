# compat 右侧动画：三幕演示与最小实现

这一页用 `AppCaseSnapDeck` 一屏一个案例，放了两个版本：第一屏 `GamehubCompat` 是复刻原站的兼容查询动画，第二屏 `GamehubCompatSimple` 是同一动画的三幕最小学习版。两屏共用翻页容器，但各自有完整的时间轴，互不嵌套滚动引擎。

## 从人的视角看：三个场景

不管原版还是简化版，演示的都是同一段操作：**看全部游戏数 → 点开机型列表选机型 → 看该机型的结果**。

| 场景 | 人看到的界面 | 人的动作 | 切到下一幕的方式 |
|---|---|---|---|
| 1 · 全部游戏 | 机型栏显示「机型」，数字滚到 244，游戏列表收起 | 点机型栏右侧下拉箭头（按钮波纹） | 弹层升起盖住主卡、主卡退让变暗 |
| 2 · 选择机型 | 机型列表展开，其中 Samsung Galaxy S25 Ultra 一行被选中 | 点目标机型行（波纹 + 高亮） | 弹层落回、主卡归位、机型文案切换 |
| 3 · 该机型结果 | 数字回落到 49，6 张游戏卡展开出现 | — | 停留后重置，从头循环 |

真正的"人的动作"只有两次点击，其余都是这两次点击引出的反馈与转场。第 1 幕与第 3 幕是**同一张主卡**，只是数据状态不同；第 2 幕是覆盖其上的弹层。

## 主案例：时间轴 + 布尔标记

`GamehubCompat`（`app/components/gamehub/compat/index.vue`）用 `steps` 数组声明所有时间点，`speed = 1.5` 统一缩放，实际循环周期 `9600 / 1.5 = 6400ms`：

```ts
const speed = 1.5
const steps = [
  [0,    () => { setFlags({ tp: false, op: false, s3: false, row: false }); setText(0) }],
  [300,  () => tween(0, 244, 1300 / speed)],
  [1800, () => setFlags({ tp: true })],
  [2150, () => setFlags({ op: true })],
  [3400, () => setFlags({ row: true })],
  [4300, () => { setFlags({ tp: false, op: false, s3: true, row: true }); tween(244, 49, 800 / speed) }],
]
```

四个布尔标记各管一类视觉：`tp` 触发 `.tap` 点击波纹（".55s ease-out"，同时作用于主卡下拉箭头与目标行）；`op` 让 `.msheet` 从 `translateY(611px) scale(.86)` 上滑到位、`.mcard` 退让到 `translateY(300px) scale(.84)` 并模糊压暗；`row` 给第 3 行加淡绿底与勾号回弹（`cubic-bezier(.3,1.6,.5,1)`）；`s3` 收起弹层、主卡归位、机型文案从「机型」换成 `Samsung Galaxy S25 Ultra`，并把 `.g3w` 高度从 0 撑到 474px，6 张游戏卡按 `70ms × --i + 250ms` 交错入场。

数字补间用 rAF 做三次 ease-out，`document.hidden` 时停帧：

```ts
function tween(from, to, duration) {
  const start = performance.now()
  function frame(now) {
    if (document.hidden) return
    const t = Math.min(1, Math.max(0, (now - start) / duration))
    setText(from + (to - from) * (1 - Math.pow(1 - t, 3)))
    if (t < 1) requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
```

## 主案例：舞台与外围机制

- **等比缩放**：`layout()` 按 `min((vc.clientWidth - 32) / 424, (vc.clientHeight - 48) / 704)`（下限 `.45`）算出 `k`，`.fit` 设 `424k × 704k`，`.fit-in` 设 `scale(k)`；`ResizeObserver` 监听容器，无 support 时退回 `resize`。
- **独立背景动画**：`.vc-bg` 用 `vcpan 16s ease-in-out infinite alternate` 缓慢平移，与 `6400ms` 演示时间轴不同步；模糊 70px + 径向遮罩。
- **减弱动效**：`prefers-reduced-motion: reduce` 时跳过时间轴，直接置 `s3 + row`、数字 49，并关闭所有 CSS 过渡与背景动画。
- **清理**：卸载时清 `timers`、断 `observer`、移 `resize` 监听。

## 简化版：用单状态表达三幕

`GamehubCompatSimple`（`app/components/gamehub/compat/Simple.vue`）保留三幕叙事、两次数字补间和两次按钮波纹，把 DOM 收敛为**按钮、数字、badge** 三类元素，样式主要由 UnoCSS 工具类承担，scoped 样式只留波纹 `@keyframes`：

```ts
const scene = ref(1) // 1 全部 → 2 选机型 → 3 结果
const badgeText = computed(() => scene.value === 3 ? 'Samsung Galaxy S25 Ultra' : '全部')
```

单个 `scene` 替代了原版的 `tp / op / s3 / row`，badge 承担"当前筛选条件"的语义：场景 1 为「全部」，场景 3 换成所选机型名。去掉了原站素材、424×704 缩放画布、主卡退让、模糊与游戏卡交错入场。

### 时间轴对照（实际毫秒 = 源码时刻 / 1.5）

| 事件 | 主案例 | 简化版 | 说明 |
|---|---|---|---|
| 数字 `0 → 244` | 200ms 起，867ms | 200ms 起，1067ms | 简化版稍放慢，给人看清数字的时间 |
| 第一次按钮波纹 | 1200ms | 1600ms | 数字滚完后停顿约 330ms 再点 |
| 进入场景 2 | 1433ms | 1900ms | 波纹后留 300ms 缓冲 |
| 选中目标机型 | 2267ms | 3100ms | 选项展开后净停留约 900ms |
| 进入场景 3、`244 → 49` | 2867ms 起，533ms | 3600ms 起，600ms | 数字随机型切换回落，badge 同步更新 |
| 重置循环 | 6400ms | 6400ms | 结果态停留约 2.2s 后重播 |

原版前三步间隔较紧，靠弹层上滑、主卡退让等 0.9s 大过渡提供缓冲；简化版去掉这些过渡后，若照搬原时刻，前两幕会一闪而过，因此把观察停顿补到前两幕、从第三幕的长时间停留中借回时长，总周期不变。

## 翻页容器与文档模式

```vue
<AppCaseStudy layout="horizontal">
  <AppCaseSnapDeck>
    <AppCaseSnapDeckScreen><GamehubCompat /></AppCaseSnapDeckScreen>
    <AppCaseSnapDeckScreen><GamehubCompatSimple /></AppCaseSnapDeckScreen>
  </AppCaseSnapDeck>
</AppCaseStudy>
```

`AppCaseSnapDeck` 的同目录独立 hook `useSnapDeck.ts` 只吸附 `:scope > .deck-screen`，不干扰案例内部 DOM；不足两屏不启动引擎，`activeIndex` 写到容器 `data-active`。因为吸附依赖 window 滚动，页面声明 `caseNotes: true` + `caseNotesMode: 'new-tab'`，拆解文档由外壳按钮在新标签打开 `/case-notes/gamehub/compat`，不嵌进 `AppCaseStudy` 的独立滚动面板。`?full=1` 与封面链路由 layout 与 `cover-capture` 统一处理。
