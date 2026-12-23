<template>
  <section class="deck-screen">
    <slot />
  </section>
</template>

<style scoped>
/* 一屏一个案例：占满视口、主体居中；不补偿导航栏，由 ?full=1 统一切换 */
.deck-screen {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  height: var(--deck-screen-h, 100vh);
  min-height: var(--deck-screen-h, 100vh);
}

.deck-screen > * {
  width: 100%;
}
</style>
