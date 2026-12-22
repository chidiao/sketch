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
  prerender: {
    crawlLinks: true,
  },
  routeRules: {
    "/gamehub-compat": { redirect: { to: "/gamehub/compat", statusCode: 301 } },
  },
  css: ["~/assets/css/base.css", "~/assets/css/xiaoji.css"],
});
