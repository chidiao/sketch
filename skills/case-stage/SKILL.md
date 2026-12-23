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
- Markdown 使用带语言标记的 fenced code block；页面示例展示代码时用 `<AppCodeBlockWindow />`，不要手写 Shiki HTML。

## 舞台布局

- 根容器通常使用 `min-height: 100vh`，主体通过 flex/grid 居中；不要用额外顶部 padding 补偿被删掉的原站标题。
- 案例默认不加 `pt-nav`，让主体铺满视口；需要内容避开固定导航的长页面才加 `pt-nav`，内容最小高度相应使用 `calc(100vh - var(--nav-h))`。
- 图片墙等响应式布局按屏宽选择明确档位，请求图片尺寸与显示比例一致。需要纵向滚动时使用 `overflow-x-hidden`，悬浮操作用 `fixed`。
- 页面文件通常只负责主体组件和 `useHead`；导航和案例外壳由 layout 提供。外链按钮通过 `definePageMeta({ shellLinks })` 声明。

## 多屏吸附案例

`gamehub/ScrollStage.vue` 和 `demos/CssBackground.vue` 使用共享 `useSnapScroll`：页面手写每屏 DOM，根节点用 `useTemplateRef('stage')`，composable 在 `onMounted` 查询 `.screen`。多屏根容器不加 `pt-nav`，每屏至少 `100vh`；Lenis 默认以 window 为滚动载体。

- 每屏差异放在 CSS 主题类；结构和滚动机制留在公共样式中。按机制与主题内容拆成两个 `<style scoped>` 块。
- Lenis snap 使用 `duration` + `easing`，避免只靠 `lerp` 导致吸附锁迟迟不释放；销毁顺序为 `detach()`、`snap.destroy()`、`lenis.destroy()`。
- 需要代码展示时用 `AppCodeBlockWindow`。传入完整、有效的代码片段，让 Shiki 能按语言语法高亮。

## 验收

- 普通案例与 `?full=1` 都只显示舞台主体，主体居中且没有外壳按钮进入截图。
- 有文档的案例可开关文档，文档内容与代码高亮正常；关闭后恢复原舞台。
- 多屏案例一次手势吸附到一屏，键盘操作可用，卸载后 Lenis 不残留在 `<html>`。
