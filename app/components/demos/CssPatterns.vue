<script setup>
// 纯 CSS 背景图案：滚动引擎见 useSnapScroll，代码高亮见 CommonCodeBlock
// 首屏为封面（格子背景 + 渐变大标题），其余屏逐屏展示图案与核心代码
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
</script>

<template>
  <div ref="stage" class="stage">
    <!-- 封面屏：格子背景 + 渐变大标题，便于后续 ?full=1 截取封面 -->
    <section class="screen">
      <div class="pattern pattern-grid" aria-hidden="true" />
      <h1 class="cover-title">CSS 背景图案</h1>
    </section>

    <!-- 格子背景 + 核心代码 -->
    <section class="screen">
      <div class="pattern pattern-grid" aria-hidden="true" />
      <CommonCodeBlock :code="gridCode" />
    </section>

    <section class="screen">
      <div class="pattern pattern-dots" aria-hidden="true" />
      <CommonCodeBlock :code="dotsCode" />
    </section>

    <section class="screen">
      <div class="pattern pattern-stripes" aria-hidden="true" />
      <CommonCodeBlock :code="stripesCode" />
    </section>

    <section class="screen">
      <div class="pattern pattern-fish" aria-hidden="true" />
      <CommonCodeBlock :code="fishCode" />
    </section>

    <section class="screen">
      <div class="pattern pattern-circles" aria-hidden="true" />
      <CommonCodeBlock :code="circlesCode" />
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

/* 封面大标题：hero 同款渐变，柔光阴影保证在格子上清晰 */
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
/* 每屏内容与配色：6 种纯 CSS 平铺背景，与滚动机制无关 */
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

/* 封面屏与第二屏同为格子背景 */
.screen:first-child .pattern-grid { background-size: 48px 48px; }
</style>
