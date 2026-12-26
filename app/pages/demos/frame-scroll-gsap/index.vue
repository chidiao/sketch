<script setup lang="ts">
// 帧动画 demo（库版）：GSAP ScrollTrigger 驱动进度 + scrollEnd 事件做边界吸附
// 占位区写在页面里，组件只负责帧动画本身
import { ChevronDown, ChevronUp } from '@lucide/vue'

definePageMeta({
  caseNotes: true,
  caseNotesMode: 'new-tab',
})

useHead({ title: '帧动画 · GSAP 版 · Sketch' })
</script>

<template>
  <AppCaseStudy layout="horizontal">
    <div class="demo-page">
      <!-- 占位区 · 前：模拟帧动画区之前的其他内容 -->
      <section class="slot" data-snap-stop>
        <div class="slot-inner">
          <h1 class="slot-title">向下滚动</h1>
          <span class="slot-arrow" aria-hidden="true">
            <ChevronDown :size="24" :stroke-width="1.6" />
          </span>
        </div>
      </section>

      <DemosFrameScrollGsap />

      <!-- 占位区 · 后：模拟帧动画区之后的其他内容 -->
      <section class="slot" data-snap-stop>
        <div class="slot-inner">
          <h2 class="slot-title">向上滚动可回看</h2>
          <span class="slot-arrow slot-arrow--up" aria-hidden="true">
            <ChevronUp :size="24" :stroke-width="1.6" />
          </span>
        </div>
      </section>
    </div>
  </AppCaseStudy>
</template>

<style scoped>
/* 页面只负责占位区与内容流，帧动画本体在 DemosFrameScroll 里 */
.demo-page {
  position: relative;
  /* isolation 让 .demo-page 自成层叠上下文：
     z-index:-1 的固定格子层才会排在本页内容之下、body 背景之上 */
  isolation: isolate;
  /* 用 clip 而非 hidden：祖先的 overflow:hidden 会破坏内部 sticky */
  overflow-x: clip;
}

/* 格子背景固定在视口，不随内容滚动，避免滚动时线条扑面造成视觉干扰。
   底色也放在这层：z-index:-1 的伪元素排在 .demo-page 自身背景之下，
   底色留在 .demo-page 上会把格子整层盖住 */
.demo-page::before {
  content: '';
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-color: #eef4fc;
  background-image:
    linear-gradient(rgba(141, 173, 219, 0.26) 1px, transparent 1px),
    linear-gradient(90deg, rgba(141, 173, 219, 0.26) 1px, transparent 1px);
  background-size: 36px 36px;
}

.slot {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: calc(var(--nav-h) + 24px) 24px 24px;
}

.slot-inner {
  text-align: center;
}

.slot-title {
  margin: 0;
  font-size: clamp(30px, 6vw, 64px);
  font-weight: 700;
  letter-spacing: 0.06em;
  line-height: 1.1;
  color: #16233a;
}

.slot-arrow {
  display: inline-flex;
  margin-top: 18px;
  color: #5b7fae;
  animation: slot-arrow 1.8s ease-in-out infinite;
}

.slot-arrow--up {
  animation-direction: reverse;
}

@keyframes slot-arrow {
  0%, 100% { transform: translateY(0); opacity: 0.5; }
  50% { transform: translateY(8px); opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .slot-arrow {
    animation: none;
  }
}
</style>
