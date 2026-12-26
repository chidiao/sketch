<script setup lang="ts">
// 随笔广场：整屏画布。内容由插槽提供 —— 内容写在 app/pages/play/index.vue 的插槽里。
// background prop：空 = 走页面预设背景；传类名或 CSS 字符串 = 覆盖整页背景
const props = defineProps<{ background?: string }>()

const bg = computed(() => splitBackground(props.background))
</script>

<template>
  <div>
    <!-- 覆盖层：传了 background 才出现，fixed 铺满视口，遮挡预设背景 -->
    <div
      v-if="background"
      class="fixed inset-0 z-0 size-full"
      :class="bg.class"
      :style="bg.style"
    />
    <main class="relative z-1 min-h-screen w-full">
      <slot />
    </main>
  </div>
</template>
