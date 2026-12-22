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
  hooks: {
    // 全屏视图
    "pages:extend"(pages) {
      const cases = pages.filter((p) => {
        const seg = (p.path || "").split("/").filter(Boolean);
        return seg.length >= 2 && seg[0] !== "skills" && seg[0] !== "full" && seg[0] !== "components";
      });
      for (const p of cases) {
        pages.push({
          ...p,
          path: `/full${p.path}`,
          name: p.name ? `full-${p.name}` : undefined,
          meta: { ...p.meta, layout: "full" },
        });
      }
    },
  },
  css: ["~/assets/css/base.css", "~/assets/css/xiaoji.css"],
});
