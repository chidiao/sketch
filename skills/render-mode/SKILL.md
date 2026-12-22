---
name: render-mode
description: sketch 的渲染模式约定——纯静态站（SSG，nuxt generate + crawlLinks 预渲染），不做整站 SSR；将来若引入 SSR 只走混合模式（nuxt build + routeRules 按路由），不是全量 SSR。涉及构建脚本、部署、query 处理、数据获取时机、hydration 设计时使用。
---

# 渲染模式：纯 SSG，不做整站 SSR

## 一、结论（开发前先读）

**本站是纯静态站（SSG）**：`pnpm build` / `pnpm generate` 走 `nuxt generate`，构建期爬链把所有路由预渲染成静态 HTML，部署 `.output/public`，运行时**没有 Node 服务器**。

- **不做整站 SSR**。不要为了「服务端能读到 query / 请求态数据」而设计代码——构建期没有请求，那套假设不成立。
- **将来若确实要 SSR，只走混合模式**：`nuxt build` + `routeRules` 按路由决定 `prerender` / `ssr: false` / `swr` / `isr`，默认路由仍是预渲染。**不是全量 SSR**。
- 官方硬约束：**混合渲染不支持 `nuxt generate`**（`nuxt generate` 等价于 `nitro.static = true`，此时没有服务器可跑 routeRules）。切混合必须换 `nuxt build`。

## 二、配置现状

| 项 | 值 | 含义 |
|---|---|---|
| `package.json` `build` / `generate` | `nuxt generate` | 生产构建 = 全量预渲染，产出纯静态目录 |
| `package.json` `build:hybrid` | `nuxt build` | **预留**：将来混合渲染的入口，当前不用；不要叫 `build:ssr` 以免误解为全量 SSR |
| `package.json` `preview` | `nuxt preview` | 本地看构建产物 |
| `nuxt.config.ts` `prerender.crawlLinks` | `true` | 从 `/` 出发顺着 `<a href>` 爬链，把可达路由全部预渲染 |
| `nuxt.config.ts` `routeRules` | 仅 301 重定向 | 目前没有按路由的渲染规则；将来混合模式在这里加 |

**新增页面的可达性**：预渲染靠爬虫从首页顺着链接发现。新页面没被任何 `<a>` 链到就不会产出 HTML——静态站没有服务器兜底。若页面不应链接（如隐藏页），用 `prerender.routes` 或 `routeRules` 显式登记（见第五节）。

## 三、开发含义（避免为 SSR 过度设计）

| 场景 | 本站做法 |
|---|---|
| **URL query**（如 `?full=1`） | 预渲染 HTML 是构建期产物，**不含 query**，服务端读不到 `route.query`。全屏模式靠 `app/app.vue` 的首绘前内联脚本补 `is-full` 标记（见 `fullscreen-view`），不要写成服务端逻辑 |
| **数据获取时机** | 所有 `useFetch` / `useAsyncData` 在**构建期**执行并把结果写进 payload；客户端导航复用 `_payload.json`。数据变了要**重新构建**，不是请求时刷新 |
| **请求态信息**（`useRequestURL`、当前路径） | 预渲染 HTML 里是构建期的值，不是访问者的。请求特定的标记用 `<ClientOnly>` 或内联脚本补，别指望服务端按请求渲染 |
| **API / server 路由** | `nuxt generate` 产物里没有服务器，server endpoints 不会运行。需要后端能力就得改成混合或独立服务 |
| **hydration** | 预渲染 HTML 也要在客户端 hydrate，所以 DOM 结构要稳定（nav 始终渲染、用 CSS 隐藏而不是 `v-if`）——这条仍成立，但动因是静态 HTML + 水合，不是「服务端按请求渲染」 |
| **浏览器 API** | 构建期在 Node 环境执行，碰 `window` / `document` 要放进 `onMounted` 或 `<ClientOnly>`；判断是否构建期用 `import.meta.prerender` |

一句话：**按「构建期生成静态文件」思考，不按「每次请求服务端渲染」思考**。

## 四、将来切混合模式的步骤（当前不做，留档）

1. `build` / `generate` 脚本从 `nuxt generate` 改为 `nuxt build`（`build:hybrid` 届时转正）；产物含服务器，部署目标从纯静态托管改为 Node / edge。
2. 在 `nuxt.config.ts` 的 `routeRules` 按路由声明，默认仍预渲染：

```ts
routeRules: {
  '/': { prerender: true },          // 构建期预渲染
  '/admin/**': { ssr: false },       // 仅客户端渲染
  '/api/**': { cors: true },         // 动态接口
  '/feed.xml': { isr: 3600 },        // 按需生成 + CDN 缓存
}
```

3. 静态托管下 `?full=1` 靠内联脚本补标记的做法**仍然保留**（预渲染路由不带 query 的事实不变），无需改动。
4. 混合模式下会额外产出 `200.html` / `404.html` SPA fallback；纯 `nuxt generate` 也会产出，托管配置不用大改。

## 五、踩坑

| 现象 | 原因 | 正确做法 |
|---|---|---|
| 给 query 写服务端分支，结果永远不生效 | 预渲染 HTML 不含 query，服务端 `route.query` 恒空 | 客户端内联脚本补标记（见 `fullscreen-view`） |
| 以为 `routeRules` 的渲染规则会生效 | `nuxt generate` 下没有服务器跑 routeRules；混合渲染不支持 generate | 要混合就换 `nuxt build` |
| 新页面部署后 404 | 没被任何链接指向，爬虫没发现，没产出 HTML | 加链接，或用 `prerender.routes` / `routeRules` 显式登记 |
| 构建期报 `window is not defined` | 构建期在 Node 跑，没有浏览器全局 | 浏览器 API 放 `onMounted` / `<ClientOnly>` |
| 数据改了线上没变 | 静态站数据是构建期快照 | 重新 `pnpm build` 部署 |
| 脚本名叫 `build:ssr` 让人以为支持全量 SSR | 命名误导 | 用 `build:hybrid`，表明是混合模式预留 |

## 六、验收

```bash
grep -E '"build"|"generate"|"build:hybrid"' package.json   # build/generate = nuxt generate
grep -E 'crawlLinks' nuxt.config.ts                        # true
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/  # 200
```

约定：生产构建是**纯静态产物**、无运行时 SSR；脚本名不出现 `build:ssr`；文档页 `/skills/render-mode/skill` 200。
