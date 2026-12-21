---
name: home-card
description: sketch 项目首页 grid 卡片的固定设计规范。当需要新增卡片、调整卡片样式，或不确定卡片的尺寸/比例/间距/文案/hover 该怎么处理时使用。
---

# 首页卡片设计规范

首页卡片是一套**固定设计**，来源参考 `https://uxui.skyagentai.xyz/` 的 `.g-tile`（光晕舞台 + 极简信息条）。实现位于 `app/components/CaseCard.vue`（`site-tile` shortcut 定义在 `uno.config.ts`）。改样式前先读本规范，避免反复调整。

**首页以「案例」为单位展示**：一张卡 = 一个可点击的目标。目前 5 张卡共用单一 grid，等内容多了再拆 section：

| 顺序 | 卡片 | 封面 | 跳转 |
|---|---|---|---|
| 001 | 官网截图卡 | `public/covers/gamehub.webp`（外链官网首屏） | `https://gamehub.xiaoji.com/zh-cn/`（`<a target="_blank">`） |
| 002–004 | 每个复刻案例一张实拍卡 | `public/covers/gamehub/<case>.webp` | `/gamehub/<case>` |
| 005 | 自有 demo 卡 | `public/covers/demos/<slug>.webp` | `/demos/<slug>` |

数据在 `app/pages/index.vue` 的 `items` computed 里拼：先 `sites.flatMap` 出「官网卡 + 该站点所有 cases」，再拼 `demos`。编号由 `CaseCard` 按 `index` 连续生成。grid 响应式：`grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5`，**小屏只显示一列**。

**两行文案的含义（别搞反）**：

| 卡片 | 第一行 | 第二行 |
|---|---|---|
| 官网卡 | 站点 `name`（盖世游戏） | `官网` |
| 复刻案例卡 | **站点 `name`（盖世游戏）** | **案例 `label`（兼容动画 / 玩家评价 / 首屏背景）** |
| 自有 demo 卡 | demo `label`（代码雨） | demo `short`（Canvas 字符雨） |

「第一行是站点名」**只对复刻站点的案例生效**：同一站点的官网卡和案例卡共享第一行，靠第二行区分。自有 demo 没有站点归属，第一行仍是 demo 名。因此 `sites.js` 的 `cases` 里**没有 `short` 字段**，`label` 就是卡片第二行。

**卡片区不放分类文案**：不写「复刻」「自有案例」「案例数」「站点 → 案例」这类直白标签。首页 hero 文案侧重效果与感受（「让细节，动起来」），不解释项目结构；logo 放大后与 hero 描述左右分栏，靠 `py-14 / py-20 md:gap-20`、`border-t + pt-9` 留呼吸间隙。

hero 的字标与大标题共用同一条渐变 `linear-gradient(100deg,#f4ffd0 0%,#d2ff30 52%,#7ee8c8 100%)`，必须配 `bg-clip-text text-transparent [-webkit-background-clip:text] [background-image:...]`（UnoCSS 下 `bg-[linear-gradient(...)]` 会被当成 background-color，别用）。字标 `tracking-[.02em]`、大标题 `tracking-[.08em]`，比常规排版松一档；改色调只改这一条渐变的三个色标。

## 固定比例（最重要）

| 项 | 值 |
|---|---|
| 封面尺寸 | **800 × 500** |
| 比例 | **8:5 = 1.6**（即 16:10） |
| 封面 img `aspect-ratio` | `8 / 5` |
| 封面 `object-fit` | `cover`（容器同比例，实际不裁切） |

**比例全站固定，不要改。** 封面截图一律压成 800×500（见 `cover-capture` skill）。封面是宽图，卡片若用 1:1 方形会裁切或留大片空白——必须用 8:5。若真要改比例，必须**同时**改 `CaseCard.vue` 的 aspect 类、`uno.config.ts` 的 shortcut 和 `cover-capture` 的规格表，否则样式会崩。

## 卡片结构

`CaseCard.vue` 用 `<component :is>` 在 `NuxtLink`（站内）与 `<a target="_blank">`（官网外链）间切换，纵向 flex 三层（全部 UnoCSS 工具类，无 scoped CSS）：

```html
<component :is="tag" class="site-tile group" :style="{ '--h': hue[0], '--h2': hue[1] }">
  <img class="aspect-[8/5] w-full ...">        <!-- 封面，8:5，完整展示 -->
  <div class="flex items-start gap-2 ... py-4"> <!-- 两行信息条，在封面下方 -->
    <b>001</b>
    <div>
      <p>名称 + ArrowUpRight（仅官网卡）</p>
      <p class="mt-[5px] text-white/40">极简描述</p>
    </div>
  </div>
</component>
```

- **光晕舞台边**：`site-tile` shortcut 用 `p-[14px] pb-0` 留出四周，底色 `#0e0f16`，`[background-image:...]` 双径向渐变取 `--h` / `--h2`
- **封面**：`w-full`、`aspect-[8/5]`、圆角 11px，铺满内层
- **第一行**：`00x`（等宽字体 `text-[10px] text-white/50`）+ 名称（`12.5px text-white/85`），名称与描述左对齐（用 flex 的 `b` + 右侧 `div`，不要各自写死 padding）
- **第二行**：`short` 字段，**极简**（「官网」「兼容动画」「玩家评价」「首屏背景」「Canvas 字符雨」），`11px text-white/40`，比第一行弱一档；`mt-[5px]` 留一点点间隙，不叠在第一行上
- 官网卡右上角带 `ArrowUpRight` lucide 图标提示外链（图标规范见 `icons`）
- 数据字段：复刻案例 `sites.js` 的 `label`（→ 卡片 `short`）/ `cover` / `hue`；自有 `demos.js` 的 `label` / `short` / `cover`；官网卡由 `index.vue` 就地组装（`label: s.name`, `short: '官网'`, `external: true`）

配色 `hue: [色1, 色2]` 在每个条目里各自配，绑到 `--h` / `--h2`。

## hover 效果（克制）

只保留两个反馈，**完全对齐参考站**：

- 光晕增强：`site-tile` 的 `before:` 伪元素 `opacity 0 → 1`（`hover:before:opacity-100`），`mix-blend-mode: screen`，`.7s cubic-bezier(.22,1,.36,1)` 缓动
- 标题变亮：第一行 `p` 用 `group-hover:text-white`

**禁止**：卡片上浮（`translateY`）、荧光绿描边、封面缩放。这些是早期自己加的，视觉廉价，用户明确否掉过。

## 踩坑记录

| 现象 | 原因 | 正确做法 |
|---|---|---|
| 封面被裁切 / 下方大片空白 | 方形 1:1 卡片塞宽图 | 封面用 8:5 |
| 信息条压在封面上 | cap 用了绝对定位浮在图上 | cap 走文档流，放在封面下方 |
| 描述行与名称不对齐 | 两行各自写 padding 猜编号宽度 | `flex items-start gap-2`，编号一列、两行文本一个 div |
| hover 难看 | 自己加了上浮 + 绿框 + 缩放 | 只做光晕 + 标题变亮 |
| 截图脚本卡住 | 无头 Chrome 截 localhost 被 HMR 长连接挂住 | 外链官网用 `--screenshot`；本地案例用 CDP 截 `/full/...`（见 `cover-capture`） |
| 封面里带着 nav | 截了默认路由 | 截 `/full` 全屏视图，纯舞台无外壳 |
| 内页顶部内容被导航盖住 | nav 是 `fixed` 不占文档流，页面各自补 padding 易漏 | `layouts/default.vue` 对普通页面统一加 `pt-14`（见 `fullscreen-view`） |
| 案例封面里出现大标题 | 复刻时把原站标题一起搬了 | 案例舞台只留主体并居中（见 `case-stage`） |

## 验收

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/
# UnoCSS 生成的 CSS 里确认 shortcut 与 8:5 封面类存在
curl -s http://localhost:3000/_nuxt/__uno.css | grep -o "site-tile\|aspect-\[8/5\]" | sort -u
```

应为 `200`，且能匹配到 `site-tile`；目视确认第一行编号+名称、第二行弱色极简描述、官网卡为外链。
