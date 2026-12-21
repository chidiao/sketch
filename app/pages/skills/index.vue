<script setup>
// /skills
const { data: skills } = await useAsyncData('skills-list', () =>
  queryCollection('skills').all(),
)

// 预渲染目标
prerenderRoutes(skills.value?.map((doc) => doc.path) ?? [])

const first = skills.value?.[0]?.path
if (first) {
  await navigateTo(first, { replace: true })
}
</script>

<template>
  <div />
</template>
