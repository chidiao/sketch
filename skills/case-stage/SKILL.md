---
name: case-stage
description: Sketch 案例舞台、拆解文档和多屏 demo 约定。新增或调整案例时使用。
---

# 案例舞台

复刻案例与自有 demo 默认是**纯舞台**：只呈现主题主体，不放说明标题或额外操作；主体在视口中居中。普通视图与 `?full=1` 的构图应一致，全屏用于投屏和封面截图。

## 案例与拆解文档

文档模式是渐进式可选能力，不要求迁移全部案例。没有文档的案例保留现有路由和文件结构。需要文档时：

- **文档内容由用户主导。** 不因实现任务、源码调整或上下文里出现相关信息而主动新建、补写、改写或整理拆解文档。只有用户明确要求总结、写入或修改某部分内容（含同义表达），或先询问并得到用户确认后，才编辑对应 `index.md`。
- **文档只写与实现相关的内容**：案例功能、实现原理、具体实现代码、注意点。不记录项目来源、素材出处、选型过程等与代码无关的背景。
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

## 样式归属（软约定）

按「**CSS 本身是不是案例要展示/学习的重点**」决定留在 CSS 还是交给 UnoCSS，而不是按静态/动态机械划分：

| 情况 | 做法 | 现例 |
|---|---|---|
| 案例核心就是 CSS 属性本身 | **CSS 全部保留**，不拆成工具类，方便对照阅读 | `ui/bubble/bubble.css`：径向渐变、`inset` 阴影、伪元素高光、CSS 变量等泡泡实现 |
| 与学习重点无关、不重要的配角元素 | 直接用 **UnoCSS 类名**快速搭形 | `GamehubTimelineSimple.vue` 的舞台渐变背景、外壳、搜索框、badge、色块、骨架条（图标也用 `i-lucide-*`，无外链图片或内联 SVG） |
| 有价值的关键类名、状态过渡、交错延迟、关键帧 | 仍**保留在 scoped CSS** 里集中维护 | `GamehubTimelineSimple.vue` 的 `scene/tp/pk` 过渡、点击波纹、勾选回弹、`calc(var(--i) * ...)` |
| UnoCSS 类名拼得过长、影响可读性 | 也可以抽成 CSS 类名维护 | 以读起来清楚为准，别硬堆长串工具类 |

这是**权重不高的软约定**，不必严格套用；具体案例有需要时用户会另行说明。图标仍遵循默认组件导入、快速简化原型用 `i-lucide-*` 类名的分工（见 `icons`）。

## 多屏吸附案例

`gamehub/ScrollStage.vue` 使用共享 `useSnapScroll`：组件手写每屏 `.screen` DOM，根节点用 `useTemplateRef('stage')`，composable 在 `onMounted` 查询 `.screen`。多屏根容器不加 `pt-nav`，每屏至少 `100vh`；Lenis 默认以 window 为滚动载体。

- 每屏差异放在 CSS 主题类；结构和滚动机制留在公共样式中。按机制与主题内容拆成两个 `<style scoped>` 块。
- Lenis snap 使用 `duration` + `easing`，避免只靠 `lerp` 导致吸附锁迟迟不释放；销毁顺序为 `detach()`、`snap.destroy()`、`lenis.destroy()`。
- 需要代码展示时用 `AppCodeBlock`。传入完整、有效的代码片段，让 Shiki 能按语言语法高亮。

## 多案例整屏翻页容器

一个页面要按整屏翻页展示多屏内容时，用 `AppCaseSnapDeck` + `AppCaseSnapDeckScreen`，由案例/页面按需采用，不新建路由分类，也不改造长屏原型（如 `GamehubScrollStage` / `/gamehub/scroll`）。两种典型用法：页面用插槽逐屏插入多个独立案例（`/gamehub/timeline`）；单个案例组件内部用容器逐屏展示自己的多屏内容（`/demos/css-background` 的 `DemosCssBackground`，已由 `useSnapScroll` 迁移过来）。

- 目录 `app/components/app/case/snap-deck/`：`index.vue` 提供 `<slot />` 舞台并调用**同目录独立 hook** `useSnapDeck.ts`；`Screen.vue` 提供 `<section class="deck-screen">` 包裹单个案例；`useSnapDeck.ts` 独立于原 `useSnapScroll`，只吸附容器的直接子级 `.deck-screen`（`:scope > .deck-screen`），不足两屏不启用引擎，卸载顺序仍为 `observer.disconnect()` → `detach()` → `snap.destroy()` → `lenis.destroy()`，并返回 `activeIndex` 写到容器 `data-active`。
- 滚动载体双模式：默认以 `window` 滚动；`AppCaseStudy` 内联模式下，页面把 slot 的 `scroll-wrapper` getter 传给 `<AppCaseSnapDeck :scroll-wrapper="scrollWrapper" />`，hook 便以该面板为 Lenis `wrapper`、容器为 `content`。`lenis/snap` 的 `addElements` 使用 document 坐标，与自定义 wrapper 不兼容，故 wrapper 模式改用相对内容的数值 `snap.add()`，并用 `ResizeObserver` 跟随 wrapper 尺寸刷新吸附点与 `--deck-screen-h`（`.snap-deck` / `.deck-screen` 的高度变量），文档展开导致舞台高度变化时仍按整屏吸附。
- 用法：页面里 `<AppCaseSnapDeck>` 下每放一个 `<AppCaseSnapDeckScreen>` 即多一屏案例，插槽内直接塞案例组件。现网示例 `/gamehub/timeline`：第一屏 `GamehubTimelineCompat`，第二屏 `GamehubTimelineImport`，第三屏 `GamehubTimelineSimple`（三组件同属 `app/components/gamehub/timeline/`，见 `components`，各自独立实现、不互相复用代码）。前两屏分别复刻原站 compat 与 import 两块右侧演示，第三屏是三幕最小学习版：外壳沿用 compat 的 424×704 缩放画布与玻璃卡片（独立实现），内容只保留「形」、不放文字与游戏图；单个 `scene`（1 搜索框 + 下拉按钮 + 数字 + 四个带圆点的 badge → 2 展开 3×2 色块列表 → 3 换成 3 个选项 + 大按钮并选中首个）配合 `tp/pk` 状态类驱动全部 CSS 过渡，保留 `speed = 1.5` 时间轴与一次 rAF 数字补间（0→244）、点击波纹，总周期 6000ms 并循环。
- 套了 `AppCaseSnapDeck` 的页面可以用默认页内文档：`<AppCaseStudy>` 的 `#default="{ scrollWrapper }"` 把滚动面板传给容器即可，不需要 `caseNotesMode: 'new-tab'`；`/gamehub/timeline` 即按此接入（页面 `app/pages/gamehub/timeline/index.vue` + 同目录 `index.md`）。仅当案例自身强依赖 `window` 滚动、无法交给 wrapper 时才退回新标签模式。
- 容器不加 `pt-nav`，两种视图几何一致；不新增外壳按钮，`?full=1` 与封面链路照常由 layout 与 `cover-capture` 处理。已有封面不因翻页案例增减而改动。

## 验收

- 普通案例与 `?full=1` 都只显示舞台主体，主体居中且没有外壳按钮进入截图。
- `/gamehub/timeline` 在内联文档模式下滚轮一次手势翻到下一屏案例（`window.scrollY` 恒为 0、滚动发生在 `.case-study__stage`），三屏 `data-active` 同步更新，开关文档及 `?full=1` 后仍正常，无控制台报错；`/demos/css-background` 九屏翻页与封面正常；`/gamehub/scroll` 原型行为不受影响。
- 有文档的案例可开关文档，文档内容与代码高亮正常；关闭后恢复原舞台。
- 多屏案例一次手势吸附到一屏，键盘操作可用，卸载后 Lenis 不残留在 `<html>`。
