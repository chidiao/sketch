---
name: icons
description: sketch 项目图标使用约定。默认用 @lucide/vue 组件导入；快速简化原型可用 UnoCSS i-lucide-* 类名；复刻案例内部优先沿用原站图标与素材，保证还原度。
---

# 图标约定

## 何时必须读本文

只要准备往界面上放一个「图形符号」，先读本文，包括：

- 可点或可读的元素：箭头、勾、叉、展开收起、加载、播放、返回……
- 纯装饰的提示符号：滚动提示的方向箭头、方向指示、分隔符
- 状态标记：成功 / 警告圆点、徽标里的符号

判断标准是「这个字符或图形在承担图标的作用」，与它来自组件库还是纯文本无关。一旦打算写 `↓` `→` `✓` 这类字符当图形用，就是本文的场景——**只做装饰的箭头同样算图标**。

依赖已安装：`@lucide/vue`（`^1.94.0`，ISC），另有 `@iconify-json/lucide`（devDependency，供 UnoCSS 类名方式使用）。按场景选一条轨道，**别混用**：

| 范围 | 用什么 | 原因 |
|---|---|---|
| **默认**：项目自身外壳（导航、返回、全屏入口、文档 sidebar、站点页按钮/列表、首页 hero）与自有 demo | `@lucide/vue` 具名组件（显式 import） | 风格统一、矢量、随字号与 `currentColor` 变化，支持 `:size` / `:stroke-width` / `<component :is>` |
| **快速简化原型**：只保留「形」的最小学习版案例（如 `gamehub/timeline/Simple.vue`） | UnoCSS `i-lucide-<name>` 类名 | 省去 import 与组件声明，和静态外观的 UnoCSS 工具类一体，适合快速搭形 |
| 复刻案例内部（如 `Compat.vue` / `ReviewsPanel.vue`） | **优先用原站图标/素材**（原站 svg、webp、图标字体、CSS 图形） | 复刻的目标是还原，替换成 lucide 会失真 |

默认一律走组件导入；类名方式只给简化原型这类「不值得单独 import」的场景用，不在普通 UI 里图省事替换。

## 用法

```vue
<script setup>
import { Home, Fullscreen } from '@lucide/vue'
</script>

<template>
  <NuxtLink class="inline-flex items-center gap-[7px] text-[#d2ff30]">
    <Home :size="13" :stroke-width="1.8" />首页
  </NuxtLink>
  <component :is="Fullscreen" :size="14" :stroke-width="1.8" />
</template>
```

- lucide 图标不是 `app/components/` 下的自动导入组件，**必须显式 import**；数据里存图标时用 `<component :is="item.icon">`。组件目录分层与前缀见 `components`。
- 尺寸约定：导航 14、按钮/链接 13、列表尾部箭头 17；`stroke-width` 统一 1.8（装饰性小图标 1.6）。**纯图标按钮例外**：折叠按钮 17/`2`、案例页全屏入口 15/`2.4`，都是 `h-9 w-9 rounded-[10px]` 圆角矩形，小尺寸细线看不清所以加粗。

## 类名方式（快速简化原型）

`uno.config.ts` 已启用 `presetIcons()` + `@iconify-json/lucide`。快速简化原型（如 `GamehubTimelineSimple` 纯形状三幕版）或确实无组件上下文（静态 HTML、内容中嵌图标）时，直接用 `i-lucide-<name>` 类名，与周围的 UnoCSS 静态样式写在一起：

```html
<i class="inline-block i-lucide-chevron-down text-[18px] text-[#a1a1a6]" aria-hidden="true" />
```

- `presetIcons()` 只生成 mask + `1em` 宽高，不含 `display`；在 `<i>` / `<span>` 等行内元素上要补 `inline-block`。默认尺寸 `1em`（随字号）、mask 模式用 `currentColor`（`text-*` 控色）。
- **与 `@lucide/vue` 是两套数据源**：类名不支持 `:size` / `:stroke-width` / `<component :is="item.icon">` / 图标内动画，Iconify 的 lucide 线宽固定为 2。因此只是简化原型的快捷通道，项目自身 UI 与常规案例仍以具名组件导入为主（见上表）。
- 类名前缀 `i-`，集合名 `lucide`，图标名 kebab-case（如 `ArrowUpRight` → `i-lucide-arrow-up-right`）。
- 样式取舍（哪些保留 CSS、哪些用 UnoCSS 类名）见 `case-stage` 的「样式归属」一节。

## 折叠按钮（汉堡菜单 / disclosure button）

小屏展开导航的那个按钮通用叫法是**汉堡菜单按钮（hamburger menu / nav toggle）**，WAI-ARIA 里属于 **disclosure button**：用 `aria-expanded` 表示状态、`aria-controls` 指向被控制的面板 id（本项目 `mobile-nav` / `mobile-docs-nav`），`aria-label` 给可读名称。

**图标仍用 lucide，不需要手写 SVG 变形路径**：`Menu` ↔ `X` 用 Vue `<Transition>` 做交叉旋转淡入淡出即可。要点：

- 外层放 `relative inline-flex h-[17px] w-[17px]`，两个图标都 `absolute`，这样默认 mode（同时进出）不会挤位或闪烁；**不要用 `mode="out-in"`**，中间会有一帧空按钮。
- `<component :is="open ? X : Menu" :key="open ? 'close' : 'menu'">`：`key` 变化才触发 Transition；lucide 组件会透传 `class`。
- 进出类：`transition-all duration-200/150`、`rotate-90 scale-75 opacity-0` → `rotate-0 scale-100 opacity-100`，离开反向 `-rotate-90`。
- 面板高度过渡用 `grid-rows-[0fr] → grid-rows-[1fr]` + 内层 `overflow-hidden`（`max-h` 猜值会在动画开头就跳到满高，看起来像没动画）。
- 默认 `stroke="currentColor"`，颜色用外层 `text-*`（UnoCSS 工具类）控制，不写死 hex。
- 与文字并排时外层用 `inline-flex items-center gap-[7px]`，保证视觉居中。

## 明确禁止

- 用字符/emoji 当图标：`←` `→` `↗` `⤢` `⇒` `»`。一律换成 `ArrowLeft` / `ArrowRight` / `ArrowUpRight` / `ExternalLink` / `Fullscreen` 等。装饰性提示符号（滚动提示箭头、方向指示）同样适用：它承担的是图标作用，不是排版字符。
- **唯一例外**：GitHub 品牌标用 `app/components/app/GitHubMark.vue`（lucide 不含品牌图标），内联官方路径、`fill="currentColor"`、`inheritAttrs: false`；除此之外不手写 SVG、不再引一套图标库。
- 在复刻组件里「顺手优化」原站图标为 lucide。

## 现状清单

| 位置 | 图标 |
|---|---|
| `app/components/app/site/Nav.vue` | `Home` `Layers` `PenLine` `Boxes` `BookOpen`（导航）、`GitHubMark`（导航末尾外链）、`Menu` `X`（小屏折叠） |
| `app/components/app/case/shell/index.vue` | `Fullscreen`（进入全屏）、`Minimize2`（退出全屏）、`BookOpen`（切换案例拆解文档）、`Home`（返回主页）、`Link`（页面 `shellLinks` 外链按钮，图标固定） |
| `app/components/app/GitHubMark.vue` | GitHub 品牌标（唯一内联 SVG 例外） |
| `app/pages/index.vue` | `Sparkles`（hero 标签） |
| `app/components/app/case/Card.vue` | `ArrowUpRight`（官网外链卡，第一行右侧弱色提示） |
| `app/pages/skills/[...slug].vue` | `Menu` `X` `ChevronDown`（小屏文档目录折叠按钮） |
| `app/components/demos/PicsumWall.vue` | `Shuffle`（换一批）、`LoaderCircle`（加载中）、`Copy` `Check`（复制提示） |
| `app/pages/gamehub/index.vue` | `ArrowUpRight`（访问原站按钮）、`MoveUpRight`（列表右侧圆形图标徽章）、`ArrowLeft`（仅站点不存在时的兜底页） |
| `app/pages/demos/frame-scroll{,-gsap}/index.vue` | `ChevronDown` `ChevronUp`（滚动提示箭头） |
| `app/components/gamehub/timeline/Simple.vue` | `i-lucide-chevron-down`（下拉箭头）、`i-lucide-check`（选中勾，**快速简化原型**，用 UnoCSS 类名方式） |

导航共 6 项：首页 / 案例 / 随笔 / 组件 / Skills / GitHub。中间三项是**首页分区锚点** `to: '/#cases'` / `'/#demos'` / `'/#components'`（图标 `Layers` / `PenLine` / `Boxes`），点击平滑滚动，见 `fullscreen-view`；`isActive` 对含 `#` 的项返回 `false`，不做路由高亮，`:key` 用 `label` 不用 `to`。末尾是 GitHub 仓库外链（`https://github.com/chidiao/sketch`）：桌面**只显示品牌图标**（`title` / `aria-label` 补名称），小屏折叠面板里与其余项**完全一致**（图标 + 文字 + 同一套样式）。`nav` 数组用 `external: true` 标记，配 `tag` / `attrs` 在 `<a target="_blank">` 与 `NuxtLink` 间切换，桌面与折叠面板共用这一份数据。

站点页不设「返回首页」链接：导航里的「首页」已经承担这个入口。列表尾部图标用 `h-8 w-8 rounded-full border` 徽章包一层，hover 时边框转品牌绿（`group-hover:border-[#d2ff30]/45`）。

复刻组件里保留原站素材：`ReviewsPanel.vue` 的头像直链、`timeline/Compat.vue` 与 `timeline/Import.vue` 内原站图形、`HeroPanel.vue` 的封面 webp、实机录屏 mp4 和 poster。复刻主体优先沿用原站素材，不替换为 lucide 或自绘图。

## 交付前自检

改完界面先扫一遍，再交付：

- 模板里有没有字符 / emoji 充当图标（`←` `→` `↓` `↑` `↗` `⤢` `⇒` `»` `✓` `✕` ……）？有就换成 lucide。
- lucide 是否显式 `import`？`@lucide/vue` 不是自动导入组件。
- `i-lucide-*` 类名方式是否只用在简化原型 / 静态内容里？
- 装饰性符号（滚动提示箭头、方向指示）有没有被当成"排版字符"绕过去？
