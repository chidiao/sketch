<script setup>
// 光泽泡泡（迁移自 D:/git/code）
import './bubble.css'

const props = defineProps({
  size: { type: Number, default: 160 },
  gap: { type: Number, default: 28 },
  colors: {
    type: Array,
    default: () => [
      { name: '雾蓝', value: '#86b0ed' },
      { name: '杏黄', value: '#edd486' },
      { name: '紫罗兰', value: '#9013fe' },
      { name: '朱红', value: '#d0021b' },
      { name: '明黄', value: '#f8e71c' },
      { name: '薄荷', value: '#50e3c2' },
      { name: '墨黑', value: '#4a4a4a' },
    ],
  },
})

const stageStyle = computed(() => ({
  '--bubble-size': `${props.size}px`,
  '--bubble-gap': `${props.gap}px`,
}))

function bubbleStyle(value) {
  return { '--bubble-color': value }
}
</script>

<template>
  <div class="bubble-stage" :style="stageStyle">
    <div
      v-for="bubble in colors"
      :key="bubble.name"
      :title="bubble.name"
      class="bubble"
      :style="bubbleStyle(bubble.value)"
    />
  </div>
</template>
