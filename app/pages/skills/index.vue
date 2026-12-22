<script setup>
// /skills
const { data: skills } = await useAsyncData('skills-list', () =>
  queryCollection('skills').all(),
)

// 预渲染目标
prerenderRoutes(skills.value?.map((doc) => doc.path) ?? [])

await navigateTo('/skills/skill', { replace: true })
</script>

<template>
  <div />
</template>
