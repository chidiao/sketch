<script setup lang="ts">
// 封面台：固定 800×500 画幅，默认空白。
// 画幅自身透明，底色来自整页背景，所以截图里不会带进多余的东西。
// 内容由插槽提供 —— 内容写在 app/pages/play/cover.vue 的插槽里。
</script>

<template>
  <main class="flex min-h-screen w-full overflow-auto p-8">
    <div class="m-auto">
      <div class="play-canvas" data-play-stage>
        <div class="absolute inset-0 grid place-items-center p-[72px]">
          <slot />
        </div>
      </div>
    </div>
  </main>
</template>
