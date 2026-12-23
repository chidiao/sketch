---
name: component-layout
description: sketch 项目 app/components 的目录分层与组件分类约定。新增组件、决定组件放哪里、或不清楚自动导入的组件名前缀时使用。
---

# 组件目录分层

所有组件都放 `app/components/`，遵循 Nuxt 的自动导入规范；**区分靠子目录**，不靠文件名前缀，也不靠额外注册配置。两条划分轴：`app` / `common` 按用途分，`gamehub` / `demos` 按案例组（站点 slug）分。

```
app/components/
├── app/                项目自身调用（依赖 Sketch 数据/品牌，不作展示案例）
│   ├── case/             # 案例卡片、外壳与拆解文档 wrapper
│   │   ├── Card.vue
│   │   ├── Shell.vue
│   │   └── Study.vue
│   ├── code/             # 站点级代码块
│   │   ├── Block.vue
│   │   └── BlockWindow.vue
│   ├── GitHubMark.vue
│   └── site/            # 导航与站点卡片
│       ├── Nav.vue
│       └── Tile.vue
├── common/             通用可复用 / 展示型组件（新增「组件」分类的落位）
│   └── bubble/         多文件组件各占一个目录（目录小写，见 component-naming）
│       ├── index.vue
│       └── bubble.css
├── gamehub/            优秀案例组 · 盖世游戏
│   ├── CompatPanel.vue
│   ├── HeroPanel.vue
│   ├── ReviewsPanel.vue
│   └── ScrollStage.vue
└── demos/              自有 demo 案例组
    ├── CodeRain.vue
    ├── CssPatterns.vue
    └── PicsumWall.vue
```

## 判定标准

| 子目录 | 定位 | 依赖 | 有无详情页 |
|---|---|---|---|
| `app/` | 项目组件：站点自身 UI 与结构件 | 可依赖 `sites.js` / `demos.js`、品牌色、首页数据结构 | 无，不进首页 grid |
| `common/` | 通用 / 展示型组件：新增「组件」分类 | 不依赖项目任何数据，靠 props / CSS 变量对外协议 | 后续由详情页展示 |
| `<站点 slug>/` | 复刻案例组：按站点把整组组件归到一起 | 优先沿用原站素材与 CSS | 无详情页，由案例页渲染 |
| `demos/` | 自有 demo 案例组 | 无原站素材 | 无详情页，由案例页渲染 |

后续按同一模式扩 `components/<组名>/` 即可，不用改划分规则。组名与 `sites.js` 的 slug 对齐（现为 `gamehub`，不用厂商名 `xiaoji`，粒度过大）。

代码块属于项目自身的展示基础设施，放在 `app/components/app/code/`：`Block.vue` 自动导入为 `<AppCodeBlock />`，`BlockWindow.vue` 为 `<AppCodeBlockWindow />`。两者使用 Shiki 预渲染，供案例、demo 和组件详情页复用；用法见 `case-stage`。

**不要往 `app/components/` 根目录直接放 .vue**：根目录平铺会丢掉分类信息。

**命名与目录粒度**（大小写、单文件平铺 / 多文件建目录 / 需分类分组、自动导入名推导）由 `component-naming` 统一约束，适用于整个 `app/components/`，本文只讲「放哪个分类」。要点：目录名小写 / kebab-case，SFC 文件名 PascalCase；单文件平铺 `<Name>.vue`，多文件才建 `<name>/` + `index.vue`（如 `common/bubble/`）。Nuxt 会把 `index.vue` 命名为**目录名 + 上层分类前缀**：`components/common/bubble/index.vue` → `<CommonBubble />`，与单文件写法同名，加目录不影响调用方。

## 自动导入

Nuxt 默认按子目录生成带前缀的自动导入名；不配置 `components.dirs` 或 `pathPrefix: false`。完整命名表见 [component-naming](/skills/component-naming/skill)。

## 与案例舞台的边界

- `gamehub/` 与 `demos/` 下的组件是**案例主体**：满屏、居中、无标题，受 `case-stage` 约束，走 `?full=1` 全屏视图与 `cover-capture` 封面链路。
- `common/` 下的组件是**局部可复用件**（如 `Bubble` 的 `.bubble-stage` 只是带背景的 flex 容器），不占满视口、不受 `case-stage` 约束。它的展示页是**内容页**（标题 + 说明 + 多个预览 + Props），走 `/components/<slug>`，不进全屏视图（见 `fullscreen-view`）。
- 组件卡当前使用文字封面；图片、文字和空三态由 `AppCaseCard` 渲染（见 `home-card`）。
- `app/` 下的组件是站点外壳的一部分，不算案例内容。

案例页仍只负责引用组件 + `useHead`（外壳外链用 `definePageMeta({ shellLinks })` 声明），外壳由 layout 提供；展示页自己写内容，但外壳依旧由 layout 提供（见 `fullscreen-view`）。

**layout 只做编排，不堆内容**：`layouts/default.vue` 现在只有三件事——渲染 `<AppSiteNav />`、渲染 `<AppCaseShell :show-shell="showShell" :full="isFull" />`、`<slot />`（顶部占位由 `:root` 的 `--nav-h` 决定，见 `fullscreen-view`）。导航栏、案例外壳各自的样式与交互都住在 `app/components/app/` 的组件里，layout 不再内联 header 结构，也不再决定页面的顶部占位与高度——那由页面自己用 `pt-nav`（另有 `pt-nav-2` / `-pt-nav-2` 增减）与 `min-h-[calc(100vh_-_var(--nav-h))]` 声明，见 `fullscreen-view`。

## 首个展示型组件：Bubble

`Bubble` 放在 `app/components/common/bubble/`，由 `index.vue` 和 `bubble.css` 组成；组件用运行时 props 与 CSS 变量定义对外协议。

展示页 `app/pages/components/bubble.vue`：标题 + 一句话说明、两个预览（默认七色 / 自定义尺寸配色）、极简 Props 三行。用自动导入名 `<CommonBubble />` 直接调用，不写 import —— 静态标签是编译期解析，与运行时 `resolveComponent` 的风险无关。

对外协议不变：

| prop | 默认 | 说明 |
|---|---|---|
| `size` | 160 | 泡泡直径 px，落到 `--bubble-size` |
| `gap` | 28 | 间距 px，落到 `--bubble-gap` |
| `colors` | 七色数组 | `{ name, value }[]`，`value` 落到 `--bubble-color` |

纯净 CSS 光泽球：`inset` 阴影 + 伪元素高光，靠 CSS 变量传参，不依赖 UnoCSS 工具类。调用示例：

```vue
<CommonBubble :size="96" :gap="20" :colors="[{ name: '青', value: '#0ea5e9' }]" />
```

## 加新组件

1. 按判定标准选子目录；多文件就再建一层 `<组件名>/`，入口 `index.vue`，附带文件同目录（组件内 `import './xxx.css'`）。
2. 模板里用带目录前缀的自动导入名（`index.vue` 用目录名）；显式 import 则写完整路径。
3. 是复刻/自有案例主体 → 补 `sites.js` / `demos.js`、案例页、封面（见 `cover-capture`）。是展示型 → 落 `common/<名字>/`，补 `app/data/components.js` 一条、建 `app/pages/components/<slug>.vue` 展示页。
4. 更新本清单与 `home-card` / `icons` 的现状清单。

## 踩坑

| 现象 | 原因 | 正确做法 |
|---|---|---|
| 迁移子目录后案例页空白 / 500 | 自动导入名变成带前缀，`<CompatPanel />` 解析不到 | 改用 `<GamehubCompatPanel />` 等带前缀名；可查 `.nuxt/components.d.ts` 确认 |
| 显式 import 报模块不存在 | 路径仍写 `~/components/GitHubMark.vue` | 补全子目录 `~/components/app/GitHubMark.vue` |
| 想去掉前缀配 `pathPrefix:false` | 会抹掉子目录带来的区分，与「遵循 Nuxt 规范」相悖 | 接受前缀，前缀就是分类标识 |
| 组名想用 `xiaoji` | 与 `sites.js` slug、`/gamehub/*` 路由、`public/covers/gamehub/` 不同名 | 组名跟站点 slug 走；真有多个 xiaoji 站点再升一层 |
| 多文件组件散在分类目录里 | `Xxx.vue` 与 `Xxx.css` 平铺，多了分不清归属 | 建 `<组件名>/` 子目录放 `index.vue` + 附带文件；Nuxt 命名仍是 `<分类><组件名>` |
| 复杂外观写成 UnoCSS shortcut | shortcut 是扁平字符串，几十条声明堆在一起无法维护，还容易触发 UnoCSS 优先级问题 | 抽成组件 + scoped 样式（首页瓷砖外观由 `<AppSiteTile />` 提供） |

## 验收

```bash
grep -E 'app/components/(app|common|gamehub|demos)/' .nuxt/components.d.ts | head
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/components/bubble
curl -s -o /dev/null -w "%{http_code}\n" "http://localhost:3000/components/bubble?full=1"   # 200 但仍是内容页
```

应能看到 `AppCaseCard` / `CommonBubble` / `Gamehub*` / `DemosCodeRain` / `DemosPicsumWall` / `DemosCssPatterns` 等声明；首页、6 个案例页、组件展示页均 `200`。组件展示页是内容页，不提供「进入全屏」入口（但 `?full=1` 仍会隐藏导航栏）。
