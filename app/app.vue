<script setup>
// 双视图布局
const route = useRoute()
const layout = computed(() => (route.path.startsWith('/full/') ? 'full' : 'default'))
</script>

<template>
  <NuxtLayout :name="layout">
    <NuxtPage />
  </NuxtLayout>
</template>
