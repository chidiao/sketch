<script setup>
// 复刻原站 library 演示的线条流光系统：6 条主轨迹 + 3 条 trace 流光 + 12 条 shine 扫光连线。
// 周边图标与数字等不保留，改用 SKETCH 字母毛玻璃卡片占位；中心 logo 用本项目 /logo.svg。
import { ref, onMounted, onBeforeUnmount } from 'vue'

const vcRef = ref(null)
const fitRef = ref(null)
const boardRef = ref(null)

const W = 1200
const H = 592

// 原站 6 条电路轨迹路径；其中 a/c/f 三条带 trace 流光
const paths = [
  'M578 203.9L578.0 158.0Q578 150 572.3 144.3L475.7 47.7Q470 42 470.0 34.0L470 -10',
  'M620 203.2L620.0 118.0Q620 110 625.7 104.3L694.3 35.7Q700 30 700.0 22.0L700 -10',
  'M578 324.1L578.0 399.0Q578 407 572.3 412.7L398.7 586.3Q393 592 387.3 597.7L380 605',
  'M620 324.8L620.0 512.0Q620 520 625.7 525.7L654.3 554.3Q660 560 660.0 568.0L660 605',
  'M537.1 252L428.0 252.0Q420 252 414.3 246.3L385.7 217.7Q380 212 372.0 212.0L330 212',
  'M662.9 252L792.0 252.0Q800 252 805.7 257.7L808.3 260.3Q814 266 822.0 266.0L900 266'
]
const gradients = [
  [578, 203.9, 470, -10],
  [620, 203.2, 700, -10],
  [578, 324.1, 380, 605],
  [620, 324.8, 660, 605],
  [537.1, 252, 330, 212],
  [662.9, 252, 900, 266]
]
const trails = [0, 2, 5]

// 原站 12 条连线扫光：[left, top, innerWidth, innerHeight, transform, delay, direction]
const links = [
  [657, 180, 324.5, 57, 'none', '0s', 'normal'],
  [638, 314, 324.5, 57, 'rotate(90deg)', '1.6s', 'normal'],
  [293, 140, 250, 97, 'rotate(180deg) scaleY(-1)', '0.8s', 'reverse'],
  [638, -37, 250, 97, 'rotate(-90deg) scaleY(-1)', '2.4s', 'normal'],
  [662.5, 267, 217.5, 45, 'none', '1.2s', 'normal'],
  [555.5, 327.5, 217.5, 45, 'rotate(90deg)', '3.0s', 'normal'],
  [183, 267, 354, 45, 'rotate(180deg) scaleY(-1)', '2.0s', 'reverse'],
  [555, -153, 354, 45, 'rotate(-90deg) scaleY(-1)', '0.4s', 'normal'],
  [655, 295, 329, 201.5, 'none', '2.8s', 'normal'],
  [356, 310, 329, 201.5, 'rotate(90deg)', '1.0s', 'normal'],
  [277, 295, 268, 169, 'rotate(180deg) scaleY(-1)', '3.4s', 'reverse'],
  [389, -50, 169, 268, 'rotate(-90deg) scaleY(-1)', '2.2s', 'normal']
]

// 周边占位卡片，落在 6 条主轨迹端点附近，用 SKETCH 六个大写字母 + 浅色区分
const nodes = [
  { left: 470, top: 40, letter: 'S', color: '#b8dfff' },
  { left: 700, top: 40, letter: 'K', color: '#d3c4ff' },
  { left: 380, top: 552, letter: 'E', color: '#ffc4df' },
  { left: 660, top: 552, letter: 'T', color: '#ffd8b5' },
  { left: 330, top: 212, letter: 'C', color: '#c6f0b4' },
  { left: 900, top: 266, letter: 'H', color: '#b4efe3' }
]

let resizeObserver = null

function layout() {
  const vc = vcRef.value
  const fit = fitRef.value
  const board = boardRef.value
  if (!vc || !fit || !board) return
  const k = Math.max(0.35, Math.min(1, (vc.clientWidth - 32) / W, (vc.clientHeight - 48) / H))
  fit.style.width = `${W * k}px`
  fit.style.height = `${H * k}px`
  board.style.transform = `scale(${k.toFixed(4)})`
}

onMounted(() => {
  layout()
  if (window.ResizeObserver) {
    resizeObserver = new ResizeObserver(layout)
    resizeObserver.observe(vcRef.value)
  } else {
    window.addEventListener('resize', layout)
  }
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  window.removeEventListener('resize', layout)
})
</script>

<template>
  <div ref="vcRef" class="grid h-screen w-full place-items-center overflow-hidden bg-[#000] p-6">
    <div ref="fitRef" class="relative h-[592px] w-[1200px]">
      <div
        ref="boardRef"
        class="absolute left-0 top-0 h-[592px] w-[1200px] origin-top-left will-change-transform"
      >
        <svg class="pcb" viewBox="0 0 1200 592" aria-hidden="true">
          <defs>
            <linearGradient
              v-for="(g, index) in gradients"
              :id="`lg${index}`"
              :key="index"
              gradientUnits="userSpaceOnUse"
              :x1="g[0]"
              :y1="g[1]"
              :x2="g[2]"
              :y2="g[3]"
            >
              <stop stop-color="#21292C" />
              <stop offset="1" stop-color="#21292C" stop-opacity="0" />
            </linearGradient>
          </defs>
          <g class="tr">
            <path v-for="(d, index) in paths" :key="index" :d="d" :stroke="`url(#lg${index})`" />
          </g>
          <g>
            <path
              v-for="(p, index) in trails"
              :key="p"
              class="fx"
              :class="`f${index + 1}`"
              pathLength="100"
              :d="paths[p]"
            />
          </g>
        </svg>

        <!-- 12 条连线扫光，位置、延迟、方向与原站一致 -->
        <div
          v-for="(link, index) in links"
          :key="index"
          class="ln"
          :style="{ left: `${link[0]}px`, top: `${link[1]}px` }"
          aria-hidden="true"
        >
          <div :style="{ width: `${link[2]}px`, height: `${link[3]}px`, transform: link[4] }">
            <i class="wire" />
            <i class="sh" :style="{ '--d': link[5], '--dir': link[6] }" />
          </div>
        </div>

        <!-- 周边占位：SKETCH 字母毛玻璃卡片，低透明度 + 浅色系 -->
        <div
          v-for="(node, index) in nodes"
          :key="index"
          class="absolute grid h-[72px] w-[72px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-[16px] border border-white/15 bg-white/[0.07] text-[28px] font-semibold backdrop-blur-md"
          :style="{ left: `${node.left}px`, top: `${node.top}px`, color: node.color }"
        >
          {{ node.letter }}
        </div>

        <!-- 中心遮罩，避免轨迹穿过 logo -->
        <div class="absolute left-[536px] top-[200px] h-[128px] w-[128px] rounded-[32px] bg-[#000]" />

        <!-- 中心光晕与项目 logo -->
        <div class="core-halo" aria-hidden="true" />
        <img
          src="/logo.svg"
          alt="Sketch logo"
          class="absolute left-[547px] top-[211px] h-[106px] w-[106px] rounded-[26px]"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 案例核心：路径流光、连线扫光与中心光晕，沿用原站关键帧参数与配色 */
.pcb {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.tr path {
  fill: none;
  stroke-width: 2px;
}

.fx {
  fill: none;
  stroke: #e4ff7a;
  stroke-width: 2px;
  stroke-linecap: round;
  stroke-dasharray: 9 120;
  stroke-dashoffset: 9px;
  opacity: 0;
  filter: drop-shadow(0 0 3px #d2ff30e6) drop-shadow(0 0 8px #d2ff3073);
  animation: 4.6s cubic-bezier(.45, .05, .55, .95) infinite trace;
}

.f2 {
  animation-delay: 1.5s;
}

.f3 {
  animation-delay: 3s;
}

@keyframes trace {
  0% {
    stroke-dashoffset: 9px;
    opacity: 0;
  }
  6%, 50% {
    opacity: 1;
  }
  64%, to {
    stroke-dashoffset: -80px;
    opacity: 0;
  }
}

.ln {
  position: absolute;
  display: flex;
  align-items: center;
  justify-content: center;
}

.ln > div {
  position: relative;
  flex: none;
}

.wire,
.sh {
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: 2px;
  margin-top: -1px;
}

.wire {
  background: linear-gradient(90deg, #21292c, #21292c00);
}

.sh {
  background: linear-gradient(90deg, #0000 0 45%, #d2ff3026 47%, #e4ff7a 50%, #d2ff3026 53%, #0000 55% 100%) 100% 0 / 400% 100%;
  animation: 4.2s cubic-bezier(.45, .05, .55, .95) infinite shine;
  animation-delay: var(--d);
  animation-direction: var(--dir);
}

@keyframes shine {
  0% {
    background-position: 100% 0;
  }
  70%, to {
    background-position: 0 0;
  }
}

.core-halo {
  position: absolute;
  left: 539px;
  top: 203px;
  width: 122px;
  height: 122px;
  border-radius: 32px;
  opacity: 0;
  pointer-events: none;
  box-shadow: 0 0 0 1px #d2ff3059, 0 0 40px #d2ff3040;
  animation: 3.2s ease-out infinite corep;
}

@keyframes corep {
  0% {
    opacity: 0;
    transform: scale(.9);
  }
  25% {
    opacity: 1;
  }
  to {
    opacity: 0;
    transform: scale(1.35);
  }
}

@media (prefers-reduced-motion: reduce) {
  .fx,
  .sh,
  .core-halo {
    animation: none !important;
  }
  .fx {
    opacity: 1;
    stroke-dashoffset: -30px;
  }
  .sh {
    background-position: 50% 0;
    opacity: .6;
  }
  .core-halo {
    opacity: .65;
    transform: none;
  }
}
</style>
