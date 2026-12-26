---
name: components
description: Sketch 项目 app/components 的唯一规范：页面路由决定组件归属、同页组件数决定建不建目录、路径决定命名与自动导入名。新增组件、决定放哪、纠结建不建文件夹、组件名对不上时使用。
---

# 组件归属与命名

**路由决定归属，同页组件数决定建不建目录，路径决定自动导入名。** 本文是 `app/components/` 的唯一事实来源；不配 `components.dirs`、不配 `pathPrefix: false`，区分靠子目录。案例舞台与全屏视图另见 `case-stage`、`fullscreen-view`。

## 一、路由 → 组件速查

| 页面路由 | 组件位置 | 自动导入名 |
|---|---|---|
| `/<站点>/<案例>`（单组件） | `app/components/<站点>/<Slug>.vue` | `<站点><Slug>` |
| `/<站点>/<案例>`（同页多组件） | `app/components/<站点>/<slug>/index.vue` + 同目录其他组件 | `<站点><Slug>`、`<站点><Slug><Name>` |
| `/demos/<slug>` | `app/components/demos/<Slug>.vue` 或 `demos/<slug>/` | `<Demos... />` |
| `/components/<slug>` | `app/components/ui/<Slug>.vue` 或 `ui/<slug>/` | `<Ui... />` |
| `/play/<预设>` | `app/components/play/<预设>.vue` | `<Play<预设>>` |
| `/play`（索引预设） | `app/components/play/index.vue` | `<Play />` |
| `/projects/<slug>`（预留，待收录） | `app/components/projects/<Slug>.vue` 或 `projects/<slug>/` | `<Projects... />` |
| 无对应页面的站点 UI | `app/components/app/`、`app/components/common/` | `<App... />`、`<Common... />` |

页面写成 `app/pages/<组>/<slug>.vue` 还是 `<slug>/index.vue` 等价，组件归属不变。组名与 `sites.ts` 的 id 对齐（现为 `gamehub`，不用厂商名 `xiaoji`）。**不要往 `app/components/` 根目录直接放 `.vue`**：会丢分类信息、拿不到前缀。

## 二、建不建目录：只看同页组件数

| 情况 | 做法 | 现例 |
|---|---|---|
| **案例/demo 页只有一个组件** | **可以不建目录**，平铺在组目录下 `<Slug>.vue` | `gamehub/HeroPanel.vue`、`demos/CodeRain.vue` |
| **同页有两个及以上组件**（主案例 + 简化版、对照实现等） | **建与路由末段同名的小写目录** `<组>/<slug>/`，主组件固定 `index.vue`，其余以差异名平铺同目录；若同页是多个并列案例、没有「以目录名命名」的主组件，则全部用差异名平铺 | `gamehub/timeline/Compat.vue` + `Import.vue` + `Simple.vue` → `<GamehubTimelineCompat />`、`<GamehubTimelineImport />`、`<GamehubTimelineSimple />` |
| 单个组件带附属资源或维护文档 | 在前缀组内再建 `<name>/` 小写目录，主 SFC 用 `index.vue`，资源同目录（组件内 `import './xxx.css'`） | `ui/bubble/index.vue` + `bubble.css`、`app/case/shell/index.vue` + `index.md` |
| 多个组件共享公共前缀 | 建小写分组目录，文件名只写差异部分 | `app/case/Card.vue` → `<AppCaseCard />` |
| 只分组但不想改组件名 | 子目录用括号 `(name)`，Nuxt 跳过该段 | `demos/(shared)/Xxx.vue` → `<DemosXxx />` |

判定顺序：先按页面路由定组与主干 → 同页多组件才建 `<slug>/` 页目录 → 组内按公共前缀分组 → 单组件真的带资源或维护文档才再建 `<name>/`。**不要为"整齐"给每个组件套壳**；Vue 风格指南也不推荐按父组件名层层嵌套子目录。

同页组件必须全部收在该页目录里，不留在组目录与其他案例混放。目录内 `index.md` 可记录复杂组件的内部维护约定（不属于 Nuxt Content 页面）；**不要主动新建组件维护文档**，用户明确要求或确认后才写，已存在的随组件变更同步维护。

## 三、站点级分层：`app/`、`common/`、`ui/`

| 目录 | 定位 | 依赖 | 对应页面 |
|---|---|---|---|
| `app/` | 站点外壳、结构性组件与展示基础设施 | 可依赖 `cases.ts` / `sites.ts`、品牌色、首页数据 | 无，不进首页 grid |
| `common/` | 站点内更底层的通用可复用件，按级别与 `app/` 区分（暂定，当前为空） | 靠 props / CSS 变量对外协议 | 无 |
| `ui/` | `/components/*` 展示型组件 | 不依赖站点案例数据，靠 props / CSS 变量对外协议 | `/components/<slug>` 内容页 |
| `<站点 slug>/`、`demos/` | 复刻案例与自有 demo 主体 | 复刻优先沿用原站素材与 CSS；demo 无原站素材 | `/<站点>/<案例>`、`/demos/<slug>` |

- `ui` 是 `/components/<slug>` 的别名，避开 `components/components`，也和站点级 `app/`、`common/` 区分开；URL 保留 `/components/...` 不动。现例：`/components/bubble` → `ui/bubble/index.vue` + `bubble.css`，页面用 `<UiBubble />`。
- **例外**：若 `/components/*` 展示的是站点级复用基础设施（如 `/components/code-window` 展示 `AppCodeBlock`），组件仍留在 `app/code-block/`，不迁进 `ui/`。
- `app/` 与 `common/` 仅按级别区分；`<站点 slug>/`、`demos/` 下的组件是案例主体（满屏、居中、无标题，受 `case-stage` 约束，走 `?full=1` 与 `cover-capture`）；`ui/` 下是局部可复用件，不受 `case-stage` 约束，其展示页是内容页，不进全屏视图（见 `fullscreen-view`）。
- `play/` 下的组件是 `/play` 随笔场的预设主体（默认空白画布，见 `play` skill）；随笔场有自己的布局 `app/layouts/play.vue`（无导航栏），不走默认 layout。
- 代码展示统一用 `app/components/app/code-block/index.vue`（`<AppCodeBlock />`，Shiki 预渲染），供案例、demo 与组件详情页复用；页面传完整有效代码片段，不要手写 Shiki HTML。`index.vue` 只 `import Window from './Window.vue'` 并以 `v-bind="$attrs"` 透传，不声明/逐个转发 props；将来要支持多外观时再把这一行换成映射切换。当前 `codeTheme` 是 Shiki 语法配色主题（默认 `'github-dark'`），用于 `Window.vue`。

## 四、命名与自动导入

依据 Nuxt 4 官方组件名规则（路径目录 + 文件名，重复段去重）与 Vue 风格指南（SFC 文件名大小写）：

| 对象 | 规则 | 示例 |
|---|---|---|
| 目录名（分类、页目录、组件目录） | **小写 / kebab-case** | `app/`、`gamehub/timeline/`、`ui/bubble/` |
| 单文件组件 | **PascalCase** | `CodeRain.vue`、`Simple.vue` |
| 多文件 / 页目录主组件 | 固定 `index.vue`，用目录名作组件名 | `ui/bubble/index.vue` → `<UiBubble />` |
| 附带的 css / 图片 / 逻辑文件 | 小写 / kebab-case，与目录名一致 | `bubble/bubble.css` |

- 自动导入名 = 路径各段 pascalize 后拼接、相邻重复段去重：`gamehub/timeline/Compat.vue` → `<GamehubTimelineCompat />`；`app/site/Nav.vue` → `<AppSiteNav />`；`app/GitHubMark.vue` → `<AppGitHubMark />`；`ui/bubble/index.vue` → `<UiBubble />`。目录大小写不进组件名（Nuxt 自动 pascalize）。
- 模板里用带前缀的静态标签（编译期解析）；动态组件用 `resolveComponent('UiBubble')` 或 `import { UiBubble } from '#components'`，名字必须是字面量字符串；显式 import 写完整路径（此时局部名不带前缀）。
- 组件同目录可放 `.ts` hook（如 `app/case/snap-deck/useSnapDeck.ts`）；`nuxt.config.ts` 的 `components:extend` hook 过滤非 `.vue` 文件，避免 hook 被扫成自动导入组件。
- 移动、改名或迁移子目录后，查 `.nuxt/components.d.ts`（含 `Lazy*` 版本）确认新名，并同步改页面中所有带前缀的标签。

## 五、当前目录树（唯一清单）

```
app/components/
├── app/                     # 站点自身 UI 与结构件
│   ├── case/
│   │   ├── Card.vue         # <AppCaseCard />
│   │   ├── Study.vue        # <AppCaseStudy />
│   │   ├── shell/
│   │   │   ├── index.vue    # <AppCaseShell />（同目录 index.md 为维护文档）
│   │   │   └── index.md
│   │   └── snap-deck/       # 一屏一案例的整屏翻页容器 + 同目录独立 hook
│   │       ├── index.vue    # <AppCaseSnapDeck />
│   │       ├── Screen.vue   # <AppCaseSnapDeckScreen />
│   │       └── useSnapDeck.ts
│   ├── code-block/          # 代码展示块（index 透传，后期可扩展多外观）
│   │   ├── index.vue        # <AppCodeBlock />（入口，透传给 Window）
│   │   └── Window.vue       # <AppCodeBlockWindow />（窗口外观实现）
│   ├── play/                # /play 随笔场的页面外壳（对应 /play/**）
│   │   └── shell/
│   │       └── index.vue    # <AppPlayShell />（悬浮按钮组：预设 / 背景 / 返回主页）
│   ├── site/
│   │   ├── Nav.vue          # <AppSiteNav />
│   │   └── Tile.vue         # <AppSiteTile />
│   └── GitHubMark.vue       # <AppGitHubMark />
├── common/                  # 站点底层通用件（暂定，当前为空）
├── ui/                      # /components/* 展示型组件
│   └── bubble/
│       ├── index.vue        # <UiBubble />
│       └── bubble.css
├── play/                    # /play 随笔场舞台（对应 /play/**，见 play skill）
│   ├── index.vue            # <Play />（整屏画布 + 插槽）
│   └── cover.vue            # <PlayCover />（800×500 画幅 + 主体插槽 + background prop 覆盖背景）
├── gamehub/                 # 复刻案例组（对应 /gamehub/*）
│   ├── timeline/            # 同页三案例，独占页目录；各自独立实现
│   │   ├── Compat.vue       # <GamehubTimelineCompat />
│   │   ├── Import.vue       # <GamehubTimelineImport />
│   │   └── Simple.vue       # <GamehubTimelineSimple />
│   ├── svg/                 # 同页两案例，独占页目录；各自独立实现
│   │   ├── Trace.vue        # <GamehubSvgTrace />
│   │   └── Dimensity.vue    # <GamehubSvgDimensity />
│   ├── HeroPanel.vue        # <GamehubHeroPanel />（单组件平铺）
│   ├── ReviewsPanel.vue     # <GamehubReviewsPanel />
│   └── ScrollStage.vue      # <GamehubScrollStage />
├── demos/                   # 自有 demo 案例组（对应 /demos/*）
│   ├── CodeRain.vue         # <DemosCodeRain />
│   ├── CssBackground.vue    # <DemosCssBackground />
│   └── PicsumWall.vue       # <DemosPicsumWall />
└── projects/                # 真实项目模块（预留，对应 /projects/*，待收录）
```

## 六、加新组件流程

1. 由页面路由定归属与主干名，按第二节判定建不建目录。
2. 创建 `.vue`：单组件平铺 `<Name>.vue`；同页多组件 `<slug>/index.vue` + 同目录其他组件；带资源则 `<name>/index.vue` + 小写资源文件。
3. 页面用带前缀的静态标签引用；移动或改名后查 `.nuxt/components.d.ts`。
4. 案例主体补 `app/data/cases.ts`（对应 `category` 与 `siteId`）、案例页与封面（见 `cover-capture`）；展示型同样补 `cases.ts` 与 `/components/<slug>.vue` 展示页。
5. **只更新本目录树这一处清单**，再查页面状态码；涉及名称时同步 `home-card` / `icons` 的具体引用。

## 七、踩坑

| 现象 | 原因 | 正确做法 |
|---|---|---|
| 组件页空白 / 500 | 迁移子目录后自动导入名带前缀，旧标签解析不到 | 查 `.nuxt/components.d.ts`，改用 `<GamehubTimelineCompat />` 等新名 |
| 单文件组件套了 `Xxx/index.vue` | 误以为"组件都该有目录" | 只有一个 `.vue` 就平铺；同页多组件或带资源才建目录 |
| 同页多个案例散落在组目录 | 只按站点建目录，没建页目录 | 建 `<组>/<slug>/`：主组件 `index.vue`、其余同目录 |
| 目录大小写混用（`bubble/` 与 `Bubble/`） | 把 SFC PascalCase 误套到文件夹 | 目录一律小写 / kebab-case，Nuxt 组件名不变 |
| Windows 上 `mv Bubble bubble` 无效果 | NTFS 大小写不敏感 | 经临时名中转：`mv Bubble _tmp && mv _tmp bubble` |
| css 改名后样式丢失 | `index.vue` 的 import 还是旧路径 | 同步改 `import './<name>.css'` |
| 同目录 `.ts` hook 出现在 `components.d.ts` | Nuxt 默认扫描 `components/` 下受支持扩展名 | 保留 `nuxt.config.ts` 的 `components:extend` 过滤（仅 `.vue` 注册） |
| 想配 `pathPrefix: false` 去掉前缀 | 抹掉子目录带来的分类区分 | 接受前缀，前缀就是分类标识 |
| 分组却改了组件名 | 普通子目录会进前缀 | 只想分组就用括号目录 `(name)` |
| 组名想用 `xiaoji` | 与 `sites.ts` id、`/gamehub/*`、`public/covers/gamehub/` 不同名 | 组名跟站点 id 走 |
| 显式 import 报模块不存在 | 路径仍写 `~/components/GitHubMark.vue` | 补全子目录 `~/components/app/GitHubMark.vue` |
| 复杂外观写成 UnoCSS shortcut | 扁平字符串堆几十条声明，难维护且易触发优先级问题 | 抽成组件 + scoped 样式（首页瓷砖由 `<AppSiteTile />` 提供） |

## 八、验收

```bash
find app/pages app/components -type f | sort          # 目录树应与第五节一致
grep -E 'AppCaseSnapDeck|UiBubble|GamehubTimeline' .nuxt/components.d.ts
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/gamehub/timeline
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/components/bubble
```

组件声明与目录树一致、无残留旧标签、相关页面均 `200`。
