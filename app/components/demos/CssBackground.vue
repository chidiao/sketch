<script setup>
// CSS 背景效果：滚动引擎见 useSnapScroll，代码高亮见 AppCodeBlockWindow
// 首屏用渐变光晕与标题，其余屏逐屏展示背景效果和核心代码
const stage = useTemplateRef('stage')
useSnapScroll(stage)

// 代码内容作为数据传给高亮组件，配色图案仍在第二个 style 块
const gridCode = `.grid {
  background-color: #10121a;
  background-image:
    linear-gradient(#ffffff14 1px, transparent 1px),
    linear-gradient(90deg, #ffffff14 1px, transparent 1px);
  background-size: 36px 36px;
}`

const dotsCode = `.dots {
  background-color: #10121a;
  background-image: radial-gradient(
    circle, #d2ff3055 2px, transparent 2px
  );
  background-size: 28px 28px;
}`

const stripesCode = `.stripes {
  background-color: #10121a;
  background-image: repeating-linear-gradient(
    45deg,
    #ffffff12 0 10px,
    transparent 10px 20px
  );
}`

const fishCode = `.fish {
  background-color: #10121a;
  background-image: radial-gradient(
    circle at 50% 100%,
    transparent 22px, #a5b4fc28 23px, transparent 24px
  );
  background-size: 48px 24px;
}`

const circlesCode = `.circles {
  background-color: #10121a;
  background-image: repeating-radial-gradient(
    circle, transparent 0 18px, #f472b630 19px 20px
  );
}`

const glowLimeCode = `.glow {
  position: absolute;
  width: 84%;
  height: 80%;
  top: 6%;
  left: 8%;
  opacity: .42;
  filter: blur(70px) saturate(1.5);
  background: radial-gradient(
    ellipse at 28% 42%, #d2ff30 0%, transparent 68%
  );
}`

const glowVioletCode = `.glow {
  position: absolute;
  width: 82%;
  height: 84%;
  top: -4%;
  right: -8%;
  opacity: .46;
  filter: blur(76px) saturate(1.5);
  background: radial-gradient(
    ellipse at 72% 34%, #a855f7 0%, transparent 68%
  );
}`

const glowCyanCode = `.glow {
  position: absolute;
  width: 86%;
  height: 76%;
  bottom: -12%;
  left: 8%;
  opacity: .44;
  filter: blur(72px) saturate(1.5);
  background: radial-gradient(
    ellipse at 38% 72%, #22d3ee 0%, transparent 66%
  );
}`
</script>

<template>
  <div ref="stage" class="stage">
    <!-- 封面屏：格子背景 + 渐变大标题，便于后续 ?full=1 截取封面 -->
    <section class="screen">
      <div class="pattern pattern-grid" aria-hidden="true" />
      <div class="glow-field" aria-hidden="true">
        <span class="glow glow-lime" />
        <span class="glow glow-violet" />
        <span class="glow glow-cyan" />
      </div>
      <h1 class="cover-title">CSS 背景</h1>
    </section>

    <!-- 格子背景 + 核心代码 -->
    <section class="screen">
      <div class="pattern pattern-grid" aria-hidden="true" />
      <AppCodeBlockWindow :code="gridCode" filename="grid.css" />
    </section>

    <section class="screen">
      <div class="pattern pattern-dots" aria-hidden="true" />
      <AppCodeBlockWindow :code="dotsCode" filename="dots.css" />
    </section>

    <section class="screen">
      <div class="pattern pattern-stripes" aria-hidden="true" />
      <AppCodeBlockWindow :code="stripesCode" filename="stripes.css" />
    </section>

    <section class="screen">
      <div class="pattern pattern-fish" aria-hidden="true" />
      <AppCodeBlockWindow :code="fishCode" filename="fish-scale.css" />
    </section>

    <section class="screen">
      <div class="pattern pattern-circles" aria-hidden="true" />
      <AppCodeBlockWindow :code="circlesCode" filename="circles.css" />
    </section>

    <section class="screen glow-screen">
      <div class="glow-backdrop glow-backdrop-lime" aria-hidden="true" />
      <AppCodeBlockWindow :code="glowLimeCode" filename="glow-lime.css" />
    </section>

    <section class="screen glow-screen">
      <div class="glow-backdrop glow-backdrop-violet" aria-hidden="true" />
      <AppCodeBlockWindow :code="glowVioletCode" filename="glow-violet.css" />
    </section>

    <section class="screen glow-screen">
      <div class="glow-backdrop glow-backdrop-cyan" aria-hidden="true" />
      <AppCodeBlockWindow :code="glowCyanCode" filename="glow-cyan.css" />
    </section>
  </div>
</template>

<style scoped>
/* 滚动舞台机制：容器 / 单屏 / 封面标题，与具体图案无关 */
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
}

.pattern {
  position: absolute;
  inset: 0;
}

.glow-field {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.glow {
  position: absolute;
  width: clamp(260px, 38vw, 560px);
  aspect-ratio: 1;
  border-radius: 50%;
  filter: blur(clamp(55px, 8vw, 110px)) saturate(1.35);
  opacity: .68;
  animation: glow-drift 14s ease-in-out infinite alternate;
}

.glow-lime {
  top: -30%;
  left: 5%;
  background: radial-gradient(circle, #d2ff30a8 0%, #d2ff3040 38%, transparent 70%);
}

.glow-violet {
  top: 4%;
  right: -12%;
  background: radial-gradient(circle, #a855f7a0 0%, #a855f740 40%, transparent 72%);
  animation-delay: -5s;
}

.glow-cyan {
  bottom: -52%;
  left: 32%;
  background: radial-gradient(circle, #22d3ee99 0%, #22d3ee38 40%, transparent 72%);
  animation-delay: -9s;
}

@keyframes glow-drift {
  from { transform: translate3d(-2%, 0, 0) scale(.94); }
  to { transform: translate3d(3%, 2%, 0) scale(1.08); }
}

@media (prefers-reduced-motion: reduce) {
  .glow { animation: none; }
}

/* 封面大标题：渐变字与柔光阴影 */
.cover-title {
  position: relative;
  z-index: 2;
  margin: 0;
  padding: 0 24px;
  background-clip: text;
  font-size: clamp(40px, 8vw, 104px);
  font-weight: 700;
  letter-spacing: 0.06em;
  line-height: 1.2;
  text-align: center;
  color: transparent;
  -webkit-background-clip: text;
  background-image: linear-gradient(100deg, #f4ffd0 0%, #d2ff30 52%, #7ee8c8 100%);
  filter: drop-shadow(0 4px 30px #00000080);
}
</style>

<style scoped>
/* 每屏内容与配色：纯 CSS 背景效果，与滚动机制无关 */
.pattern-grid {
  background-color: #10121a;
  background-image:
    linear-gradient(#ffffff14 1px, transparent 1px),
    linear-gradient(90deg, #ffffff14 1px, transparent 1px);
  background-size: 36px 36px;
}

.pattern-dots {
  background-color: #10121a;
  background-image: radial-gradient(circle, #d2ff3055 2px, transparent 2px);
  background-size: 28px 28px;
}

.pattern-stripes {
  background-color: #10121a;
  background-image: repeating-linear-gradient(45deg, #ffffff12 0 10px, transparent 10px 20px);
}

.pattern-fish {
  background-color: #10121a;
  background-image: radial-gradient(circle at 50% 100%, transparent 22px, #a5b4fc28 23px, transparent 24px);
  background-size: 48px 24px;
}

.pattern-circles {
  background-color: #10121a;
  background-image: repeating-radial-gradient(circle, transparent 0 18px, #f472b630 19px 20px);
}

/* 盖世 compat 风格的模糊光晕；三屏分别调整光色与光源位置 */
.glow-screen {
  background: #10121a;
}

.glow-backdrop {
  position: absolute;
  width: 84%;
  height: 80%;
  opacity: .5;
  filter: blur(70px) saturate(1.5);
  -webkit-mask-image: radial-gradient(closest-side, #000 20%, transparent);
  mask-image: radial-gradient(closest-side, #000 20%, transparent);
  animation: glow-pan 16s ease-in-out infinite alternate;
}

.glow-backdrop-lime {
  top: 6%;
  left: 8%;
  background: radial-gradient(ellipse at 28% 42%, #d2ff30 0%, #d2ff3060 38%, transparent 70%);
}

.glow-backdrop-violet {
  top: -4%;
  right: -8%;
  background: radial-gradient(ellipse at 72% 34%, #a855f7 0%, #a855f760 40%, transparent 72%);
  animation-delay: -4s;
}

.glow-backdrop-cyan {
  bottom: -12%;
  left: 8%;
  background: radial-gradient(ellipse at 38% 72%, #22d3ee 0%, #22d3ee60 40%, transparent 70%);
  animation-delay: -8s;
}

@keyframes glow-pan {
  from { transform: scale(1) translate(0); }
  to { transform: scale(1.12) translate(2%, -2%); }
}

@media (prefers-reduced-motion: reduce) {
  .glow-backdrop { animation: none; }
}

/* 封面屏与第二屏同为格子背景 */
.screen:first-child .pattern-grid { background-size: 48px 48px; }
</style>
