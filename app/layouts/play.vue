<script setup lang="ts">
// /play 布局：没有导航栏，背景由页面根节点统一承载
// 根节点固定一屏：内容更高时在根节点内部滚动，文档本身不出滚动条
const { bgClass } = usePlayBackground()
</script>

<template>
  <div class="h-screen overflow-y-auto" :class="bgClass">
    <AppPlayShell />
    <slot />
  </div>
</template>
