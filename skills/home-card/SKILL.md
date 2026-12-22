---
name: home-card
description: sketch 项目首页 grid 卡片的固定设计规范。当需要新增卡片、调整卡片样式、分区标题与锚点、cover 三态，或不确定卡片的尺寸/比例/间距/文案/hover 该怎么处理时使用。
---

# 首页卡片设计规范

首页卡片是一套**固定设计**，来源参考 `https://uxui.skyagentai.xyz/` 的 `.g-tile`（光晕舞台 + 极简信息条）。实现拆成两个组件：`app/components/app/CaseCard.vue`（`<AppCaseCard />`，卡片内容）与 `app/components/app/SiteTile.vue`（`<AppSiteTile />`，瓷砖外观 + 链接元素，目录分层见 `component-layout`）。改样式前先读本规范，避免反复调整。

## 三个分区（当前约定）

首页**按分类拆成三个 section，每组带标题与锚点**（用户明确要求，取代早期「单一 grid + 卡片区不放分类文案」的约定）：

| 顺序 | section `id` / 锚点 | 徽章 | 标题 | 英文 | 内容 | 张数 |
|---|---|---|---|---|---|---|
| 01 | `#cases` | 品牌绿编号徽章 | 案例 | CASES | 官网卡 + `sites.cases` 全部复刻案例 | 5 |
| 02 | `#demos` | 同上 | 随笔 | NOTES | `demos.js` 自有案例 | 3 |
| 03 | `#components` | 同上 | 组件 | COMPONENTS | `components.js` 展示型组件 | 1 |

全站 9 张卡，**编号跨分区全局连续 001–009**（不是每组从 001 重来）。

### 分区标题（好看但克制）

每组一个 header，一行式：`编号徽章 → 中文标题 → 英文小字 → 细线撑满 → 数量`。

- 徽章：`h-[22px] rounded-[5px] border-[#d2ff30]/25 bg-[#d2ff30]/8`，等宽 `10px tracking-[.12em]`，品牌绿
- 中文：`text-[19px] font-semibold tracking-[.08em] text-white/90`
- 英文：`font-mono text-[10px] tracking-[.18em] text-white/28`
- 细线：`h-px flex-1 bg-white/8`；数量：`font-mono text-[11px] text-white/30`（`padStart(2,'0')`）
- header `mb-6`；section `border-t border-white/8 pt-9`，第二组起 `mt-14`

### 锚点与滚动余量

- section 带 `scroll-mt-[72px]`（避开 `fixed h-14` nav），`id` 与导航 `to` 的 hash 一致。
- 导航三项 `to: '/#cases'` / `'/#demos'` / `'/#components'`，平滑滚动由 `app/router.options.ts` 的 `scrollBehavior` 提供（`{ el: to.hash, behavior: 'smooth', top: 72 }`），同页与跨页都生效；详见 `fullscreen-view`。
- **`<main>` 底部必须有 `pb-[49vh]` 左右的滚动余量**：最后一组要滚到视口上方 72px，若文档高度不够会「滚到底但标题仍停在中间」。实测 1440×900 下 `#components` 在 1557px、该分组高 393px，需要 maxScroll ≥ 1485（当前 1491），无底部留白时只有 1130，标题停在 427px。调整分组数量/卡片高度时要重算这个余量。

### 数据拼装

`app/pages/index.vue` 的 `groups` computed 产出三组，`withNo()` 用闭包计数器给每张卡预置全局 `no`，模板里 `:index="item.no - 1"` 传给 `CaseCard`（编号仍由组件按 `index` 生成）。数据源：官网卡就地组装、`sites.js`（两层）、`demos.js`（扁平）、`components.js`（扁平）。每组一个 `grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3`，**小屏只显示一列**；新增卡片只需改对应数据源，不用改首页结构。

| 卡片 | 封面 | 跳转 |
|---|---|---|
| 001 官网截图卡 | `public/covers/gamehub.webp` 图片路径 | 官网外链（`<a target="_blank">`） |
| 002–005 复刻案例 | `public/covers/gamehub/<case>.webp` 图片路径 | `/gamehub/<case>` |
| 006–007 自有 demo | `public/covers/demos/<slug>.webp` 图片路径 | `/demos/<slug>` |
| 008 自有 demo（css-patterns） | **文字 `CSS 图案`**（见下） | `/demos/css-patterns` |
| 009 组件卡 | **文字 `Bubble`**（见下） | `/components/<slug>` 展示页 |

**两行文案的含义（别搞反）**：

| 卡片 | 第一行 | 第二行 |
|---|---|---|
| 官网卡 | 站点 `name`（盖世游戏） | `官网` |
| 复刻案例卡 | **站点 `name`（盖世游戏）** | **案例 `label`（兼容动画 / 玩家评价 / 首屏背景 / 整屏滚动）** |
| 自有 demo 卡 | demo `label`（代码雨 / 占位图墙） | demo `short`（Canvas 字符雨 / Picsum 随机画廊） |
| 组件卡 | 组件 `label`（光泽泡泡） | 组件 `short`（纯 CSS 光泽球） |

「第一行是站点名」**只对复刻站点的案例生效**：同一站点的官网卡和案例卡共享第一行，靠第二行区分。自有 demo 与组件都没有站点归属，第一行用自己名称，第二行用极简描述。因此 `sites.js` 的 `cases` 里**没有 `short` 字段**，`label` 就是卡片第二行。

分类文案**只放在分区标题**，不要写「复刻」「自有案例」「站点 → 案例」这类直白解释；hero 文案侧重效果与感受（「让细节，动起来」），不解释项目结构。logo 放大后与 hero 描述左右分栏，靠 `py-14 / py-20 md:gap-20` 留呼吸间隙。

hero 的字标与大标题共用同一条渐变 `linear-gradient(100deg,#f4ffd0 0%,#d2ff30 52%,#7ee8c8 100%)`，必须配 `bg-clip-text text-transparent [-webkit-background-clip:text] [background-image:...]`（UnoCSS 下 `bg-[linear-gradient(...)]` 会被当成 background-color，别用）。字标 `tracking-[.02em]`、大标题 `tracking-[.08em]`，比常规排版松一档；改色调只改这一条渐变的三个色标。

## 固定比例（最重要）

| 项 | 值 |
|---|---|
| 封面尺寸 | **800 × 500** |
| 比例 | **8:5 = 1.6**（即 16:10） |
| 封面 `aspect-ratio` | `8 / 5`（三种封面形态都锁这个） |
| 图片封面 `object-fit` | `cover`（容器同比例，实际不裁切） |

**比例全站固定，不要改。** 封面截图一律压成 800×500（见 `cover-capture` skill）。封面是宽图，卡片若用 1:1 方形会裁切或留大片空白——必须用 8:5。若真要改比例，必须**同时**改 `CaseCard.vue` 的 aspect 类（三处）与 `cover-capture` 的规格表，否则样式会崩。

## cover 三态（图片 / 文字 / 空）

`item.cover` 是字符串，`CaseCard.vue` 用 `coverKind` computed 判定，三路渲染，**三种都保持同样的 8:5 圆角块 + 阴影**：

| 值 | 判定 | 渲染 |
|---|---|---|
| 图片路径 | 以 `/` 或 `http(s)://` 开头，或带 `.webp/.png/.jpg/.gif/.svg/.avif` 后缀 | `<img loading="lazy" object-cover>` |
| 文字 | 其它非空字符串 | 深底 + 双色柔光的容器，居中放**渐变文字** |
| 空 | `''` / 不传 | 深底 + 双色柔光的纯占位块，无文字 |

判定规则写在组件里（正则），不要在数据里加 `coverType` 之类的冗余字段。文字封面：底色 `#0e0f16`，`[background-image:...]` 双径向柔光取 `--h`/`--h2`（26% / 20%），文字用 hero 同款渐变 + `bg-clip-text text-transparent`，`text-[clamp(20px,2.6vw,28px)] font-semibold tracking-[.08em]`，`px-6` 留边。空占位柔光更淡（20% / 15%）、不放文字也不放「待补」图标。

目前 009 用文字封面 `cover: 'Bubble'`（`app/data/components.js`）；008 的多屏 demo 用文字封面 `cover: 'CSS 图案'`（`app/data/demos.js`）；整屏滚动案例也是文字封面 `cover: '整屏滚动'`（`app/data/sites.js`）。想留空把值改回 `''` 即可，图片封面补齐后直接换成 `'/covers/...'` 路径，组件代码不用动。

## 卡片结构

外观与内容分两层：**`AppSiteTile` 管瓷砖外观与链接元素，`AppCaseCard` 管卡片内容**。

`AppSiteTile`（`app/components/app/SiteTile.vue`）props：`to`（必填）、`external`（外链走 `<a target="_blank" rel="noopener noreferrer">`，否则 `NuxtLink`）、`hue`（`[色1, 色2]`，落到 `--h` / `--h2`）；额外属性（如 `aria-label`）透传给根元素。内容用默认插槽塞进去：

```html
<AppSiteTile :to="item.to" :external="item.external" :hue="item.hue" :aria-label="`查看 ${label}`">
  <img v-if="coverKind === 'image'" ...>          <!-- 8:5 图片封面 -->
  <div v-else-if="coverKind === 'text'" ...>       <!-- 8:5 文字封面 -->
  <div v-else ...>                                <!-- 8:5 柔光占位 -->
  <div class="relative z-4 flex items-start gap-2 px-[5px] py-4">   <!-- 两行信息条，在封面下方 -->
    <b>001</b>
    <div>
      <p>名称 + ArrowUpRight（仅官网卡）</p>
      <p class="mt-[5px] text-white/40">极简描述</p>
    </div>
  </div>
</AppSiteTile>
```

`AppSiteTile` 的 scoped `.tile` 样式（**不再是 UnoCSS shortcut**）：

- **光晕舞台边**：`padding: 14px 14px 0`，底色 `#0e0f16`，双径向渐变取 `--h` / `--h2`（**16% / 11%**，弱到只在边角透一点色），`border-radius: 18px`，`overflow: hidden`，`inset` 白色 8% 描边
- **hover 光晕**：`.tile::before` 伪元素，`opacity 0 → 1`，`mix-blend-mode: screen`，`.7s cubic-bezier(.22,1,.36,1)` 缓动；渐变强度 **9%**（`radial-gradient(58% 48% at 50% 46%)`）；伪元素必须写 `content: ''` 才会生成盒子（见踩坑表）

`AppCaseCard` 内部（`app/components/app/CaseCard.vue`）props：`item`、`index`：

- **第一行**：`00x`（等宽字体 `text-[10px] text-white/50`）+ 名称（`12.5px text-white/85`），名称与描述左对齐（用 flex 的 `b` + 右侧 `div`，不要各自写死 padding）
- **第二行**：`short` 字段，**极简**，`11px text-white/40`，比第一行弱一档；`mt-[5px]` 留一点点间隙，不叠在第一行上
- 官网卡右上角带 `ArrowUpRight` lucide 图标提示外链（图标规范见 `icons`）
- 数据字段：复刻案例 `sites.js` 的 `label`（→ 卡片 `short`）/ `cover` / `hue`；自有 `demos.js` 的 `label` / `short` / `cover`；组件 `components.js` 的 `label` / `short` / `cover` / `hue` / `to`；官网卡由 `index.vue` 就地组装（`label: s.name`, `short: '官网'`, `external: true`）

配色 `hue: [色1, 色2]` 在每个条目里各自配，绑到 `--h` / `--h2`。

## hover 效果（克制）

只保留两个反馈，**完全对齐参考站**：

- 光晕增强：`AppSiteTile` 的 `.tile::before` 伪元素 `opacity 0 → 1`，`mix-blend-mode: screen`，`.7s cubic-bezier(.22,1,.36,1)` 缓动，**渐变只给 9%**——`screen` 混合是叠在封面上面的，强度一高就把照片洗白（30%+ 时封面区亮度会涨 10 以上，看着发灰）
- 标题变亮：第一行 `p` 用 `group-hover:text-white`（`group` 类由 `.tile` 提供）

**禁止**：卡片上浮（`translateY`）、荧光绿描边、封面缩放。这些是早期自己加的，视觉廉价，用户明确否掉过。

## 踩坑记录

| 现象 | 原因 | 正确做法 |
|---|---|---|
| 封面被裁切 / 下方大片空白 | 方形 1:1 卡片塞宽图 | 封面用 8:5，三态都一样 |
| 信息条压在封面上 | cap 用了绝对定位浮在图上 | cap 走文档流，放在封面下方 |
| 描述行与名称不对齐 | 两行各自写 padding 猜编号宽度 | `flex items-start gap-2`，编号一列、两行文本一个 div |
| hover 难看 | 自己加了上浮 + 绿框 + 缩放 | 只做光晕 + 标题变亮 |
| 截图脚本卡住 | 无头 Chrome 截 localhost 被 HMR 长连接挂住 | 外链官网用 `--screenshot`；本地案例用 CDP 截 `?full=1`（见 `cover-capture`） |
| 封面里带着 nav | 截了默认路由 | 截 `?full=1` 全屏视图，纯舞台无外壳 |
| 内页顶部内容被导航盖住 | nav 是 `fixed` 不占文档流，页面各自补 padding 易漏 | 页面根容器加 `pt-nav`（= `--nav-h`，见 `fullscreen-view`） |
| 案例封面里出现大标题 | 复刻时把原站标题一起搬了 | 案例舞台只留主体并居中（见 `case-stage`） |
| `cover` 留空时卡片破图 / 塌高 | `<img :src="">` 会请求当前页且尺寸丢失 | `coverKind === 'empty'` 切到 8:5 占位 div |
| 文字被当成图片路径 | 判定只看「有没有值」 | 用正则区分路径/后缀与纯文字，`coverKind` 三路渲染 |
| 点导航锚点滚不到顶部 | 文档高度不足，最后一组滚到底仍停在视口中间 | `<main>` 留 `pb-[45vh]` 滚动余量；section 加 `scroll-mt-[72px]` |
| 锚点标题被 nav 盖住 | `fixed` nav 56px 不占文档流 | `scrollBehavior` 的 `top: 72` + section `scroll-mt-[72px]` 双保险 |
| 分组后编号从 001 重新开始 | 每组单独 `v-for` 用局部 `index` | `withNo()` 预置全局 `no`，传 `:index="item.no - 1"` |
| hover 光晕不出现 | `::before` 缺 `content`，伪元素根本不生成盒子 | 伪元素写 `content: ''`（或 `content: var(--un-content)`） |
| 复杂外观不好维护 | 把几十条样式堆进 UnoCSS shortcut | 抽成组件 + scoped 样式（`AppSiteTile`），shortcut 只留短工具类 |
| hover 时照片发灰发白 | hover 光晕是 `screen` 混合叠在封面上，渐变给到 30%+ 就把画面洗掉 | 渐变强度压到 9% 以内，静态底色柔光也压到 15% 左右 |

## 验收

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/
# UnoCSS 生成的 CSS 里确认 8:5 封面类存在（卡片外观已抽成组件，不再有 site-tile shortcut）
curl -s http://localhost:3000/_nuxt/__uno.css | grep -o "aspect-\[8/5\]" | sort -u
# 组件已注册
grep -E "AppSiteTile|AppCaseCard" .nuxt/components.d.ts
```

应为 `200` 且匹配到 `aspect-[8/5]`；目视确认三组标题（编号/中文/英文/细线/数量）、编号 001–009 连续、图片/文字/空三态封面、官网卡为外链。再用 CDP 点导航三项，确认平滑滚动到对应 section 且标题不被 nav 遮挡（脚本见 `fullscreen-view` 验收思路）。
