<script setup>
// 三幕最小学习版：只保留「形」，不放文字与原图。
// 外壳沿用 compat 的 424×704 缩放画布与玻璃卡片，但逻辑与样式完全独立。
// 第 1 幕：搜索框 + 下拉按钮 + 数字 + 四个带圆点的分类 badge（点按钮进入第 2 幕）
// 第 2 幕：在第 1 幕基础上展开 3×2 色块列表
// 第 3 幕：3 个选项 + 大按钮，并选中第一个选项，随后循环
// 静态外观尽量用 UnoCSS 工具类，状态过渡、关键帧与交错入场留在 scoped 样式单独维护。
import { ref, onMounted, onBeforeUnmount } from 'vue'

const vcRef = ref(null)
const fitRef = ref(null)
const boardRef = ref(null)

const scene = ref(1)
const tap = ref(false)
const picked = ref(false)
const count = ref(0)

const dots = ['#ffffffaa', '#d2ff30', '#8ccbff', '#ffc56b']
const tiles = ['#3f6b52', '#8a563e', '#4a476f', '#2f6675', '#786338', '#664259']
const covers = [tiles[0], tiles[1], tiles[2]]

const speed = 1.5
const steps = [
  [
    0,
    () => {
      scene.value = 1
      tap.value = false
      picked.value = false
      count.value = 0
    }
  ],
  [200, () => tween(0, 244, 1300 / speed)],
  [
    1800,
    () => {
      tap.value = true
    }
  ],
  [
    2100,
    () => {
      scene.value = 2
    }
  ],
  [
    4700,
    () => {
      tap.value = false
      scene.value = 3
    }
  ],
  [
    6100,
    () => {
      picked.value = true
    }
  ]
]

let timers = []
let rafId = 0
let resizeObserver = null
let reduceMotion = false

function tween(from, to, duration) {
  cancelAnimationFrame(rafId)
  const start = performance.now()
  function frame(now) {
    if (document.hidden) return
    const t = Math.min(1, Math.max(0, (now - start) / duration))
    count.value = Math.round(from + (to - from) * (1 - Math.pow(1 - t, 3)))
    if (t < 1) rafId = requestAnimationFrame(frame)
  }
  rafId = requestAnimationFrame(frame)
}

function layout() {
  const vc = vcRef.value
  const fit = fitRef.value
  const board = boardRef.value
  if (!vc || !fit || !board) return
  const k = Math.max(0.45, Math.min(1, (vc.clientWidth - 32) / 424, (vc.clientHeight - 48) / 704))
  fit.style.width = `${424 * k}px`
  fit.style.height = `${704 * k}px`
  board.style.transform = `scale(${k.toFixed(4)})`
}

function play() {
  timers.forEach(clearTimeout)
  timers = []
  cancelAnimationFrame(rafId)

  if (reduceMotion) {
    scene.value = 3
    tap.value = false
    picked.value = true
    count.value = 244
    return
  }

  steps.forEach(([time, run]) => {
    timers.push(setTimeout(run, Math.round(time / speed)))
  })
  timers.push(setTimeout(play, Math.round(9000 / speed)))
}

onMounted(() => {
  reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  layout()
  if (window.ResizeObserver) {
    resizeObserver = new ResizeObserver(layout)
    resizeObserver.observe(vcRef.value)
  } else {
    window.addEventListener('resize', layout)
  }
  play()
})

onBeforeUnmount(() => {
  timers.forEach(clearTimeout)
  timers = []
  cancelAnimationFrame(rafId)
  resizeObserver?.disconnect()
  window.removeEventListener('resize', layout)
})
</script>

<template>
  <div
    ref="vcRef"
    class="grid h-screen w-full place-items-center overflow-hidden bg-[radial-gradient(circle_at_50%_45%,#1c1c22_0%,#050506_68%)] p-6"
  >
    <div ref="fitRef" class="relative mx-auto h-[704px] w-[424px]">
      <div
        ref="boardRef"
        :class="[
          'absolute left-0 top-0 h-[704px] w-[424px] origin-top-left overflow-hidden text-left text-[14px] leading-[1.3] text-white will-change-transform',
          `s${scene}`,
          { tp: tap, pk: picked }
        ]"
      >
        <!-- 第一、二幕的公共底板 -->
        <div
          class="card absolute left-px top-0 w-[422px] origin-top rounded-[22px] border border-white/12 bg-[#0a0a0c]/62 p-[10px] backdrop-blur-[18px]"
        >
          <div class="rounded-[16px] bg-white/4 px-1 py-5">
            <div class="mx-auto h-10 w-[370px] rounded-[48px] bg-white/8" />
            <div
              class="mx-auto mt-3 flex h-[65px] w-[370px] items-center justify-between rounded-[16px] bg-white/4 px-3"
            >
              <button
                type="button"
                class="relative grid h-8 w-8 cursor-pointer place-items-center rounded-[10px] border-0 bg-white/8 p-0"
                aria-label="展开"
              >
                <i class="inline-block i-lucide-chevron-down text-[18px] text-[#a1a1a6]" aria-hidden="true" />
                <i class="tap" />
              </button>
              <b class="text-[20px] font-bold tabular-nums">{{ count }}</b>
            </div>
            <div class="mx-auto mt-3 flex h-[34px] w-[370px] gap-2">
              <span
                v-for="(color, index) in dots"
                :key="index"
                class="grid h-[34px] w-[76px] place-items-center rounded-[17px] bg-white/5"
                :class="index === 0 ? 'w-auto flex-1 bg-white/14' : ''"
              >
                <em class="h-2 w-2 rounded-[4px]" :style="{ background: color }" />
              </span>
            </div>
            <div class="gallery mx-auto h-0 w-[372px] overflow-hidden">
              <div class="grid grid-cols-3 gap-x-3 gap-y-4 pt-4">
                <i
                  v-for="(color, index) in tiles"
                  :key="index"
                  class="tile block aspect-[2/3] rounded-[12px] shadow-[inset_0_0_0_1px_rgba(255,255,255,.12)]"
                  :style="{ '--i': index, background: color }"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- 第三幕：三个选项与大按钮 -->
        <div
          class="result absolute left-px top-[92px] z-2 flex h-[520px] w-[422px] flex-col justify-center gap-5 rounded-[22px] border border-white/12 bg-[#0a0a0c]/62 px-[25px] py-5 backdrop-blur-[18px]"
        >
          <div class="flex flex-col gap-3">
            <div
              v-for="color in covers"
              :key="color"
              class="row relative h-[112px] rounded-[18px] bg-[linear-gradient(#ffffff0d,#ffffff08)] shadow-[inset_0_0_0_1px_#ffffff12]"
            >
              <i
                class="absolute left-4 top-4 h-20 w-[60px] rounded-[12px] shadow-[inset_0_0_0_1px_rgba(255,255,255,.15)]"
                :style="{ background: color }"
              />
              <span class="absolute left-[90px] top-[33px] flex flex-col gap-3">
                <i class="block h-[10px] w-[140px] rounded-[5px] bg-white/28" />
                <i class="block h-[6px] w-[190px] rounded-[5px] bg-white/14" />
              </span>
              <i
                class="radio absolute right-[17px] top-[18px] grid h-[22px] w-[22px] place-items-center rounded-[11px] bg-white/10"
              >
                <i class="check inline-block i-lucide-check text-[13px] text-black" aria-hidden="true" />
              </i>
            </div>
          </div>
          <div class="relative h-[58px] rounded-[20px] bg-[#d2ff30]">
            <em class="bigbtn-mark absolute right-[17px] top-[17px] h-6 w-6 rounded-[8px] bg-[#27350b]" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 有价值的部分单独维护：状态切换、交错入场、勾选回弹 */
.card {
  transition:
    transform 0.9s cubic-bezier(0.16, 1, 0.3, 1),
    opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1),
    filter 0.7s;
}

.s3 .card {
  opacity: 0;
  filter: blur(3px) brightness(0.6);
  transform: translateY(300px) scale(0.84);
}

.tap {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 34px;
  height: 34px;
  margin: -17px 0 0 -17px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.35);
  opacity: 0;
  pointer-events: none;
  transform: scale(0.3);
}

.tp .tap {
  animation: tap 0.55s ease-out;
}

@keyframes tap {
  30% {
    opacity: 1;
    transform: scale(0.8);
  }
  to {
    opacity: 0;
    transform: scale(1.3);
  }
}

.gallery {
  transition: height 0.9s cubic-bezier(0.16, 1, 0.3, 1);
}

.s2 .gallery {
  height: 474px;
}

.tile {
  opacity: 0;
  transform: translateY(18px);
  transition:
    opacity 0.5s,
    transform 0.7s cubic-bezier(0.16, 1, 0.3, 1);
}

.s2 .tile {
  opacity: 1;
  transform: none;
  transition-delay: calc(var(--i) * 70ms + 0.25s);
}

.result {
  opacity: 0;
  transform-origin: 50% 0;
  transform: translateY(611px) scale(0.86);
  transition:
    transform 0.9s cubic-bezier(0.16, 1, 0.3, 1),
    opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1);
}

.s3 .result {
  opacity: 1;
  transform: none;
}

.row {
  transition: box-shadow 0.4s;
}

.radio {
  transition: background-color 0.25s;
}

.check {
  opacity: 0;
  transform: scale(0.4);
  transition:
    opacity 0.25s,
    transform 0.45s cubic-bezier(0.3, 1.6, 0.5, 1);
}

.pk .row:first-child {
  box-shadow: inset 0 0 0 2px #565656;
}
.pk .row:first-child .radio {
  background: #d2ff30;
}
.pk .row:first-child .check {
  opacity: 1;
  transform: none;
}

.bigbtn-mark {
  transform: scale(0);
  transition: transform 0.45s cubic-bezier(0.3, 1.6, 0.5, 1);
}

.pk .bigbtn-mark {
  transition-delay: 0.15s;
  transform: none;
}

@media (prefers-reduced-motion: reduce) {
  .tp .tap {
    animation: none !important;
  }
  .card,
  .gallery,
  .tile,
  .result,
  .row,
  .radio,
  .check,
  .bigbtn-mark {
    transition: none !important;
  }
}
</style>
