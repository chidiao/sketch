<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const CDN = 'https://gamehub.xiaoji.com/assets/'
const COVERS = [
  '73b06647b1',
  '50dbfe7280',
  '477e981024',
  '4e96b0e633',
  '0ea856c496',
  '949dab8945',
  '2aff22dba6',
  'ab437644a4',
  'd9bb298e2c',
  '3101a1d335',
  'd7441f358f',
  '132d0a26c7'
].map((f) => `${CDN}${f}.webp`)
const VIDEO = 'https://gamehub-cdn.youwo.com/uploads/homepage/220edafcaw.mp4'
const POSTER = `${CDN}homepage-poster-zh.jpg`

const rows = computed(() =>
  Array.from({ length: 4 }, (_, r) => {
    const one = Array.from({ length: COVERS.length }, (_, n) => COVERS[(n * 5 + r * 3) % COVERS.length])
    return [...one, ...one]
  })
)

const stage = ref(null)
const video = ref(null)
const entered = ref(false)
const reduceMotion = ref(false)
let stageObserver
let videoObserver

onMounted(() => {
  reduceMotion.value = matchMedia('(prefers-reduced-motion: reduce)').matches

  if (stage.value) {
    stageObserver = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          entered.value = true
          stageObserver?.disconnect()
        }
      },
      { threshold: 0.2 }
    )
    stageObserver.observe(stage.value)
  }

  if (video.value) {
    videoObserver = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !reduceMotion.value) video.value?.play().catch(() => {})
        else video.value?.pause()
      },
      { threshold: 0.2 }
    )
    videoObserver.observe(video.value)
  }
})

onBeforeUnmount(() => {
  stageObserver?.disconnect()
  videoObserver?.disconnect()
  video.value?.pause()
})
</script>

<template>
  <!-- 实机演示 -->
  <section class="hero">
    <!-- 动态背景 -->
    <div class="hero-bg" aria-hidden="true">
      <div class="hb-wall">
        <div v-for="(row, ri) in rows" :key="ri" class="hb-row" :style="ri % 2 ? { marginLeft: '-160px' } : undefined">
          <img v-for="(src, i) in row" :key="i" :src="src" alt="" decoding="async" />
        </div>
      </div>
    </div>

    <!-- 居中主体 -->
    <div ref="stage" class="stage rv-in" :class="{ in: entered }">
      <div class="land glass">
        <div class="scr">
          <img v-if="reduceMotion" :src="POSTER" alt="" />
          <video
            v-else
            ref="video"
            :src="VIDEO"
            :poster="POSTER"
            aria-label="盖世游戏实机录屏：手柄墙中央的手机正在运行游戏"
            autoplay
            muted
            loop
            playsinline
            preload="metadata"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  overflow: hidden;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 80px 24px;
  text-align: center;
  background: #0a0a0c;
}

.hero-bg {
  z-index: 0;
  pointer-events: none;
  position: absolute;
  inset: 0;
  overflow: hidden;
  -webkit-mask-image: radial-gradient(64% 52% at 50% 30%, #00000024 32%, #000 88%);
  mask-image: radial-gradient(64% 52% at 50% 30%, #00000024 32%, #000 88%);
}

.hero-bg:after {
  content: '';
  background: linear-gradient(#000000e6 0%, #00000047 24%, #00000061 64%, #000 100%);
  position: absolute;
  inset: 0;
}

.hb-wall {
  opacity: 0.32;
  flex-direction: column;
  gap: 20px;
  display: flex;
  position: absolute;
  top: 46%;
  left: 50%;
  transform: translate(-50%, -50%) perspective(1400px) rotateX(34deg) rotate(-10deg);
}

.hb-row {
  gap: 20px;
  width: max-content;
  animation: 120s linear infinite hbslide;
  display: flex;
}

.hb-row:nth-child(2n) {
  animation-duration: 150s;
  animation-direction: reverse;
}

.hb-row img {
  object-fit: cover;
  filter: saturate(0.75) brightness(0.84);
  border-radius: 16px;
  flex: none;
  width: 300px;
  height: 169px;
}

@keyframes hbslide {
  to {
    transform: translate(-50%);
  }
}

.stage {
  z-index: 1;
  perspective: 1800px;
  width: 100%;
  max-width: 880px;
  margin: 0 auto;
  position: relative;
}

.stage:before {
  content: '';
  z-index: -1;
  filter: blur(30px);
  background: radial-gradient(50% 50% at 50% 60%, #d4ff3a29, transparent 70%);
  animation: 6s ease-in-out infinite breathe;
  position: absolute;
  inset: 18% 8% -8%;
}

@keyframes breathe {
  50% {
    opacity: 0.55;
    transform: scale(0.96);
  }
}

.stage:after {
  content: '';
  z-index: -1;
  pointer-events: none;
  transform-origin: 50% 0;
  background-image:
    linear-gradient(#ffffff21 1px, transparent 1px), linear-gradient(90deg, #ffffff21 1px, transparent 1px);
  background-position: top;
  background-size: 56px 56px;
  height: 95%;
  position: absolute;
  top: 62%;
  left: -16%;
  right: -16%;
  transform: perspective(520px) rotateX(58deg);
  -webkit-mask-image: radial-gradient(50% 70% at 50% 8%, #000 25%, transparent 78%);
  mask-image: radial-gradient(50% 70% at 50% 8%, #000 25%, transparent 78%);
}

.land {
  background: linear-gradient(160deg, #3a3a42, #0e0e11 40%, #1c1c21);
  border-radius: 30px;
  padding: 10px;
  position: relative;
  box-shadow:
    0 40px 90px #000000b3,
    0 0 0 1px #ffffff1a,
    inset 0 1px #ffffff24;
}

.stage .land {
  transform-origin: 50%;
  transform: scale(var(--sc, 0.94));
  will-change: transform;
}

.stage .land.glass {
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
  backdrop-filter: blur(18px) saturate(1.4);
  background: linear-gradient(150deg, #ffffff21, #ffffff0a 36%, #ffffff05 64%, #ffffff17);
  border-radius: 42px;
  padding: 13px;
  box-shadow:
    inset 0 0 0 1px #ffffff3d,
    inset 0 1px #fff6,
    inset 0 -1px #ffffff12,
    0 60px 120px -40px #000000f2;
}

.land.glass:after {
  content: '';
  border-radius: inherit;
  pointer-events: none;
  z-index: 2;
  background: linear-gradient(112deg, #ffffff24 0%, #fff0 20% 72%, #ffffff0f 100%);
  position: absolute;
  inset: 0;
}

.land .scr {
  position: relative;
  overflow: hidden;
  background: #05070a;
  border-radius: 30px;
}

.land.glass .scr {
  aspect-ratio: 2400 / 1080;
}
.land .scr img,
.land .scr video {
  object-fit: cover;
  width: 100%;
  height: 100%;
}

.rv-in {
  opacity: 0;
  transform: translateY(48px);
  transition:
    opacity 0.9s ease,
    transform 1s ease;
}

.rv-in.in {
  opacity: 1;
  transform: none;
  transition-delay: var(--dl, 0s);
}

@media (prefers-reduced-motion: reduce) {
  .hb-row,
  .stage:before {
    animation: none;
  }
  .rv-in {
    opacity: 1;
    transform: none;
    transition: none;
  }
}

@media (max-width: 768px) {
  .hb-wall {
    gap: 12px;
    top: 50%;
  }
  .hb-row {
    gap: 12px;
  }
  .hb-row img {
    border-radius: 10px;
    width: 170px;
    height: 96px;
  }
  .stage .land.glass {
    border-radius: 24px;
    padding: 7px;
  }
  .land.glass .scr {
    border-radius: 17px;
  }
  .stage:after {
    background-size: 30px 30px;
  }
}
</style>
