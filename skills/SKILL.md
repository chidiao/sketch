---
name: sketch-overview
description: sketch 项目的根入口与规范总览。新会话或新任务开始先读本文件；含 skill 目录索引、项目速览、核心约定速查、常见任务入口与环境验证方式。
---

# Sketch · 规范总览

**新会话 / 新任务先读这里。** 本文件只做索引和速查，不重复各子 skill 的细节：先看清项目结构，再按任务跳到对应规范，改完把结论同步回文档。

Sketch 把欣赏的界面拆开，再亲手搭一遍；既收复刻代码，也收拆解笔记。GitHub：`https://github.com/chidiao/sketch`。

## 一、Skill 目录

按「要做什么」选，不按文件名猜。在线路径可直接点开，文件路径用于本地编辑。

| Skill（在线） | 本地文件（`skills/` 下） | 管什么 / 什么时候读 |
|---|---|---|
| **sketch-overview**（本文） | `SKILL.md` | 根入口与总览，新会话起点；在线 `/skills/skill` |
| [component-layout](/skills/component-layout/skill) | `component-layout/SKILL.md` | `app/components/` 目录分层（放哪个分类）；决定组件归属、职责边界 |
| [component-naming](/skills/component-naming/skill) | `component-naming/SKILL.md` | 全 components 命名与目录粒度：目录小写 / SFC 文件名 PascalCase、单文件平铺 / 多文件或需分类才建目录、自动导入名推导 |
| [home-card](/skills/home-card/skill) | `home-card/SKILL.md` | 首页 grid 卡片固定设计（8:5、间距、两行文案、hover、响应式） |
| [cover-capture](/skills/cover-capture/skill) | `cover-capture/SKILL.md` | 封面截图与压缩、一键脚本、`--video-time` 精确帧 |
| [fullscreen-view](/skills/fullscreen-view/skill) | `fullscreen-view/SKILL.md` | 全屏视图 `?full=1`、nav 毛玻璃与小屏折叠、案例外壳 idle 显隐 |
| [case-stage](/skills/case-stage/skill) | `case-stage/SKILL.md` | 案例页纯舞台：无标题、只留主体、满屏居中 |
| [icons](/skills/icons/skill) | `icons/SKILL.md` | `@lucide/vue` 图标约定、品牌例外、折叠按钮图标过渡 |
| [render-mode](/skills/render-mode/skill) | `render-mode/SKILL.md` | 纯 SSG（nuxt generate + 预渲染）不做整站 SSR；将来 SSR 只走混合模式；构建/部署/query/数据时机 |

拆解笔记在 `docs/gamehub-compat.md`、`docs/gamehub-hero.md`、`docs/gamehub-scroll.md`（原站逆向结论，不属于规范）。

## 二、项目速览

**技术栈**：Nuxt 4（`srcDir: app/`）+ Vue 3 `<script setup>` + pnpm + UnoCSS（`presetWind4` + `presetTypography`）+ Nuxt Content v3 + `@lucide/vue` + `shiki`（代码高亮，供 `CommonCodeBlock` 用）。**渲染模式：纯 SSG（`nuxt generate` + `prerender.crawlLinks`），不做整站 SSR**（见 `render-mode`）。样式优先写 UnoCSS/Tailwind 工具类；原站复刻组件保留原有 CSS 与素材直链。

```
app/
├── app.vue                 # 内联脚本：全屏模式首绘前标记
├── layouts/                # default.vue（只做编排：nav + 案例外壳 + 页面区）
├── pages/                  # index、gamehub/*、demos/*、components/*、skills/*
├── components/             # app/ common/ gamehub/ demos/（见 component-layout）
├── data/                   # sites.js（站点→案例）、demos.js（自有案例）、components.js（组件条目）
└── assets/css/             # base.css → xiaoji.css（字体风格覆盖，方便换站）
skills/                     # 本文件 + 各子 skill（Nuxt Content 直接读）
public/covers/              # 800×500 WebP 封面
docs/                       # 原站拆解笔记
```

**三条内容线**：复刻是「站点 → 案例」两层（`sites.js`）；自有案例扁平一层（`demos.js`，靠 `kind` + `tags` 分类）；展示型组件是 `components.js` + `/components/<slug>` 详情页（`common/` 下的组件由详情页展示，详情页是内容页、不进全屏视图）。首页**按分类拆成三个 section**（案例 / 随笔 / 组件），各带设计感标题与锚点 `#cases` / `#demos` / `#components`，导航三项点击平滑滚动到锚点（`app/router.options.ts`）；卡片编号跨分区全局连续。

**路由**：`/` 首页 · `/gamehub` 站点页 · `/gamehub/{compat,reviews,hero,scroll}` 案例页 · `/demos/{code-rain,picsum,css-patterns}` · `/components/{bubble,code-window}` 组件详情页 · `/skills`（跳本文）· `/skills/<name>/skill` 文档页 · 案例页加 `?full=1` 为全屏版（隐藏导航栏，仅案例页生效）· `/gamehub-compat` 301 到 `/gamehub/compat`。

## 三、核心约定速查

| 约定 | 一句话 | 详见 |
|---|---|---|
| 渲染模式 | **纯 SSG**：`nuxt generate` 构建期预渲染全部路由、部署静态产物，不做整站 SSR；将来要 SSR 只走混合模式（`nuxt build` + `routeRules` 按路由），不是全量 | `render-mode` |
| 全屏视图 | 一份案例代码，URL 加 `?full=1` 即隐藏导航栏（投屏与封面截图）；nav 用 CSS 渐隐上滑（`opacity`/`transform`）、顶部占位随 `--nav-h` 同步收回；外壳统一在 layout，按钮组位置固定、新旧按钮交叉淡入淡出；页面 `definePageMeta({ shellLinks })` 可往按钮组追加外链，图标固定 `Link` | `fullscreen-view` |
| 案例舞台 | 案例页不放标题/说明，主体满屏水平垂直居中，两种视图几何一致 | `case-stage` |
| 整屏滚动 | Lenis 平滑滚动 + `lenis/snap` 的 lock 吸附，一次手势翻一屏；引擎抽到 `useSnapScroll` composable，根容器 `min-h-screen` 不加 `pt-nav`；DOM 手写 6 屏、配色落 CSS 类（scroll 每屏彩色光晕、css-patterns 首屏封面标题 + Shiki 代码） | `case-stage` |
| 组件分层 | 组件按 `app/common/<站点 slug>/demos/` 分子目录（放哪个分类）；`common/` 走 `/components/<slug>` 详情页 | `component-layout` |
| 组件命名 | 全 components：目录小写 / kebab-case、SFC 文件名 PascalCase；单文件平铺、多文件/需分类才建目录（小写目录 + `index.vue`）；自动导入名 = 路径前缀 + 文件名，括号目录 `(x)` 只分组不进名字 | `component-naming` |
| 首页卡片 | 三组 section + 标题/锚点；8:5 封面（`cover` 支持图片路径 / 文字 / 空三态）+ 双色光晕；第一行 `00x 名称`、第二行极简描述；hover 只光晕渐亮 + 标题变亮，禁止上浮/缩放 | `home-card` |
| 卡片文案 | 复刻案例第一行 = 站点名、第二行 = 案例名；官网卡 = 站点名 / 官网；自有 demo = 自身标题 / 极简描述 | `home-card` |
| 封面 | 800×500 WebP q80 <100KB，一案例一张，`capture.mjs` 截 `?full=1` 实拍，不复用缩略图；**有封面（图片或文字）就不更新也不提醒，只有空封面才补** | `cover-capture` |
| 图标 | 外壳一律 `@lucide/vue`；唯一内联 SVG 例外 `GitHubMark.vue`；复刻组件内部优先原站素材 | `icons` |
| 导航 | `fixed h-14` 毛玻璃；桌面横向、小屏汉堡按钮（disclosure button）；案例/随笔/组件指向首页锚点并平滑滚动，高亮跟随滚动分区（scroll spy + 点击锁定）；Skills 打开本文 | `fullscreen-view` |
| 导航占位 | 页面自己声明：根容器加 `pt-nav` 让位（另有 `pt-nav-2` / `-pt-nav-2` 增减）、内容区 `min-h-[calc(100vh_-_var(--nav-h))]`；`--nav-h` 在 `:root` 为 56px，全屏时 `html.is-full` 归零 | `fullscreen-view` |
| 注释 | 只留标题式短标签，不写实现原理/原因/机制说明 | 各 skill 的踩坑表 |
| 字体 | 站点风格写在 `xiaoji.css`，在 `base.css` 之后引用覆盖 | — |

## 四、常见任务入口

- **加复刻案例**：`sites.js` 的 cases 加一项 → `app/pages/<站点>/` 加页面（只放组件 + `useHead`）→ 封面为空的条目按 `cover-capture` 补（跑脚本前问用户）。
- **加自有 demo**：`demos.js` 加一项 → `app/pages/demos/` 加页面 → 封面为空则 `node skills/cover-capture/capture.mjs <slug>`（不想截图也可用文字封面，见 `home-card` 三态）。
- **加多屏滚屏 demo**：复制 `demos/CssPatterns.vue` 骨架（组件 `useTemplateRef` + `useSnapScroll`，DOM 手写 N 屏，双 `<style scoped>`：机制 / 内容分块）；要展示代码用 `<CommonCodeBlock :code="..." />`（Shiki 高亮，不手写 pre）；页面只放组件 + `useHead`，数据入 `demos.js`；详见 `case-stage` 的「整屏滚动舞台」。
- **加组件**：先按 `component-layout` 判定子目录；再按 `component-naming` 定名字与目录粒度（目录小写、SFC 文件名 PascalCase、单文件平铺、多文件才建 `<name>/` + `index.vue`，自动导入名带前缀如 `<GamehubXxx />`）；展示型组件再补 `components.js` 与 `app/pages/components/<slug>.vue` 详情页。
- **代码块组件**：`common/CodeBlock.vue`（`<CommonCodeBlock />`）为原基础款；`common/code-block/Window.vue`（`<CommonCodeBlockWindow />`）为窗口风格款，props 支持单块（code/filename）或 code group（tabs 数组），Shiki 构建期预渲染全部代码、切换只换显示。要尝试新 UI 风格就往 `common/code-block/` 加组件。
- **改封面**：`node skills/cover-capture/capture.mjs gamehub/hero --video-time 21 --wait 800`（视频类可精确帧）。**只有用户明确要求才跑**；已有封面（图片/文字）不主动更新，也不提醒「封面过期」。
- **给页面加外壳按钮**：页面 `definePageMeta({ shellLinks: [{ href, label }] })` 追加外链，外壳固定用 `Link` 图标渲染；「全屏展示」入口仍只给案例页，「返回主页」在普通/全屏两种视图都显示（见 `fullscreen-view`）。
- **改文档**：编辑 `skills/<name>/SKILL.md`，在线页与 sidebar 自动更新；改动涉及约定时同步本文与 README。

## 五、环境与验证

- 用户自己跑着 3000 端口 dev server（`pnpm dev`，脚本为 `nuxt dev --host`），**不要杀、不要占用**；配置改动会触发它重载。
- 路由验证：`curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/<path>`（主要路由 200，`/skills` 302）。
- 视觉/交互验证：系统 Chrome headless + CDP（`Page.navigate` / `Runtime.evaluate` / `Page.captureScreenshot` / 设备指标覆盖），无 Playwright；**截完务必结束 Chrome、删 `.tmp-*` 临时文件与调试端口**。
- 已知坑：UnoCSS 的 `bg-[linear-gradient(...)]` 会被编成 background-color，渐变文字用 `[background-image:...]` + `bg-clip-text text-transparent`；Content 的 `SKILL.md` 路径转小写为 `/skill`，查询要带 `/skills/` 前缀；Content 需 `better-sqlite3`；dev 的 HMR 长连接会让 `chrome --screenshot` 卡死，所以封面脚本走 CDP。

## 六、维护约定

代码改动后把结论写回对应子 skill（含踩坑表），涉及全局结构时同步本文；工作进展追加到 `.workbuddy/memory/YYYY-MM-DD.md`（append-only）。**规范以 `skills/*/SKILL.md` 为准**，README 只留简介。

封面：**有封面（图片或文字）就不更新、不替换、不提醒**；只有空封面（`cover: ''`）才是待补的缺口，可以问用户要不要截（见 `cover-capture` 第 0 节）。
