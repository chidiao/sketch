<script setup>
const { data: skills } = await useAsyncData('skills-list', () => queryCollection('skills').all())

prerenderRoutes(skills.value?.map((doc) => doc.path) ?? [])

await navigateTo('/skills/skill', { replace: true })
</script>

<template>
  <div />
</template>
