---
name: fullscreen-view
description: sketch 项目的双视图约定：同一个案例默认带导航展示，加 /full 前缀则纯全屏展示（用于投屏与封面截图），只维护一份页面代码。
---

# 双视图：带导航 / 全屏

一个案例只有**一份**页面代码，两种呈现靠 URL 前缀切换：

| URL | 布局 | 用途 |
|---|---|---|
| `/demos/code-rain`、`/gamehub/compat` | `app/layouts/default.vue` | 正常浏览：nav + 返回按钮 + 全屏入口 |
| `/full/demos/code-rain`、`/full/gamehub/compat` | `app/layouts/full.vue` | 投屏展示、封面截图：只有案例本身 |

## 实现（4 处配合）

1. `app/app.vue`：按 `route.path.startsWith('/full/')` 选 `<NuxtLayout :name="...">`，URL 是唯一真相来源。
2. `app/layouts/default.vue`：全站 nav（半透明毛玻璃 `bg-[#0b0c0e]/55 + backdrop-blur-xl + backdrop-saturate-150`，**小屏折叠成 `Menu`/`X` 按钮 + 下拉面板，桌面 `hidden md:flex` 横向展开**）。下拉面板**不要自己再铺一层不透明底色**：它就在 `<header>` 内部，header 高度随面板增长，天然继承同一层毛玻璃；只需 `border-t` 与 inset 高光分隔。面板用 `grid-rows-[0fr] → [1fr]` + `overflow-hidden` 做真实高度过渡，图标用 `<Transition>` 交叉旋转淡入淡出（详见 `icons`）。**案例页外壳**按路径段推导成布尔 `isCase`：`/demos/*` 或 `/<站点>/<案例>`。案例外壳**只剩一个全屏入口**：图标按钮 `Fullscreen`（`stroke-width:2.4`, `h-9 w-9 rounded-[10px]` 圆角矩形），不要返回链接；`title` / `aria-label` 提供文字说明。外壳有 idle 自动显隐：`chromeVisible` 初始 `false`，`pointermove`/`pointerdown`/`keydown` 触发显现，静止 3s 后 `opacity-0 + pointer-events-none` 淡出；切路由时重置隐藏并短暂（600ms）抑制指针事件，避免刚进案例页就闪出按钮。**nav 的 56px 占位也在这一层解决**：`<div :class="isCase ? '' : 'pt-14'"><slot /></div>`，普通页面（首页、站点页、文档页）统一从 nav 下方开始；案例页是有意让 `h-screen` 舞台铺满视口、nav 悬浮其上。页面自己不要再写 `pt-14` 之类的补偿。
3. `app/layouts/full.vue`：只有 `<slot />`，没有任何外壳元素。
4. `nuxt.config.ts` 的 `pages:extend` hook：给每个案例页 push 一条 `/full<原 path>` 的**路由记录**，`...p` 复用同一个 `file`，只改 `path` / `name` / `meta.layout`。

```ts
"pages:extend"(pages) {
  const cases = pages.filter((p) => {
    const seg = (p.path || "").split("/").filter(Boolean);
    return seg.length >= 2 && seg[0] !== "skills" && seg[0] !== "full";
  });
  for (const p of cases) {
    pages.push({ ...p, path: `/full${p.path}`, name: p.name ? `full-${p.name}` : undefined,
      meta: { ...p.meta, layout: "full" } });
  }
}
```

过滤规则：至少两级路径、排除 `/skills/**` 文档和 `/full/**` 自身。因此首页、站点列表页、文档页没有全屏版；以后新增案例页会**自动**获得 `/full` 版，不用改配置。

## 加新案例的约定

- 页面文件里**只写案例本身**（如 `app/pages/demos/xxx.vue` 里只放组件），不要自己写 nav / 返回按钮 / 全屏按钮，外壳统一在 layout。
- 全屏版不做任何「退出全屏」按钮：截图要绝对干净，返回用浏览器后退；默认版也不放返回链接（导航已有「首页」）。
- 外壳是展示层，允许随鼠标 idle 淡出；`/full` 视图完全没有外壳元素，所以不影响封面截图。
- nav 是 `fixed` 不占文档流，所以两种视图的案例舞台几何尺寸一致，全屏版封面能直接代表实际效果。

## 封面链路

`skills/cover-capture/capture.mjs` 截的是 `/full/demos/<slug>`（自有案例）或 `/full/<站点>/<案例>`（复刻案例），详见 `cover-capture` skill 第 2 节。首页现在每个案例一张实拍封面，所以两种案例的全屏版都要能截。案例舞台本身的「无标题 + 居中」约定见 `case-stage` skill。

## 踩坑

| 现象 | 原因 | 正确做法 |
|---|---|---|
| 想用 `definePageMeta({ layout })` 按路由切 | 宏是编译期静态的，一份页面文件无法对不同路由给不同值 | 在 `app.vue` 里按 `route.path` 选 `<NuxtLayout :name>` |
| 复制一份页面文件做全屏版 | 两份代码必然不同步 | `pages:extend` 复制路由记录、复用 `file` |
| `pages:extend` 里遍历时直接 push | 会把新生成的 `/full/**` 再复制成 `/full/full/**` | 先 `filter` 出原始列表再 push |
| 封面里出现 nav | 截的是默认路由 | 用 `/full` 前缀，或脚本默认路径 |
| `/gamehub` 的「返回首页」被 nav 盖住 | nav `fixed` 不占位，页面只写了 `pt-10`（40px < 56px） | 占位由 layout 统一 `pt-14`，不在各页面补 padding；文档页原有的 `pt-14` 已移除 |
| 小屏下拉面板看起来不是毛玻璃 | 面板自己写了 `bg-[#0b0c0e]/95` 盖住 header 的玻璃 | 面板放在 `<header>` 内且不设底色，继承同一层 `bg-.../55 + backdrop-blur-xl` |
| 折叠「没有过渡动画」 | 只有 `v-if` 切换；或用 `max-h` 猜值，动画开头就跳到满高 | `grid-rows-[0fr] → [1fr]` + 内层 `overflow-hidden` + `transition-all`；图标用 `<Transition>`（不用 `mode="out-in"`） |

## 验收

```bash
curl -s http://localhost:3000/demos/code-rain     | grep -c "Sketch logo"   # 1
curl -s http://localhost:3000/full/demos/code-rain | grep -c "Sketch logo"  # 0
curl -s http://localhost:3000/demos/code-rain     | grep -c "全屏展示"       # 2（title + aria-label）
```

两边都应返回 `200`，且全屏 HTML 里不含 nav / 返回按钮。
