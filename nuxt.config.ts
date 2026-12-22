export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: false },
  modules: ["@unocss/nuxt", "@nuxt/content"],
  content: {
    renderer: { anchorLinks: false },
    build: {
      markdown: {
        highlight: { theme: "github-dark" },
      },
    },
  },
  // 纯 SSG：nuxt generate 构建期爬链预渲染全部路由，部署静态产物，无运行时 SSR
  // 将来若需 SSR 走混合模式（改 nuxt build + routeRules），见 skills/render-mode
  prerender: {
    crawlLinks: true,
  },
  routeRules: {
    "/gamehub-compat": { redirect: { to: "/gamehub/compat", statusCode: 301 } },
  },
  css: ["~/assets/css/base.css", "~/assets/css/xiaoji.css"],
});
