<script setup>
definePageMeta({
  caseNotes: true
})
useHead({ title: '时间轴状态动画 · 盖世游戏 · Sketch' })
</script>

<template>
  <AppCaseStudy layout="horizontal">
    <template #default="{ scrollWrapper }">
      <AppCaseSnapDeck :scroll-wrapper="scrollWrapper">
        <AppCaseSnapDeckScreen>
          <GamehubTimelineCompat />
        </AppCaseSnapDeckScreen>

        <AppCaseSnapDeckScreen>
          <GamehubTimelineImport />
        </AppCaseSnapDeckScreen>

        <AppCaseSnapDeckScreen>
          <GamehubTimelineSimple />
        </AppCaseSnapDeckScreen>
      </AppCaseSnapDeck>
    </template>
  </AppCaseStudy>
</template>
