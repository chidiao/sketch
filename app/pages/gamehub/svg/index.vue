<script setup>
definePageMeta({
  caseNotes: true
})
useHead({ title: 'SVG 驱动动画 · 盖世游戏 · Sketch' })
</script>

<template>
  <AppCaseStudy layout="horizontal">
    <template #default="{ scrollWrapper }">
      <AppCaseSnapDeck :scroll-wrapper="scrollWrapper">
        <AppCaseSnapDeckScreen>
          <GamehubSvgTrace />
        </AppCaseSnapDeckScreen>

        <AppCaseSnapDeckScreen>
          <GamehubSvgDimensity />
        </AppCaseSnapDeckScreen>
      </AppCaseSnapDeck>
    </template>
  </AppCaseStudy>
</template>
