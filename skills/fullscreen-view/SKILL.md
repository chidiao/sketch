---
name: fullscreen-view
description: sketch 项目的全屏视图约定：案例页同一个 URL 加 ?full=1 即隐藏导航栏进入全屏（用于投屏与封面截图），只维护一份页面代码、一个 layout、一个外壳组件。
---

# 全屏视图：`?full=1` 切换

一个案例只有**一份**页面代码，两种呈现靠 URL 上的 query 切换：

| URL | 呈现 | 用途 |
|---|---|---|
| `/demos/code-rain`、`/gamehub/compat` | 带导航 | 正常浏览：nav + 全屏入口 |
| `/demos/code-rain?full=1`、`/gamehub/compat?full=1` | 无导航（纯舞台） | 投屏展示、封面截图 |

## 实现（3 处配合）

1. `app/layouts/default.vue`：**唯一的 layout**，只做编排——渲染 `<AppSiteNav />`、`<AppCaseShell :show-shell="showShell" :full="isFull" />`、`<slot />`。`isFull = route.query.full === '1'`（全屏是**站点级**的展示模式，任何页面加这个 query 都生效）；`showShell` = 案例页（路径段推导 `/demos/*` 或 `/<站点>/<案例>`）**或**页面声明了 `shellLinks`，决定外壳与「进入全屏」入口是否显示。变量表达「是否展示外壳」，不再用「是否案例页」命名。
   - nav **始终渲染**（不写 `v-if`），隐藏交给 CSS → 两种模式的 DOM 结构一致，hydration 不会 mismatch。
   - `useHead({ htmlAttrs })` 把 `class="is-full"` 写到 `<html>` 上。**本站是纯 SSG、构建期没有 query**（见 `render-mode`），所以预渲染 HTML 里这段恒为空、`is-full` 实际靠第 3 步内联脚本补；这段只在「将来切混合模式、路由走 SSR 时」才会服务端写对，当前是幂等兜底。
2. `app/assets/css/base.css`：全屏的实际开关。

   ```css
   @property --nav-h { syntax: '<length>'; inherits: true; initial-value: 56px; }

   :root {
     --nav-h: 56px;
     transition: --nav-h 420ms cubic-bezier(0.4, 0, 0.2, 1);
   }
   html.is-full { --nav-h: 0px; }

   .site-nav {
     transition:
       opacity 420ms cubic-bezier(0.4, 0, 0.2, 1),
       transform 420ms cubic-bezier(0.4, 0, 0.2, 1),
       visibility 420ms;
   }
   html.is-full .site-nav {
     opacity: 0;
     transform: translate3d(0, -100%, 0);
     visibility: hidden;
     pointer-events: none;
   }
   ```

   `--nav-h` 从 layout 的根 div 搬到了 `:root`（现在只有一个 layout，nav 恒在），全屏时由 `html.is-full` 归零。`.site-nav` 是 `SiteNav.vue` 的 `<header>` 上的定位类。**不用 `display: none`**：`display` 不可过渡，切换会硬跳；改成 opacity + transform（+ visibility 收尾）才能做出渐隐/划出。
3. `app/app.vue`：head 里一段内联脚本，首绘前补标记。

   ```js
   if (/[?&]full=1(?:&|$)/.test(location.search)) document.documentElement.classList.add('is-full')
   ```

   本站纯 SSG（`nuxt generate`）：预渲染 HTML 是构建期产物，不带 query → 服务端不会写 `is-full`；这段脚本在 `<head>` 里同步执行，早于首绘，导航栏不会闪一下。**这是本站的实际生效路径**。将来若切混合模式（`nuxt build`，见 `render-mode`），SSR 路由的服务端会写好 `is-full`，这段脚本重复加类、幂等无害。

### 为什么是 query，而不是 `/full` 前缀

- 早期用 `nuxt.config.ts` 的 `pages:extend` 复制一条 `/full<原 path>` 路由记录，再配一个独立 layout。两套 layout + 两个外壳组件表达同一个开关，派生路由还得维护「≥2 级路径、排除 skills/full/components」的过滤规则。
- 改成 `?full=1` 后：一条路由、一个 layout、一个外壳组件，`pages:extend` hook 直接删除，新增案例页不用管任何配置。
- 纯页内状态（`useState`）也评估过，但那样刷新丢失、不可分享/投屏、首屏必闪，封面脚本只能改成「开页面再点按钮」，有竞态。
- **代价**：静态预渲染不落盘带 query 的路由（Nitro 的 `canWriteToDisk` 对含 `?` 的 route 直接返回 false），静态部署下 `?full=1` 拿到的 HTML 不含全屏标记 → 靠上面第 3 步的内联脚本补，首绘前生效，不会闪。

### 页面级导航占位

**占位和页面高度都由页面自己定义**，layout 不再插手。UnoCSS shortcuts（`uno.config.ts`）：

| 工具类 | 展开 | 含义 |
|---|---|---|
| `pt-nav` | `padding-top: var(--nav-h)` | 给导航让位，可与 `min-h-screen` 等高度类叠用 |
| `pt-nav-2` | `padding-top: calc(var(--nav-h) + var(--spacing) * 2)` | 占位再往外让 N 个间距单位（同 `pt-2` 的单位） |
| `-pt-nav-2` | `padding-top: calc(var(--nav-h) - var(--spacing) * 2)` | 占位往里收 N 个间距单位 |

- 后两条是 `uno.config.ts` 里的**动态 shortcut**（正则 + 处理函数），返回 CSS 对象而不是工具类字符串；`shortcuts` 因此写成数组形式（`[['pt-nav', '…'], [/^pt-nav-(\d+)$/, …], …]`）。
- `--nav-h` 是全局 CSS 变量：`base.css` 里 `:root { --nav-h: 56px }`（有导航），`html.is-full` 覆盖成 `0px`（全屏不占位）。
- `--nav-h` 用 `@property` 注册成 `<length>` 才能过渡：自定义属性默认不可插值，不注册的话 `padding-top: var(--nav-h)` 会在切换瞬间硬跳。注册后 `:root` 上的 `transition: --nav-h 420ms` 让占位平滑收回、页面内容跟着上移。
- 因此**同一个页面类名在两种视图下自动正确**，页面代码不需要判断自己在哪个视图：默认视图 `min-h-screen pt-nav` = 上留 56px、内容 ≥ `100vh - 56px`；全屏视图同串类名 = 上留 0、内容 ≥ `100vh`。
- 页面**不写 `pt-nav` 就是不占位**（案例页铺满视口、nav 悬浮其上）；写 `pt-nav` 才让位。
- 页面根容器统一 `min-h-screen`（不用 `h-screen`）：将来出现更高的 demo 时页面自然变长而不是被截断。
- **占位写在页面根容器上，nav 区域与页面背景才连贯**：padding 区属于页面根的盒子、背景照常画满，nav 的毛玻璃压在页面自己的背景上，中间不会出现 body 背景与页面背景的断层。
- 内容区高度用 `min-h-[calc(100vh_-_var(--nav-h))]` 或组件内的等价类（如 `PicsumWall` 的 `.wall-fill`），**不用 `h-full`**：父级只有 `min-height` 时百分比高度不解析，`h-full` 会塌成 auto。`min-h-nav` 这个 shortcut 已移除，别再写。
- grid 的 `fr` 行要让图片脱离文档流（图片 `absolute inset-0`），否则行的最大内容高度由图片的固有比例撑开，容器会长过视口、冒出滚动条。

## 过渡效果

全屏切换是「导航栏 + 顶部占位 + 按钮组」三件事一起动，时长统一 420ms `cubic-bezier(0.4, 0, 0.2, 1)`。

| 对象 | 手法 | 时长 |
|---|---|---|
| 导航栏 | `opacity → 0` + `translate3d(0, -100%, 0)`（渐隐 + 上滑划出），收尾 `visibility: hidden` + `pointer-events: none` | 420ms |
| 顶部占位 | `--nav-h` 经 `@property` 注册成 `<length>`，`:root` 上 `transition: --nav-h`，页面 `padding-top` / `min-height` 跟着插值 | 420ms |
| 按钮组 | `TransitionGroup`：旧按钮 `leave` 淡出左移、新按钮 `enter` 淡入右移 | 300ms |

要点：

- **不能用 `display: none` 隐藏 nav**：`display` 不可过渡，一开一关就是硬跳。改成 opacity/transform 后 nav 仍留在 DOM 里，两种模式结构一致，也不会触发 hydration mismatch。
- `visibility` 要写进 `transition` 列表：它本身是离散属性，写上之后 `visible → hidden` 在过渡结束时才切换，`hidden → visible` 则立刻可见并由 opacity 淡入。
- **`--nav-h` 必须 `@property` 注册**：未注册的自定义属性不可插值，`padding-top` 会瞬间跳变，注册后才能和 nav 同步收回。
- **按钮组位置固定**：两种视图都用 `top-[72px]`，切换时按钮组不移动（早期按模式切 `top-[72px]` / `top-6`，切换瞬间会跳一下，很突兀）。全屏时上方 72px 是空的，按钮位置不变反而更稳。
- **新旧按钮交替**：「返回主页」两种视图都显示（`key="home"` 不带 `v-if="full"`）；只有「全屏展示 ↔ 退出全屏」按 `full` 互斥、用 `<TransitionGroup>` + 各自的 `key` 交叉淡入淡出。即普通视图 = 全屏展示 + 返回主页，全屏视图 = 退出全屏 + 返回主页；`leave-active-class` 加 `absolute left-0 top-0`，让离场的按钮脱离文档流，避免容器宽度抖动。
- **过渡属性写在按钮自己身上，不能写在 Vue 的过渡类里**：按钮自带的 `transition-colors` 在 UnoCSS 产物里排在 `transition-all` **后面**（同优先级，后者胜），会把 `transition-property` 整个覆盖成「只过渡颜色」→ 透明度/位移直接跳变。正确做法：按钮用 `transition-all duration-300 ease-out`（过渡属性常驻，hover 变色也顺滑），`TransitionGroup` 的类只留状态（`opacity` / `translate` / `scale`），不再写 `transition-*`。
- presetWind4 用的是独立的 `translate` / `scale` 属性（不是 `transform`）：采样要看 `getComputedStyle(el).translate` / `.scale`，看 `transform` 永远是 `none`。
- **模式切换时外壳保持可见**：`useIdleChrome` 的 `reset()` 会隐藏外壳，那样就看不到交替动画了。`CaseShell` 监听 `route.fullPath`，判断只有 `full` 参数变化（同一路径）时调 `reveal()`（忽略抑制窗口、直接点亮并重置 idle 计时），换页面才 `reset()`。
- 封面截图仍不受影响：无头浏览器没有指针事件 → 外壳初始隐藏 → 截图里既没有 nav（被 `is-full` 渐隐）也没有按钮组。

## 外壳：一个组件两种形态

`app/components/app/CaseShell.vue`（`<AppCaseShell />`）按 `full` prop 分支：

| 视图 | 按钮 | 图标 | 行为 |
|---|---|---|---|
| 普通（展示外壳的页面） | 全屏展示 | `Fullscreen` | 跳同一路径 + `?full=1` |
| 全屏 | 退出全屏 | `Minimize2` | 跳同一路径（去掉 query） |
| 两种视图都有 | 返回主页 | `Home` | 跳 `/` |

- 外壳在「案例页 / 声明了 shellLinks 的页面」或「全屏模式」下渲染；「返回主页」两种视图都显示（key 常驻，不参与交替），「全屏展示 ↔ 退出全屏」按 `full` 互斥交替。
- 位置：**两种视图都固定 `top-[72px]`**，切换时不移动（见「过渡效果」）。
- 按钮样式统一 `h-9 w-9 rounded-[10px]` 圆角矩形 + 毛玻璃底，图标 `size 15 / stroke-width 2.4`（见 `icons`）。
- **返回主页两种视图都给**：用户要求普通视图也能一键回主页，不必先退出全屏再点导航；`Home` 按钮不写 `v-if="full"`。
- idle 自动显隐（逻辑在 `app/composables/useIdleChrome.ts`）：初始隐藏，`pointermove`/`pointerdown`/`keydown` 唤出，静止 **1.5s** 淡出（`CaseShell` 传 `useIdleChrome(1500, ...)`）；换页面时重置隐藏并短暂抑制指针事件，只切全屏模式时保持可见（见「过渡效果」）。
- **封面截图不受影响**：截图是无头浏览器，没有任何指针事件，按钮组始终隐藏；全屏视图依旧只有案例主体入镜（见 `cover-capture` 的验收）。

## 加新案例的约定

- 页面文件里**只写案例本身**（如 `app/pages/demos/xxx.vue` 里只放组件 + `useHead`），外壳按钮由 `definePageMeta({ shellLinks })` 声明后交给外壳渲染，不要自己写 nav / 返回按钮 / 全屏按钮 / 外链按钮，外壳统一在 layout。
- 退出全屏 / 返回主页由外壳提供，页面自己不要写。
- 外壳是展示层，允许随鼠标 idle 淡出。
- nav 是 `fixed` 不占文档流，所以两种视图的案例舞台几何尺寸一致，全屏版封面能直接代表实际效果。

### 页面级追加外链按钮

页面可在 `definePageMeta` 里声明 `shellLinks`，往按钮组尾部追加外链按钮；外壳统一渲染，图标固定为 `Link`，页面不写 DOM。

```js
// app/pages/gamehub/scroll.vue
definePageMeta({
  shellLinks: [
    { href: 'https://lenis.dev/', label: 'Lenis 官网' }
  ]
})
```

- `CaseShell.vue` 读 `route.meta.shellLinks`，`v-for` 渲染 `<a target="_blank" rel="noopener noreferrer">`，`:key` 用 `shell-link-${href}`，样式与内置按钮完全一致，`title` / `aria-label` 取 `label`。
- 外壳渲染条件就是 `showShell || full`；`useIdleChrome` 的 enabled 同样用 `showShell || full`。`showShell` 在 layout 里算好（案例页或 `shellLinks` 非空），外壳内不重复推导。
- **「全屏展示」入口跟着 `showShell` 走**：按钮条件写 `!full && showShell`。全屏是站点级模式，凡展示外壳的页面都给入口；不要再按「是否案例页」区分。
- 外链按钮在两种视图下都显示（含「返回主页」后：普通视图 3 个、全屏视图 3 个），同样受 idle 显隐与按钮交替动画约束；离场时 `leave-active-class` 的 `absolute` 让它脱离文档流，不挤动容器。
- 只支持外链这一种形态；内链按钮或需要不同图标时再扩 `shellLinks` 的字段与渲染分支。

## 导航锚点平滑滚动

导航的「案例 / 随笔 / 组件」三项不是独立页面，而是首页三组卡片的锚点：`to: '/#cases'` / `'/#demos'` / `'/#components'`。

- `app/router.options.ts` 的 `scrollBehavior(to, from, savedPosition)`：有 `to.hash` 时返回 `{ el: to.hash, behavior: 'smooth', top: 72 }`（72px 避开 `fixed h-14` nav），无 hash 时优先 `savedPosition`、否则 `{ top: 0 }`。同页 hash 变化与跨页跳回首页都走这一条，CDP 采样 `scrollY` 能看到渐进序列（如 `0 → 92 → 787 → 1002 → …`），不是瞬间跳。
- 首页 section 带 `id` + `scroll-mt-[72px]`；`<main>` 底部留 `pb-[45vh]`，否则最后一组滚到底仍停在视口中间（见 `home-card`）。
- `isActive` 分三种判定：锚点项按当前命中的分区高亮（见下节），`/` 在首页顶部高亮，其余按 `item.match || item.to` 前缀匹配；`Skills` 用 `match: '/skills'` 指向 `/skills/skill` 总览。
- 桌面与折叠面板共用同一份 nav 数据；小屏点击后 `menuOpen = false`，不影响滚动。

### 锚点高亮：滚动跟随 + 点击锁定

「案例 / 随笔 / 组件」是首页三个分区的锚点，高亮跟着滚动位置走（scroll spy），不靠 URL 路由匹配。实现在 `app/components/app/SiteNav.vue`：

- `activeSection` 存当前分区 id，`SECTION_IDS = ['cases', 'demos', 'components']` 与首页 section 的 `id` 对应。
- 滚动时用 `requestAnimationFrame` 节流算一次：分区元素 `getBoundingClientRect().top <= 120` 视为进入视口，取最后一个命中的分区；一个都没命中说明还在 hero 区。
- `isActive`：锚点项在 `route.path === '/' && activeSection === id` 时高亮；「首页」项在 `route.path === '/' && !activeSection` 时高亮。两者互斥，滚进分区后「首页」自动熄灭。
- 点击锚点是平滑滚动，途中会经过中间分区导致高亮乱跳。所以 `route.hash` 变化时调 `lockSection(id)`：立刻点亮目标并锁定 1200ms，锁定期内的滚动事件不改写 `activeSection`。
- 离开首页（`route.path !== '/'`）时 `activeSection` 清空，锚点项不亮。

## 封面链路

`skills/cover-capture/capture.mjs` 截的是 `/demos/<slug>?full=1`（自有案例）或 `/<站点>/<案例>?full=1`（复刻案例），详见 `cover-capture` skill 第 2 节。首页现在每个案例一张实拍封面，所以两种案例的全屏版都要能截。案例舞台本身的「无标题 + 居中」约定见 `case-stage` skill。

## 踩坑

| 现象 | 原因 | 正确做法 |
|---|---|---|
| 想用 `definePageMeta({ layout })` 按路由切 | 宏是编译期静态的，一份页面文件无法对不同路由给不同值 | 全屏改成 URL query + CSS 开关，不需要第二个 layout |
| 复制一份页面文件做全屏版 | 两份代码必然不同步 | 一个 URL + `?full=1` 切换，页面代码只有一份 |
| 静态部署下全屏页首屏闪一下导航 | 预渲染的 HTML 是构建期产物，不带 query | `app.vue` 里放首绘前的内联脚本补 `is-full` 类 |
| 全屏按钮点了没反应 | 还在监听 `route.path`，query 变化不触发 | 监听 `route.fullPath` |
| 用 `v-if` 按模式隐藏 nav | 静态部署时服务端渲染了 nav、客户端要删 → hydration mismatch | nav 始终渲染，用 CSS 隐藏（`opacity`/`transform`，不要 `display: none`） |
| 全屏切换很生硬（nav 一闪就没） | 用了 `display: none`，`display` 不可过渡 | 换 `opacity` + `transform` 渐隐/上滑，`visibility` 写进 `transition` 收尾 |
| 页面内容在切换瞬间跳一下 | `--nav-h` 是未注册的自定义属性，不可插值 | 用 `@property` 注册成 `<length>`，`:root` 上加 `transition: --nav-h` |
| 按钮组切换时从底部窜到顶部 | 位置跟着模式切了 `top-[72px]` / `top-6` | 位置固定，两种视图都用 `top-[72px]` |
| 看不到新旧按钮交替的动画 | `useIdleChrome` 的 `reset()` 把外壳隐藏了 | 只切 `full` 参数时调 `reveal()` 保持可见，换页面才 `reset()` |
| 按钮交替时容器宽度抖动 | 离场按钮还在 flex 流里占位 | `leave-active-class` 加 `absolute left-0 top-0` 让它脱离文档流 |
| 按钮交替没有动画（透明度直接跳） | 按钮自带的 `transition-colors` 排在 `transition-all` 之后，覆盖了 `transition-property` | 按钮改用 `transition-all duration-300`，过渡类里只写状态 |
| 页面声明 `shellLinks` 后按钮组不出现 | `showShell` 没把 `shellLinks` 算进去 | 在 layout 的 `showShell` 里加 `route.meta.shellLinks.length > 0` |
| 改名后按钮组行为不一致 | 只改了 prop 名，外壳内 `v-if` / idle enabled / 入口条件仍用旧名或自行推导 | 三处统一用 `showShell`，外壳内不重复算 |
| 全屏切换时外链按钮跟着离场按钮挤位 | 外链按钮被写成 `v-if="!full"` 或 key 与内置按钮重复 | 外链按钮不按 full 分支，key 用 `shell-link-${href}` |
| 封面里出现 nav | 截的是没带 query 的 URL | 用 `?full=1`，或让脚本默认带上 |
| `/gamehub` 的「返回首页」被 nav 盖住 | nav `fixed` 不占位，页面自己写的 padding 不够 | 页面根容器加 `pt-nav`（= `--nav-h`），不用手写像素 |
| 小屏下拉面板看起来不是毛玻璃 | 面板自己写了 `bg-[#0b0c0e]/95` 盖住 header 的玻璃 | 面板放在 `<header>` 内且不设底色，继承同一层 `bg-.../55 + backdrop-blur-xl` |
| 折叠「没有过渡动画」 | 只有 `v-if` 切换；或用 `max-h` 猜值，动画开头就跳到满高 | `grid-rows-[0fr] → [1fr]` + 内层 `overflow-hidden` + `transition-all`；图标用 `<Transition>`（不用 `mode="out-in"`） |
| 点导航锚点是瞬间跳 / 跨页不滚 | 只靠 CSS `scroll-behavior` 或浏览器原生 hash，跨页首次加载不可靠 | 用 `router.options.ts` 的 `scrollBehavior` 显式 `behavior: 'smooth'` + `top: 72` |
| 最后一组锚点滚不到顶部 | 文档高度不够，滚到底标题还在视口中间 | `<main>` 留 `pb-[45vh]` 滚动余量（改卡片数量后要重算） |
| 锚点链接点了不高亮 | `isActive` 对 hash 项直接返回 `false`，锚点被当普通路由匹配 | 按滚动位置做 scroll spy，锚点项跟随 `activeSection` 高亮（见「锚点高亮」） |
| 平滑滚动时高亮沿途乱跳 | 滚动事件在动画途中持续改写 `activeSection` | `route.hash` 变化时 `lockSection()` 锁 1200ms，锁定期内忽略滚动事件 |
| 页面申请占位后预渲染与客户端不一致 | 用运行时状态（`useState` 等）传标记，布局模板先于页面 setup 求值 | 占位改为页面类名 + CSS 变量，无跨组件传值 |
| 占位页多出 56px 滚动条 | 页面根写了 `h-screen`，而内容盒已是 `100vh - 56px` | 页面根写 `min-h-screen` + 内容区 `min-h-[calc(100vh_-_var(--nav-h))]` |
| nav 区与页面背景之间有断层 | 占位做在 layout 容器上，padding 区露出 body 背景 | 占位做在页面根容器上，padding 区由页面背景覆盖 |
| 图墙长过视口、底部多出滚动条 | grid 的 `fr` 行被图片固有比例撑开 | 图片改 `absolute inset-0` 脱离文档流，行高只由内容区的 `min-height` 决定 |
| 全屏视图的按钮组被截进封面 | 按钮组常显 | 走 `useIdleChrome`，无头截图没有指针事件 → 始终隐藏 |

## 验收

```bash
curl -s http://localhost:3000/demos/code-rain           | grep -o '<html[^>]*>'   # <html>
curl -s "http://localhost:3000/demos/code-rain?full=1"   | grep -o '<html[^>]*>'   # <html class="is-full">
curl -s "http://localhost:3000/demos/code-rain?full=1"   | grep -o "退出全屏" | wc -l   # 2（title + aria-label）
```

两边都应返回 `200`。浏览器里再确认：全屏视图下 `header.site-nav` 的 `opacity` 为 `0`、`--nav-h` 为 `0px`，点击「退出全屏」后导航恢复、URL 回到不带 query 的路径。

过渡用 CDP 采样确认（`Runtime.evaluate` 里跑 rAF 循环读 `getComputedStyle`）：

```js
// 采样 1s 内的 nav 透明度 / --nav-h / 按钮集合
const nav = document.querySelector('header.site-nav')
getComputedStyle(nav).opacity              // 1 → 0（渐隐，约 420ms）
getComputedStyle(nav).transform            // matrix(1,0,0,1,0,-57)（上滑划出）
getComputedStyle(document.documentElement).getPropertyValue('--nav-h')  // 56px → 0px 渐进
```

应看到**连续渐变**而不是首帧直接跳到终值；按钮集合在过渡期间同时存在新旧两组（`全屏展示+退出全屏+返回主页`），旧组淡出后只剩新组；两种视图下 `getComputedStyle(shell).top` 都是 `72px`（按钮组不移动）。
