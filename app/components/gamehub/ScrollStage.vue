<script setup>
// 整屏滚动舞台：滚动引擎见 useSnapScroll，配色与文案逐屏手写
const stage = useTemplateRef('stage')
useSnapScroll(stage)
</script>

<template>
  <div ref="stage" class="stage">
    <section class="screen theme-1">
      <div class="glow" aria-hidden="true" />
      <p class="motto">山高月小，水落石出。</p>
    </section>

    <section class="screen theme-2">
      <div class="glow" aria-hidden="true" />
      <p class="motto">行到水穷处，坐看云起时。</p>
    </section>

    <section class="screen theme-3">
      <div class="glow" aria-hidden="true" />
      <p class="motto">且将新火试新茶，诗酒趁年华。</p>
    </section>

    <section class="screen theme-4">
      <div class="glow" aria-hidden="true" />
      <p class="motto">风起于青萍之末，浪成于微澜之间。</p>
    </section>

    <section class="screen theme-5">
      <div class="glow" aria-hidden="true" />
      <p class="motto">一蓑烟雨任平生。</p>
    </section>

    <section class="screen theme-6">
      <div class="glow" aria-hidden="true" />
      <p class="motto">此心安处是吾乡。</p>
    </section>
  </div>
</template>

<style scoped>
/* 滚动舞台机制：容器 / 单屏 / 彩色光晕（同 compat/index.vue 的 vc-bg 手法） */
.stage {
  position: relative;
  min-height: 100vh;
  background: #0b0c0e;
}

.screen {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  min-height: 100vh;
  isolation: isolate;
  background: var(--base);
}

/* 柔和彩色光晕：双色径向渐变 + 大半径模糊 + 径向遮罩，缓慢平移呼吸 */
.glow {
  position: absolute;
  z-index: 0;
  width: 84%;
  height: 80%;
  top: 6%;
  left: 8%;
  opacity: 0.55;
  filter: blur(70px) saturate(1.45);
  background:
    radial-gradient(closest-side at 32% 36%, var(--glow-a) 0%, transparent 100%),
    radial-gradient(closest-side at 68% 64%, var(--glow-b) 0%, transparent 100%);
  -webkit-mask-image: radial-gradient(closest-side, #000 25%, transparent);
  mask-image: radial-gradient(closest-side, #000 25%, transparent);
  animation: glow-pan 16s ease-in-out infinite alternate;
}

@keyframes glow-pan {
  0%   { transform: scale(1) translate(0); }
  100% { transform: scale(1.12) translate(2%, -2%); }
}

@media (prefers-reduced-motion: reduce) {
  .glow { animation: none; }
}
</style>

<style scoped>
/* 每屏内容与配色：底色 + 双色光晕 / 文案样式，与滚动机制无关 */
.theme-1 { --base: #080b18; --glow-a: #4338ca; --glow-b: #2563eb; }
.theme-2 { --base: #04121b; --glow-a: #0e7490; --glow-b: #22d3ee; }
.theme-3 { --base: #1c0f04; --glow-a: #b45309; --glow-b: #f59e0b; }
.theme-4 { --base: #1a0713; --glow-a: #9d174d; --glow-b: #ec4899; }
.theme-5 { --base: #05160c; --glow-a: #15803d; --glow-b: #a3e635; }
.theme-6 { --base: #0a0f1e; --glow-a: #334155; --glow-b: #38bdf8; }

.motto {
  position: relative;
  z-index: 2;
  margin: 0;
  padding: 0 24px;
  color: rgba(255, 255, 255, 0.86);
  font-size: clamp(18px, 2.8vw, 32px);
  font-weight: 300;
  letter-spacing: 0.12em;
  line-height: 1.8;
  text-align: center;
  text-shadow: 0 2px 28px rgba(0, 0, 0, 0.45);
}
</style>
