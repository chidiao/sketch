---
name: case-stage
description: Sketch 案例舞台、拆解文档和多屏 demo 约定。新增或调整案例时使用。
---

# 案例舞台

复刻案例与自有 demo 默认是**纯舞台**：只呈现主题主体，不放说明标题或额外操作；主体在视口中居中。普通视图与 `?full=1` 的构图应一致，全屏用于投屏和封面截图。

## 案例与拆解文档

文档模式是渐进式可选能力，不要求迁移全部案例。没有文档的案例保留现有路由和文件结构。需要文档时：

- **文档内容由用户主导。** 不因实现任务、源码调整或上下文里出现相关信息而主动新建、补写、改写或整理拆解文档。只有用户明确要求总结、写入或修改某部分内容（含同义表达），或先询问并得到用户确认后，才编辑对应 `index.md`。
- 页面使用 `app/pages/<group>/<slug>/index.vue`，同目录添加 `index.md`。
- 默认页内模式：页面用 `<AppCaseStudy layout="horizontal|vertical">` 包裹现有舞台；wrapper 按当前路由读取 Markdown。视口保持一屏高，舞台与文档各自滚动；外壳按钮控制文档显示。
- 对依赖 `window` 滚动或不适合嵌入滚动容器的案例，可在 `definePageMeta` 中设置 `caseNotesMode: 'new-tab'`。`AppCaseStudy` 此时透传舞台，不创建独立滚动面板；外壳按钮以新标签打开 `/case-notes/<案例路由>`。
- 默认和 `?full=1` 只显示舞台；舞台栏始终可滚动，打开文档后按 prop 显示左右或上下独立滚动布局，窄屏堆叠。
- Markdown 使用带语言标记的 fenced code block；页面示例展示代码时用 `<AppCodeBlock />`，不要手写 Shiki HTML。

## 舞台布局

- 根容器通常使用 `min-height: 100vh`，主体通过 flex/grid 居中；不要用额外顶部 padding 补偿被删掉的原站标题。
- 案例默认不加 `pt-nav`，让主体铺满视口；需要内容避开固定导航的长页面才加 `pt-nav`，内容最小高度相应使用 `calc(100vh - var(--nav-h))`。
- 图片墙等响应式布局按屏宽选择明确档位，请求图片尺寸与显示比例一致。需要纵向滚动时使用 `overflow-x-hidden`，悬浮操作用 `fixed`。
- 页面文件通常只负责主体组件和 `useHead`；导航和案例外壳由 layout 提供。外链按钮通过 `definePageMeta({ shellLinks })` 声明。

## 多屏吸附案例

`gamehub/ScrollStage.vue` 使用共享 `useSnapScroll`：组件手写每屏 `.screen` DOM，根节点用 `useTemplateRef('stage')`，composable 在 `onMounted` 查询 `.screen`。多屏根容器不加 `pt-nav`，每屏至少 `100vh`；Lenis 默认以 window 为滚动载体。

- 每屏差异放在 CSS 主题类；结构和滚动机制留在公共样式中。按机制与主题内容拆成两个 `<style scoped>` 块。
- Lenis snap 使用 `duration` + `easing`，避免只靠 `lerp` 导致吸附锁迟迟不释放；销毁顺序为 `detach()`、`snap.destroy()`、`lenis.destroy()`。
- 需要代码展示时用 `AppCodeBlock`。传入完整、有效的代码片段，让 Shiki 能按语言语法高亮。

## 多案例整屏翻页容器

一个页面要按整屏翻页展示多屏内容时，用 `AppCaseSnapDeck` + `AppCaseSnapDeckScreen`，由案例/页面按需采用，不新建路由分类，也不改造长屏原型（如 `GamehubScrollStage` / `/gamehub/scroll`）。两种典型用法：页面用插槽逐屏插入多个独立案例（`/gamehub/compat`）；单个案例组件内部用容器逐屏展示自己的多屏内容（`/demos/css-background` 的 `DemosCssBackground`，已由 `useSnapScroll` 迁移过来）。

- 目录 `app/components/app/case/snap-deck/`：`index.vue` 提供 `<slot />` 舞台并调用**同目录独立 hook** `useSnapDeck.ts`；`Screen.vue` 提供 `<section class="deck-screen">` 包裹单个案例；`useSnapDeck.ts` 独立于原 `useSnapScroll`，只吸附容器的直接子级 `.deck-screen`（`:scope > .deck-screen`），不足两屏不启用引擎，卸载顺序仍为 `observer.disconnect()` → `detach()` → `snap.destroy()` → `lenis.destroy()`，并返回 `activeIndex` 写到容器 `data-active`。
- 滚动载体双模式：默认以 `window` 滚动；`AppCaseStudy` 内联模式下，页面把 slot 的 `scroll-wrapper` getter 传给 `<AppCaseSnapDeck :scroll-wrapper="scrollWrapper" />`，hook 便以该面板为 Lenis `wrapper`、容器为 `content`。`lenis/snap` 的 `addElements` 使用 document 坐标，与自定义 wrapper 不兼容，故 wrapper 模式改用相对内容的数值 `snap.add()`，并用 `ResizeObserver` 跟随 wrapper 尺寸刷新吸附点与 `--deck-screen-h`（`.snap-deck` / `.deck-screen` 的高度变量），文档展开导致舞台高度变化时仍按整屏吸附。
- 用法：页面里 `<AppCaseSnapDeck>` 下每放一个 `<AppCaseSnapDeckScreen>` 即多一屏案例，插槽内直接塞案例组件。现网示例 `/gamehub/compat`：第一屏 `GamehubCompat`，第二屏 `GamehubCompatSimple`（两组件同属 `app/components/gamehub/compat/`，见 `components`）。后者是同一动画的三幕最小学习版：用 UnoCSS 工具类搭「按钮 + 数字 + badge」三类元素，单个 `scene`（1 全部 → 2 选机型 → 3 结果）替代原版 `tp/op/s3/row`；保留 `speed = 1.5` 时间轴、两次 rAF 数字补间（0→244、244→49）与两次按钮点击波纹（`@keyframes`），去掉原站素材、玻璃卡片、主卡退让与交错入场，样式由 UnoCSS 承担、只留波纹关键帧在 scoped 样式里。因少了 0.9s 大过渡，前两幕的观察停顿比原版加长、第三幕相应缩短，总周期仍为 6400ms。
- 套了 `AppCaseSnapDeck` 的页面可以用默认页内文档：`<AppCaseStudy>` 的 `#default="{ scrollWrapper }"` 把滚动面板传给容器即可，不需要 `caseNotesMode: 'new-tab'`；`/gamehub/compat` 即按此接入（页面 `app/pages/gamehub/compat/index.vue` + 同目录 `index.md`）。仅当案例自身强依赖 `window` 滚动、无法交给 wrapper 时才退回新标签模式。
- 容器不加 `pt-nav`，两种视图几何一致；不新增外壳按钮，`?full=1` 与封面链路照常由 layout 与 `cover-capture` 处理。已有封面不因翻页案例增减而改动。

## 验收

- 普通案例与 `?full=1` 都只显示舞台主体，主体居中且没有外壳按钮进入截图。
- `/gamehub/compat` 在内联文档模式下滚轮一次手势翻到下一屏案例（`window.scrollY` 恒为 0、滚动发生在 `.case-study__stage`），`data-active` 同步更新，开关文档及 `?full=1` 后仍正常，无控制台报错；`/demos/css-background` 九屏翻页与封面正常；`/gamehub/scroll` 原型行为不受影响。
- 有文档的案例可开关文档，文档内容与代码高亮正常；关闭后恢复原舞台。
- 多屏案例一次手势吸附到一屏，键盘操作可用，卸载后 Lenis 不残留在 `<html>`。
