<script setup lang="ts">
// 封面台：固定 800×500 画幅，默认空白。
// 画幅自身透明，底色来自整页背景，所以截图里不会带进多余的东西。
// 内容由插槽提供 —— 内容写在 app/pages/play/cover.vue 的插槽里。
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
    <main class="relative z-1 flex min-h-screen w-full overflow-auto p-8">
      <div class="m-auto">
        <div class="play-canvas" data-play-stage>
          <!-- 主体：72px 留白、居中 -->
          <div class="absolute inset-0 grid place-items-center p-[72px]" data-play-subject>
            <slot />
          </div>
        </div>
      </div>
    </main>
  </div>
</template>
