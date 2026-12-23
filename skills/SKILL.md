---
name: sketch-overview
description: Sketch 项目规范入口。新会话先读这里，再按任务进入对应 skill。
---

# Sketch · 项目入口

新任务从这里开始。本文只负责项目速览与规范导航；实现细节以对应子 skill 为准。

Sketch 收录界面复刻、交互 demo、展示型组件和拆解笔记。技术栈为 Nuxt 4、Vue 3、UnoCSS、Nuxt Content、Shiki 与 pnpm。生产构建是纯 SSG：`pnpm build` 运行 `nuxt generate`。

## 项目地图

- `app/pages/`：页面路由。案例可保持单文件；需要拆解文档时，按需采用 `app/pages/<组>/<slug>/index.vue` + `index.md`，不要求迁移其他案例。
- `app/components/`：站点 UI、通用组件、复刻案例主体和 demo 主体。
- `app/data/`：首页案例、demo 和组件卡片数据。
- `skills/`：项目约定，也是 Nuxt Content 的在线文档来源。
- `public/covers/`：首页封面素材。

## 按任务阅读

| 任务 | Skill |
|---|---|
| 判断组件放在哪一层 | [component-layout](/skills/component-layout/skill) |
| 组件命名、目录粒度、自动导入名 | [component-naming](/skills/component-naming/skill) |
| 新增或调整首页卡片 | [home-card](/skills/home-card/skill) |
| 截取或处理封面 | [cover-capture](/skills/cover-capture/skill) |
| 案例舞台、多屏 demo、案例拆解文档 | [case-stage](/skills/case-stage/skill) |
| 导航、全屏视图、案例外壳 | [fullscreen-view](/skills/fullscreen-view/skill) |
| 项目图标 | [icons](/skills/icons/skill) |
| 构建、预渲染、数据时机 | [render-mode](/skills/render-mode/skill) |

## 常用约定

- 案例舞台保持主体优先；只有需要拆解文档的案例才采用 `AppCaseStudy` 和同目录 `index.md`。
- 拆解文档是用户主导的笔记；没有明确写入要求或确认时，不主动创建、补充或整理文档内容（见 `case-stage`）。
- 组件维护说明不主动新建；文档已存在时随对应组件变更同步维护，无需另行确认。内部说明不进入网站文档路由（见 `component-naming`）。
- 组件目录小写，SFC 使用 PascalCase；自动导入名按目录前缀生成。
- 首页封面为 800×500 WebP；已有图片或文字封面不主动替换，空封面才补。
- 项目 UI 图标用 `@lucide/vue`；复刻主体优先沿用原站素材。
- 代码改动涉及规范时更新对应子 skill；项目整体约定变化再更新本入口。

## 开发环境

用户可能已有 3000 端口 dev server；不要停止或占用该服务。路由可用 `http://localhost:3000/<path>` 检查。生产构建产物为静态目录 `.output/public`。
