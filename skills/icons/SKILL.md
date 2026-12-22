---
name: icons
description: sketch 项目图标使用约定。项目自身 UI 一律用 @lucide/vue；复刻案例内部优先沿用原站图标与素材，保证还原度。
---

# 图标约定

依赖已安装：`@lucide/vue`（`^1.94.0`，ISC）。分两条轨道，**别混用**：

| 范围 | 用什么 | 原因 |
|---|---|---|
| 项目自身外壳：导航、返回、全屏入口、文档 sidebar、站点页按钮/列表、首页 hero | `@lucide/vue` 具名组件 | 风格统一、矢量、随字号与 `currentColor` 变化 |
| 复刻案例内部（如 `CompatPanel.vue` / `ReviewsPanel.vue`） | **优先用原站图标/素材**（原站 svg、webp、图标字体、CSS 图形） | 复刻的目标是还原，替换成 lucide 会失真 |

自有 demo 内部也用 lucide（没有原站素材可沿用）。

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

- lucide 图标不是 `app/components/` 下的自动导入组件，**必须显式 import**；数据里存图标时用 `<component :is="item.icon">`。组件目录分层与前缀见 `component-layout`。
- 尺寸约定：导航 14、按钮/链接 13、列表尾部箭头 17；`stroke-width` 统一 1.8（装饰性小图标 1.6）。**纯图标按钮例外**：折叠按钮 17/`2`、案例页全屏入口 15/`2.4`，都是 `h-9 w-9 rounded-[10px]` 圆角矩形，小尺寸细线看不清所以加粗。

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

- 用字符/emoji 当图标：`←` `→` `↗` `⤢` `⇒` `»`。一律换成 `ArrowLeft` / `ArrowRight` / `ArrowUpRight` / `ExternalLink` / `Fullscreen` 等。
- **唯一例外**：GitHub 品牌标用 `app/components/app/GitHubMark.vue`（lucide 不含品牌图标），内联官方路径、`fill="currentColor"`、`inheritAttrs: false`；除此之外不手写 SVG、不再引一套图标库。
- 在复刻组件里「顺手优化」原站图标为 lucide。

## 现状清单

| 位置 | 图标 |
|---|---|
| `app/components/app/SiteNav.vue` | `Home` `Layers` `PenLine` `Boxes` `BookOpen`（导航）、`GitHubMark`（导航末尾外链）、`Menu` `X`（小屏折叠） |
| `app/components/app/CaseShell.vue` | `Fullscreen`（进入全屏）、`Minimize2`（退出全屏）、`Home`（返回主页）、`Link`（页面 `shellLinks` 外链按钮，图标固定） |
| `app/components/app/GitHubMark.vue` | GitHub 品牌标（唯一内联 SVG 例外） |
| `app/pages/index.vue` | `Sparkles`（hero 标签） |
| `app/components/app/CaseCard.vue` | `ArrowUpRight`（官网外链卡，第一行右侧弱色提示） |
| `app/pages/skills/[...slug].vue` | `Menu` `X` `ChevronDown`（小屏文档目录折叠按钮） |
| `app/components/demos/PicsumWall.vue` | `Shuffle`（换一批）、`LoaderCircle`（加载中）、`Copy` `Check`（复制提示） |
| `app/pages/gamehub/index.vue` | `ArrowUpRight`（访问原站按钮）、`MoveUpRight`（列表右侧圆形图标徽章）、`ArrowLeft`（仅站点不存在时的兜底页） |

导航共 6 项：首页 / 案例 / 随笔 / 组件 / Skills / GitHub。中间三项是**首页分区锚点** `to: '/#cases'` / `'/#demos'` / `'/#components'`（图标 `Layers` / `PenLine` / `Boxes`），点击平滑滚动，见 `fullscreen-view`；`isActive` 对含 `#` 的项返回 `false`，不做路由高亮，`:key` 用 `label` 不用 `to`。末尾是 GitHub 仓库外链（`https://github.com/chidiao/sketch`）：桌面**只显示品牌图标**（`title` / `aria-label` 补名称），小屏折叠面板里与其余项**完全一致**（图标 + 文字 + 同一套样式）。`nav` 数组用 `external: true` 标记，配 `tag` / `attrs` 在 `<a target="_blank">` 与 `NuxtLink` 间切换，桌面与折叠面板共用这一份数据。

站点页不设「返回首页」链接：导航里的「首页」已经承担这个入口。列表尾部图标用 `h-8 w-8 rounded-full border` 徽章包一层，hover 时边框转品牌绿（`group-hover:border-[#d2ff30]/45`）。

复刻组件里保留的原站素材：`ReviewsPanel.vue` 的头像直链、`CompatPanel.vue` 内原站自带图形、`HeroPanel.vue` 的 12 张封面 webp + 实机录屏 mp4 + poster（均为 `https://gamehub.xiaoji.com/assets/*` / `gamehub-cdn.youwo.com` 直链，无防盗链，不落地到 `public/`）。详见 `docs/gamehub-hero.md`。
