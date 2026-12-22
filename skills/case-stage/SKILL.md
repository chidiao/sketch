---
name: case-stage
description: sketch 项目案例页的舞台规范：不放标题与说明、只留主体内容且垂直水平居中，两种视图几何一致。新增或修改案例组件时使用。
---

# 案例舞台规范

案例页是**纯舞台**，不是内容页。用户明确要求：所有案例**只保留主题内容、居中显示**，标题、说明文字、按钮都不属于案例本身。

## 三条硬约定

1. **不放标题**：案例组件里不写 `<h1>`/`<h2>`、不写「来自 XX 的真实评价」这类原站标题，也不写案例说明。案例名称只出现在首页卡片、站点页列表和 `useHead({ title })` 里。
2. **主体居中**：根容器占满视口（`min-height/height: 100vh` 或 `h-screen`），主体在水平、垂直方向都居中——`display:grid; place-items:center` / `display:flex; align-items:center; justify-content:center` / `flex-direction:column; justify-content:center` 均可。不要靠 `padding-top` 把内容压到某个位置。
3. **两种视图几何一致**：默认视图的 nav 是 `fixed` 不占文档流，全屏视图（`?full=1`）只是隐藏外壳（见 `fullscreen-view`），所以同一个组件在两种 URL 下看到的构图必须相同。封面截全屏视图才等于实际效果。

## 现状对照

| 案例 | 根容器 | 居中方式 |
|---|---|---|
| `gamehub/CompatPanel.vue` | `.vc` `height:100vh` | `display:grid; place-items:center`，内层 `.fit` 424×704 固定 |
| `gamehub/ReviewsPanel.vue` | `.reviews` `min-height:100vh` | `display:flex; flex-direction:column; justify-content:center`，`.rv-wrap` 两行跑马灯 |
| `gamehub/HeroPanel.vue` | `.hero` `min-height:100vh` | `display:flex; align-items:center; justify-content:center`，背景墙绝对定位铺满 |
| `gamehub/ScrollStage.vue` | `.stage` `min-height:100vh`，内层 `.screen` 逐屏 `min-height:100vh` | 每屏 `.screen` flex 居中放一句 `.motto`；每屏一个 `.glow` 彩色光晕（compat 的 `vc-bg` 手法：双色径向渐变 + `blur(70px)` + radial mask + 缓慢平移），底色 `var(--base)` 深色纯色 |
| `demos/CssPatterns.vue` | `.stage` `min-height:100vh`，内层 `.screen` 逐屏 `min-height:100vh` | 首屏格子背景 + `.cover-title` 渐变大标题（封面用，无代码）；第二屏起格子/圆点/斜纹等 `.pattern` 铺底 + `<CommonCodeBlock />` 高亮代码；复用 `useSnapScroll` |
| `demos/CodeRain.vue` | `min-h-screen w-full` | canvas `absolute inset-0` 铺满，本身就是满屏主体 |
| `demos/PicsumWall.vue` | `min-h-screen pt-nav` + 内层 `.wall-fill`（= `min-height: calc(100vh - var(--nav-h))`） | 大屏多列 grid 铺满、首张跨 2×2；小屏（<640px）单列 |

路径相对 `app/components/`，自动导入名带目录前缀（如 `<GamehubCompatPanel />`），见 `component-layout`。

## 案例页按屏幕分档

远程图片类的案例按屏宽分两档，档位常量集中在一处（如 `PicsumWall.vue` 的 `TIERS`）：小屏（`< 640px`）单列 + 小尺寸，大屏多列（2/3/4）+ 大尺寸，避免手机下载桌面尺寸的图片。

两种布局模式对应两种几何，**不要混用**：

- **大屏铺满**：grid 行用 `1fr`，图片 `absolute inset-0` + `object-cover` 撑满格子，文档高正好等于视口高、不出滚动条；格子比例由视口决定，图片按比例裁切。
- **小屏滚动**：不再靠 grid 行高撑满，改为给方块写 `aspect-ratio` 按比例定高，页面纵向滚动。**请求尺寸的宽高比必须与显示比例一致**，否则 `object-cover` 会裁掉画面两侧。

比例固定一种（如 `PicsumWall.vue` 的 `RATIO = '4 / 3'`），不做风格切换。切换比例会同时改变「格子形状」与「用户看图的习惯」，收益不抵复杂度。

配套两点：根容器用 `overflow-x-hidden`（不是 `overflow-hidden`）让小屏能纵向滚动；悬浮按钮用 `fixed`（不是 `absolute`），否则会跟着长页面沉到底部。

根容器默认写 `min-h-screen`（满屏铺满，页面更高时自然变长）。若该案例页要在默认视图里避开固定 nav，根容器加 `pt-nav`（`--nav-h`，默认视图 56px、全屏视图 0；另有 `pt-nav-2` / `-pt-nav-2` 增减），内容区用 `min-h-[calc(100vh_-_var(--nav-h))]`（或组件内等价类，如 `PicsumWall` 的 `.wall-fill`）而不是 `h-full`（父级只有 `min-height` 时百分比不解析）。见 `fullscreen-view` 的「页面级导航占位」。

`ReviewsPanel` 的标题曾带 `margin-bottom:52px`，去掉标题后靠 `justify-content:center` 自然居中；不要改成 `padding` 补偿。

**适用边界**：本规范只管 `gamehub/` 与 `demos/` 下的案例主体。`common/` 下的展示型组件（如 `Bubble`）是局部可复用件，不占满视口，不受本规范约束。

## 整屏滚动舞台（多屏）

多屏案例：`gamehub/ScrollStage.vue`（品牌展示，每屏一句座右铭）与 `demos/CssPatterns.vue`（技术展示，每屏一种纯 CSS 背景 + 核心代码块）。两者共用 `useSnapScroll` 与同一套 DOM/style 分块约定，一页若干屏，一次手势翻一屏。新增多屏 demo 直接复制这套骨架即可。

| 项 | 做法 |
|---|---|
| 根容器 | `.stage` `min-height:100vh`，**不加 `pt-nav`**（首屏就要满屏，占位会让第一屏不满） |
| 单屏 | `.screen` `min-height:100vh` + `position:relative; overflow:hidden; isolation:isolate` + flex 居中，底色 `var(--base)`，内含 `.glow` 光晕 + 一句 `.motto` |
| 文案 | 每屏一句座右铭 / 谚语 / 小清新短句，写在 `.motto`（`z-index:2`、`clamp(18px,2.8vw,32px)`、字重 300、字距 .12em、柔光阴影）；这是案例主体，不是「标题/说明」，不属于「不放标题」的禁令 |
| 滚动引擎 | 抽到 `app/composables/useSnapScroll.ts`，组件只 `const stage = ref(null); useSnapScroll(stage)`；composable 内 `new Lenis({ autoRaf: true, lerp: 0.1, smoothKeyboard: true })` |
| 吸附 | `new Snap(lenis, { type: 'lock', distanceThreshold: '100%', debounce: 0, duration: 0.9, easing: t => 1 - (1-t)**3 })` + `snap.addElements(nodes, { align: 'start' })` |
| 节点获取 | 组件用 Vue 3.5 的 `useTemplateRef('stage')` 取根元素（不用 `ref(null)`），传入 composable；composable 里 onMounted 用 `toValue(root)` + `querySelectorAll('.screen')`，不再用 `:ref` 回调 + 数组收集；组件 DOM 手写 6 段，不 `v-for` |
| 手势阈值 | `options.virtualScroll` 钩子里累计 `deltaY`，未满阈值时 `data.event.preventDefault()` 并 `return false` |
| 区分屏幕 | 每屏一组 CSS 变量 `--base`（底色）+ `--glow-a`/`--glow-b`（双色光晕），写在 `.theme-1`~`.theme-6` 类里；配色配置不进 script，也不做数据驱动 |
| 彩色光晕 | 每屏一个 `.glow` 绝对定位层，手法同 `CompatPanel` 的 `.vc-bg`：`background` 双色 `radial-gradient(closest-side at ...)` + `filter: blur(70px) saturate(1.45)` + `mask-image: radial-gradient(closest-side, #000 25%, transparent)` + `opacity:.55` + `@keyframes` 缓慢平移呼吸；`.screen` 用 `isolation:isolate`，`.glow` z-index 0、`.motto` z-index 2。用模糊柔光而非硬径向渐变（不会刺眼），已移除早前的 `.lines` 网格与 `::after` 暗角 |
| CSS 分块 | 两个 `<style scoped>`：第一个放滚动机制（stage/screen/glow 光晕/关键帧/降级），第二个放内容与配色（`.theme-N` + `.motto`）；两个都要带 `scoped`，只按「是否与滚动机制相关」分，不按选择器类型拆 |

要点：

- **关注点分离**：滚动逻辑住 composable，配色与文案住第二个 style 块，组件只留手写 DOM + 样式。新增/改一屏 = 改一段 DOM + 一个 `.theme-N` 类，不用碰 script，也不用碰第一个 style 块。
- **每屏主体可替换**：座右铭只是 ScrollStage 的内容选择，不是硬约定。`CssPatterns` 把主体换成 `<CommonCodeBlock />` 代码块 + `.pattern` 平铺背景，同样 flex 居中、同样双 style 块（第一个放 `.stage/.screen/.cover-title/.pattern` 机制，第二个放 `.pattern-N` 图案）。
- **封面屏**：`CssPatterns` 首屏不放代码，用 `.pattern-grid` 铺底 + `.cover-title` 渐变大标题（`background-clip: text` + hero 同款渐变 + `drop-shadow`），专为 `?full=1` 截封面；第二屏同为格子背景但放代码。改封面标题只动模板这一屏，不影响其它屏。
- **代码高亮用 Shiki 组件，不手写**：代码内容作为字符串常量写在 script（如 `gridCode`），传给 `<CommonCodeBlock :code lang theme />`（`app/components/common/CodeBlock/index.vue`，自动导入名 `CommonCodeBlock`）。组件用 `codeToHtml` 顶层 await 在构建期预渲染（本站纯 SSG，见 `render-mode`），卡片外观（磨砂玻璃 + 透明 pre 底 + token 色）统一在组件里；不要在页面里手写 `<pre><code>` 或自己配 token 颜色。详见 `component-layout` / `icons` 的分层约定。
  - **代码必须用 `.类名 { ... }` 完整规则包裹，别只贴裸属性**：Shiki 的 CSS grammar 只在「选择器 + 声明块」结构下才区分 token——裸属性列表（`background-image: ...`）几乎全是同一个前景色 `#E1E4E8`，只有十六进制色值被识别成紫色，看着像没高亮；包成 `.grid { ... }` 后选择器（紫 `#B392F0`）、属性名（蓝 `#79B8FF`）、数值/单位（红 `#F97583`）、文本（灰）分成 4 色，层次立现。这条对所有语言同理——给高亮组件喂的是「完整可编译片段」而非零散片段。
- **吸附必须走 duration + easing，不要只靠 lerp**。lerp 收敛慢（`EPSILON=.05`，900px 要 ~1.65s），锁未释放时下一次输入被吞，表现为「第二格滚不动」。duration 分支会精确停在目标并按时释放锁。
- `virtualScroll` 钩子跑在 `virtual-scroll` 事件**之前**，返回 `false` + `preventDefault()` 才能吞掉小幅滚轮；钩子里只处理 `event.type === 'wheel'`，键盘交给 Lenis 自己。
- 销毁顺序：`detach()` → `snap.destroy()` → `lenis.destroy()`，否则 `lenis*` class 会留在 `<html>` 上。
- 合成键盘测试要 `dispatchEvent` 到 `document.body`（真实浏览器路径），发到 `window` 时 `composedPath()` 不含 `documentElement`，Lenis 会直接忽略。
- DOM 改手写后，根节点用 `useTemplateRef('stage')`（Vue 3.5 新 hook，替代 `ref(null)`），composable 里 `toValue(root)` 读值；`useSnapScroll` 在 `onMounted` 里取节点，此时 DOM 已就绪，别改成 setup 顶层直接取。
- `useTemplateRef` 返回只读 shallowRef，传给 `MaybeRefOrGetter` 参数正合适；composable 侧无需改动，仍用 `toValue` 解包。

## 加新案例时

- 页面文件 `app/pages/...` 放组件 + `useHead`，需要外壳外链时再加 `definePageMeta({ shellLinks })`（见 `fullscreen-view`），组件内部自己负责满屏居中。
- 复刻时如果原站靠标题/导航栏把主体推到下方，**去掉那些元素后要重新居中**（`HeroPanel` 就是把原站 `padding-top:196px` 改成 flex 居中）。
- 外壳（图标化的全屏入口 / 退出全屏 + 返回主页）由 `app/components/app/CaseShell.vue` 绝对定位，属于展示层，不算案例内容：进入案例页时隐藏、鼠标移动显现、静止 1.5s 淡出，也不会进入全屏截图；按钮组位置在两种视图下固定，不随全屏切换移动（详见 `fullscreen-view`）。

## 验收

```bash
curl -s "http://localhost:3000/gamehub/reviews?full=1" | grep -c "来自玩家"   # 0，无标题
```

再用 1440×900 视口截图 `/<案例>?full=1`：主体应落在视口中心，上下留白大致对称，画面里没有标题、说明、导航、按钮。
