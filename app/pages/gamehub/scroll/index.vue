<script setup>
definePageMeta({
  caseNotes: true,
  caseNotesMode: 'new-tab',
  shellLinks: [
    { href: 'https://lenis.dev/', label: 'Lenis 官网' }
  ]
})
useHead({ title: '整屏滚动 · 盖世游戏 · Sketch' })
</script>

<template>
  <AppCaseStudy layout="horizontal">
    <GamehubScrollStage />
  </AppCaseStudy>
</template>
