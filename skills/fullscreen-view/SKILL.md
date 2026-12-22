---
name: fullscreen-view
description: sketch 项目的双视图约定：同一个案例默认带导航展示，加 /full 前缀则纯全屏展示（用于投屏与封面截图），只维护一份页面代码。
---

# 双视图：带导航 / 全屏

一个案例只有**一份**页面代码，两种呈现靠 URL 前缀切换：

| URL | 布局 | 用途 |
|---|---|---|
| `/demos/code-rain`、`/gamehub/compat` | `app/layouts/default.vue` | 正常浏览：nav + 全屏入口 |
| `/full/demos/code-rain`、`/full/gamehub/compat` | `app/layouts/full.vue` | 投屏展示、封面截图：只有案例本身 |

## 实现（4 处配合）

1. `app/app.vue`：按 `route.path.startsWith('/full/')` 选 `<NuxtLayout :name="...">`，URL 是唯一真相来源。
2. `app/layouts/default.vue`：**只做编排**——渲染 `<AppSiteNav />`、渲染 `<AppCaseShell :is-case="isCase" />`、`<slot />`，根 div 上挂 `[--nav-h:56px]` 声明「本布局有导航，占 56px」。**layout 不再决定占位与页面高度**，那是页面自己的事（见「页面级导航占位」）。nav 与案例外壳的样式、交互各自住在 `app/components/app/`，layout 不再内联 header 结构：
   - **`app/components/app/SiteNav.vue`**：全站 nav（半透明毛玻璃 `bg-[#0b0c0e]/55 + backdrop-blur-xl + backdrop-saturate-150`，**小屏折叠成 `Menu`/`X` 按钮 + 下拉面板，桌面 `hidden md:flex` 横向展开**）。下拉面板**不要自己再铺一层不透明底色**：它就在 `<header>` 内部，header 高度随面板增长，天然继承同一层毛玻璃；只需 `border-t` 与 inset 高光分隔。面板用 `grid-rows-[0fr] → [1fr]` + `overflow-hidden` 做真实高度过渡，图标用 `<Transition>` 交叉旋转淡入淡出（详见 `icons`）。导航 Skills 项直接指向根入口 `/skills/skill`（配 `match: '/skills'`，保证任意文档页都高亮），`/skills` 也重定向到它。锚点高亮的 scroll spy 也在这个组件里（见「锚点高亮」）。
   - **`app/components/app/CaseShell.vue`**：案例页外壳，**只剩一个全屏入口**：图标按钮 `Fullscreen`（`stroke-width:2.4`, `h-9 w-9 rounded-[10px]` 圆角矩形），不要返回链接；`title` / `aria-label` 提供文字说明。外壳有 idle 自动显隐：`chromeVisible` 初始 `false`，`pointermove`/`pointerdown`/`keydown` 触发显现，静止 3s 后 `opacity-0 + pointer-events-none` 淡出；切路由时重置隐藏并短暂（600ms）抑制指针事件，避免刚进案例页就闪出按钮。`isCase` 由 layout 按路径段推导成布尔（`/demos/*` 或 `/<站点>/<案例>`）后以 prop 传入。
3. `app/layouts/full.vue`：只有 `<slot />`，没有任何外壳元素，也不设 `--nav-h`（继承全局 `0px`），所以全屏视图没有导航、页面不留顶部空档。
4. `nuxt.config.ts` 的 `pages:extend` hook：给每个案例页 push 一条 `/full<原 path>` 的**路由记录**，`...p` 复用同一个 `file`，只改 `path` / `name` / `meta.layout`。

```ts
"pages:extend"(pages) {
  const cases = pages.filter((p) => {
    const seg = (p.path || "").split("/").filter(Boolean);
    return seg.length >= 2 && seg[0] !== "skills" && seg[0] !== "full" && seg[0] !== "components";
  });
  for (const p of cases) {
    pages.push({ ...p, path: `/full${p.path}`, name: p.name ? `full-${p.name}` : undefined,
      meta: { ...p.meta, layout: "full" } });
  }
}
```

过滤规则：至少两级路径、排除 `/skills/**` 文档、`/full/**` 自身和 `/components/**` 组件展示页。因此首页、站点列表页、文档页、组件展示页没有全屏版；以后新增案例页会**自动**获得 `/full` 版，不用改配置。

组件展示页是**内容页**（标题 + 说明 + 预览区 + Props，见 `component-layout`），不是纯舞台：`/full` 版会去掉 nav 却留一堆文档内容，没有投屏/截图价值，所以明确排除。它的封面链路也还没落地（见 `cover-capture`）。

### 页面级导航占位

**占位和页面高度都由页面自己定义**，layout 不再插手。两个 UnoCSS 工具类（`uno.config.ts` 的 shortcuts）：

| 工具类 | 展开 | 含义 |
|---|---|---|
| `pt-nav` | `padding-top: var(--nav-h)` | 给导航让位，可与 `min-h-screen` 等高度类叠用 |
| `min-h-nav` | `min-height: calc(100vh - var(--nav-h))` | 内容区至少占满「视口 − nav」 |

- `--nav-h` 是全局 CSS 变量：`base.css` 里 `:root { --nav-h: 0px }`（默认=没有导航=不占位），`layouts/default.vue` 的根 div 覆盖成 `56px`（**谁有 nav 谁设置**），`layouts/full.vue` 不设 → 继承 0。
- 因此**同一个页面类名在两种视图下自动正确**，页面代码不需要判断自己在哪个视图：默认视图 `min-h-screen pt-nav` = 上留 56px、内容 ≥ `100vh - 56px`；`/full` 视图同串类名 = 上留 0、内容 ≥ `100vh`。
- 页面**不写 `pt-nav` 就是不占位**（案例页铺满视口、nav 悬浮其上）；写 `pt-nav` 才让位。
- 页面根容器统一 `min-h-screen`（不用 `h-screen`）：将来出现更高的 demo 时页面自然变长而不是被截断。
- **占位写在页面根容器上，nav 区域与页面背景才连贯**：padding 区属于页面根的盒子、背景照常画满，nav 的毛玻璃压在页面自己的背景上，中间不会出现 body 背景与页面背景的断层。
- 内容区用 `min-h-nav` 而不是 `h-full`：父级只有 `min-height` 时百分比高度不解析，`h-full` 会塌成 auto。
- grid 的 `fr` 行要让图片脱离文档流（图片 `absolute inset-0`），否则行的最大内容高度由图片的固有比例撑开，容器会长过视口、冒出滚动条。

### 为什么不用运行时状态 / definePageMeta

曾试过用 `useState` 把「要不要占位」从页面传给 layout：布局模板先于页面 setup 求值，SSR 输出「不占位」而客户端算出「占位」，hydration class mismatch 且 Vue 不修正 DOM。`definePageMeta` 同样不合适——它填的是路由 meta，layout 要靠 `route.meta` 反查，而布局容器高度是**渲染期**决定的，改成 meta 仍绕不开「谁决定容器高度」。现在的做法把决定权彻底交给页面类名与 CSS 变量，没有跨组件传值，也就没有时序问题。

## 加新案例的约定

- 页面文件里**只写案例本身**（如 `app/pages/demos/xxx.vue` 里只放组件），不要自己写 nav / 返回按钮 / 全屏按钮，外壳统一在 layout。
- 全屏版不做任何「退出全屏」按钮：截图要绝对干净，返回用浏览器后退；默认版也不放返回链接（导航已有「首页」）。
- 外壳是展示层，允许随鼠标 idle 淡出；`/full` 视图完全没有外壳元素，所以不影响封面截图。
- nav 是 `fixed` 不占文档流，所以两种视图的案例舞台几何尺寸一致，全屏版封面能直接代表实际效果。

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

`skills/cover-capture/capture.mjs` 截的是 `/full/demos/<slug>`（自有案例）或 `/full/<站点>/<案例>`（复刻案例），详见 `cover-capture` skill 第 2 节。首页现在每个案例一张实拍封面，所以两种案例的全屏版都要能截。案例舞台本身的「无标题 + 居中」约定见 `case-stage` skill。

## 踩坑

| 现象 | 原因 | 正确做法 |
|---|---|---|
| 想用 `definePageMeta({ layout })` 按路由切 | 宏是编译期静态的，一份页面文件无法对不同路由给不同值 | 在 `app.vue` 里按 `route.path` 选 `<NuxtLayout :name>` |
| 复制一份页面文件做全屏版 | 两份代码必然不同步 | `pages:extend` 复制路由记录、复用 `file` |
| `pages:extend` 里遍历时直接 push | 会把新生成的 `/full/**` 再复制成 `/full/full/**` | 先 `filter` 出原始列表再 push |
| 封面里出现 nav | 截的是默认路由 | 用 `/full` 前缀，或脚本默认路径 |
| `/gamehub` 的「返回首页」被 nav 盖住 | nav `fixed` 不占位，页面自己写的 padding 不够 | 页面根容器加 `pt-nav`（= `--nav-h`），不用手写像素 |
| 小屏下拉面板看起来不是毛玻璃 | 面板自己写了 `bg-[#0b0c0e]/95` 盖住 header 的玻璃 | 面板放在 `<header>` 内且不设底色，继承同一层 `bg-.../55 + backdrop-blur-xl` |
| 折叠「没有过渡动画」 | 只有 `v-if` 切换；或用 `max-h` 猜值，动画开头就跳到满高 | `grid-rows-[0fr] → [1fr]` + 内层 `overflow-hidden` + `transition-all`；图标用 `<Transition>`（不用 `mode="out-in"`） |
| 组件展示页也冒出 `/full` 版 | 「≥2 级路径」把它算成案例 | 过滤里排除 `seg[0] === "components"`；组件页不带外壳全屏需求 |
| 点导航锚点是瞬间跳 / 跨页不滚 | 只靠 CSS `scroll-behavior` 或浏览器原生 hash，跨页首次加载不可靠 | 用 `router.options.ts` 的 `scrollBehavior` 显式 `behavior: 'smooth'` + `top: 72` |
| 最后一组锚点滚不到顶部 | 文档高度不够，滚到底标题还在视口中间 | `<main>` 留 `pb-[45vh]` 滚动余量（改卡片数量后要重算） |
| 锚点链接点了不高亮 | `isActive` 对 hash 项直接返回 `false`，锚点被当普通路由匹配 | 按滚动位置做 scroll spy，锚点项跟随 `activeSection` 高亮（见「锚点高亮」） |
| 平滑滚动时高亮沿途乱跳 | 滚动事件在动画途中持续改写 `activeSection` | `route.hash` 变化时 `lockSection()` 锁 1200ms，锁定期内忽略滚动事件 |
| 页面申请占位后 SSR 与客户端不一致 | 用运行时状态（`useState` 等）传标记，布局模板先于页面 setup 求值 | 占位改为页面类名 + CSS 变量，无跨组件传值 |
| 占位页多出 56px 滚动条 | 页面根写了 `h-screen`，而内容盒已是 `100vh - 56px` | 页面根写 `min-h-screen` + 内容区 `min-h-nav` |
| nav 区与页面背景之间有断层 | 占位做在 layout 容器上，padding 区露出 body 背景 | 占位做在页面根容器上，padding 区由页面背景覆盖 |
| 图墙长过视口、底部多出滚动条 | grid 的 `fr` 行被图片固有比例撑开 | 图片改 `absolute inset-0` 脱离文档流，行高只由 `min-h-nav` 决定 |

## 验收

```bash
curl -s http://localhost:3000/demos/code-rain     | grep -c "Sketch logo"   # 1
curl -s http://localhost:3000/full/demos/code-rain | grep -c "Sketch logo"  # 0
curl -s http://localhost:3000/demos/code-rain     | grep -c "全屏展示"       # 2（title + aria-label）
```

两边都应返回 `200`，且全屏 HTML 里不含 nav / 返回按钮。
