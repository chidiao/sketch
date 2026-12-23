---
name: render-mode
description: Sketch 的 Nuxt 渲染与预渲染约定。涉及构建、数据获取、URL query 或 hydration 时使用。
---

# 渲染模式：纯 SSG

本站使用 Nuxt 4 `nuxt generate` 生成静态 HTML，部署 `.output/public`，运行时没有 Nuxt Node 服务。不要按全量 SSR 或请求时执行服务器逻辑来设计功能。

## 当前配置

- `pnpm build` / `pnpm generate`：`nuxt generate`。
- `nuxt.config.ts`：`prerender.crawlLinks: true`；当前 `routeRules` 仅用于重定向。
- 新页面需从站内链接可达，或加入显式预渲染路由，否则静态构建可能不产出页面。
- 内容与 `useAsyncData` 在构建期生成，修改后需重新构建部署。

## 实现约束

- 预渲染不含访问者的 query。`?full=1` 由 `app/app.vue` 首绘前脚本设置 `html.is-full`，不要依赖服务端读取 query。
- 预渲染 HTML 仍会在浏览器 hydrate；首屏 DOM 应稳定。需要按客户端状态切换时，优先用 CSS 或在挂载后处理浏览器 API。
- 构建阶段没有 `window` / `document`；浏览器 API 放在 `onMounted` 或 `<ClientOnly>` 中。
- 静态产物不运行 server endpoints。需要动态后端能力时，需改用混合构建或独立服务。

## 将来需要服务器能力时

保留默认路由预渲染，只为确有需要的路径设置 `routeRules`，并将构建从 `nuxt generate` 切换为 `nuxt build`。混合渲染不支持 `nuxt generate`；不要改成全站 SSR。

## 验收

- `package.json` 的 `build` / `generate` 仍调用 `nuxt generate`。
- `nuxt.config.ts` 保留 `prerender.crawlLinks: true`。
- 检查新页面可达，浏览器 API 不在构建阶段执行。
