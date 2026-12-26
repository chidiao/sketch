---
name: sketch-overview
description: Sketch 项目规范入口。新会话先读这里，再按任务进入对应 skill。
---

# Sketch · 项目入口

这是项目速览与规范导航，也是 Nuxt Content 的站内文档来源。项目级协作约束见根目录 `AGENTS.md`；实现细节以对应子 skill 为准。

Sketch 收录界面复刻、交互 demo、展示型组件、真实项目模块摘录和拆解笔记。技术栈为 Nuxt 4、Vue 3、TypeScript、UnoCSS、Nuxt Content、Shiki 与 pnpm。生产构建是纯 SSG：`pnpm build` 运行 `nuxt generate`。

## 项目地图

- `app/pages/`：页面路由。案例可保持单文件；需要拆解文档时，按需采用 `app/pages/<组>/<slug>/index.vue` + `index.md`，不要求迁移其他案例。
- `app/layouts/`：`default.vue`（带导航的默认布局）与 `play.vue`（`/play` 随笔场，无导航）。
- `app/pages/play/`、`app/components/play/`：`/play` 随笔场的预设路由与预设主体，不进导航栏（见 [play](/skills/play/skill)）。
- `app/components/`：站点 UI、通用组件、复刻案例主体和 demo 主体。
- `app/data/`：`types.ts`（`Site` + 通用 `CaseItem`）、`sites.ts`（原站表，案例用 `siteId` 一对多关联）、`cases.ts`（四类条目统一数组，按 `category` 过滤）、`play.ts`（`/play` 预设注册表与封面主体清单）。
- `skills/`：项目约定，也是 Nuxt Content 的在线文档来源。
- `public/covers/`：首页封面素材。

## 按任务阅读

| 任务 | Skill |
|---|---|
| 页面与组件归属、目录分层、命名与自动导入名 | [components](/skills/components/skill) |
| 新增或调整首页卡片 | [home-card](/skills/home-card/skill) |
| 截取或处理封面 | [cover-capture](/skills/cover-capture/skill) |
| 案例舞台、多屏 demo、案例拆解文档 | [case-stage](/skills/case-stage/skill) |
| 导航、全屏视图、案例外壳 | [fullscreen-view](/skills/fullscreen-view/skill) |
| /play 随笔场、预设模板、封面台 | [play](/skills/play/skill) |
| 任何图标 / 符号 / 箭头（含装饰性提示） | [icons](/skills/icons/skill) |
| 构建、预渲染、数据时机 | [render-mode](/skills/render-mode/skill) |

## 开发环境

用户可能已有 3000 端口 dev server；不要停止或占用该服务。路由可用 `http://localhost:3000/<path>` 检查。生产构建产物为静态目录 `.output/public`。
