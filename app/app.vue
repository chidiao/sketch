<script setup>
// 全屏模式：URL 带 ?full=1 时隐藏导航栏
// 静态预渲染的 HTML 不含 query，靠这段脚本在首绘前补上标记，避免导航栏闪一下
useHead({
  script: [{
    id: 'full-mode',
    innerHTML: "if(/[?&]full=1(?:&|$)/.test(location.search))document.documentElement.classList.add('is-full')",
  }],
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
