<script setup>
definePageMeta({
  caseNotes: true,
})
useHead({ title: 'compat 右侧动画 · 盖世游戏 · Sketch' })
</script>

<template>
  <AppCaseStudy layout="horizontal">
    <template #default="{ scrollWrapper }">
      <!-- 多案例整屏翻页：一屏一个案例，可继续往容器里加 <AppCaseSnapDeckScreen> -->
      <AppCaseSnapDeck :scroll-wrapper="scrollWrapper">
        <AppCaseSnapDeckScreen>
          <GamehubCompat />
        </AppCaseSnapDeckScreen>

        <AppCaseSnapDeckScreen>
          <GamehubCompatSimple />
        </AppCaseSnapDeckScreen>
      </AppCaseSnapDeck>
    </template>
  </AppCaseStudy>
</template>
