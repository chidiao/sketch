<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

const vcRef = ref(null)
const fitRef = ref(null)
const cqxRef = ref(null)
const countRef = ref(null)

const count = ref(0)
const flags = ref({ tp: false, op: false, s3: false, row: false })

const games = [
  { name: '精灵与萤火意志', cover: 'https://gamehub.xiaoji.com/assets/604159dea6.webp' },
  { name: '哈迪斯2', cover: 'https://gamehub.xiaoji.com/assets/73e3c96fb1.webp' },
  { name: '人类一败涂地', cover: 'https://gamehub.xiaoji.com/assets/22e42e4474.webp' },
  { name: '幽灵线：东京', cover: 'https://gamehub.xiaoji.com/assets/d54cf743ae.webp' },
  { name: '血色矿脉', cover: 'https://gamehub.xiaoji.com/assets/447edf90c4.webp' },
  { name: '神之亵渎2', cover: 'https://gamehub.xiaoji.com/assets/09b5ad39c2.webp' }
]

const devices = [
  { name: '全部 CPU' },
  { name: 'REDMAGIC 8S Pro', chip: '骁龙8 Gen 2' },
  { name: 'Samsung Galaxy S25 Ultra', chip: '骁龙8 Elite' },
  { name: 'iQOO16', chip: '骁龙8 Elite Extreme Gen 6' },
  { name: 'iQOO15 Ultra', chip: '骁龙 8 Elite Gen 5' },
  { name: '联想AI平板拯救者Y700五代', chip: '骁龙8 Elite Gen 5' },
  { name: '拯救者平板Y700四代', chip: '骁龙8 Elite' }
]

const cqxClass = computed(() => [
  'fit-in',
  'cqx',
  flags.value.tp && 'tp',
  flags.value.op && 'op',
  flags.value.s3 && 's3'
].filter(Boolean).join(' '))

function rowClass(index) {
  return [
    'row',
    flags.value.row && index === 2 && 'on',
    flags.value.tp && index === 2 && 'tp'
  ].filter(Boolean).join(' ')
}

function setFlags(next) {
  Object.assign(flags.value, next)
}

function setText(value) {
  count.value = Math.round(value)
}

function tween(from, to, duration) {
  const start = performance.now()
  function frame(now) {
    if (document.hidden) return
    const t = Math.min(1, Math.max(0, (now - start) / duration))
    const eased = 1 - Math.pow(1 - t, 3)
    setText(from + (to - from) * eased)
    if (t < 1) requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}

const speed = 1.5

const steps = [
  [0, () => {
    setFlags({ tp: false, op: false, s3: false, row: false })
    setText(0)
  }],
  [300, () => tween(0, 244, 1300 / speed)],
  [1800, () => setFlags({ tp: true })],
  [2150, () => setFlags({ op: true })],
  [3400, () => setFlags({ row: true })],
  [4300, () => {
    setFlags({ tp: false, op: false, s3: true, row: true })
    tween(244, 49, 800 / speed)
  }]
]

let timers = []
let observer = null
let reduceMotion = false

function layout() {
  const vc = vcRef.value
  const fit = fitRef.value
  const cqx = cqxRef.value
  if (!vc || !fit || !cqx) return

  const k = Math.max(.45, Math.min(1, (vc.clientWidth - 32) / 424, (vc.clientHeight - 48) / 704))
  fit.style.width = `${424 * k}px`
  fit.style.height = `${704 * k}px`
  cqx.style.transform = `scale(${k.toFixed(4)})`
}

function play() {
  timers.forEach(clearTimeout)
  timers = []

  if (reduceMotion) {
    setFlags({ tp: false, op: false, s3: true, row: true })
    setText(49)
    return
  }

  steps.forEach(([time, run]) => {
    timers.push(setTimeout(run, Math.round(time / speed)))
  })
  timers.push(setTimeout(play, Math.round(9600 / speed)))
}

onMounted(() => {
  reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
  layout()
  if (window.ResizeObserver) {
    observer = new ResizeObserver(layout)
    observer.observe(vcRef.value)
  } else {
    window.addEventListener('resize', layout)
  }
  play()
})

onBeforeUnmount(() => {
  timers.forEach(clearTimeout)
  timers = []
  observer?.disconnect()
  window.removeEventListener('resize', layout)
})
</script>

<template>
  <div ref="vcRef" class="vc">
    <div class="vc-bg" aria-hidden="true"></div>

    <div ref="fitRef" class="fit">
      <div ref="cqxRef" :class="cqxClass">
        <div class="fbox mcard">
          <div class="mc-in">
            <div class="srch">
              <img src="https://gamehub.xiaoji.com/assets/68db1a02e5.svg" alt="">
              搜索游戏名
            </div>

            <div class="dev">
              <div class="l">
                <p class="nm">
                  <span class="ib">
                    <img src="https://gamehub.xiaoji.com/assets/47b7e8d521.svg" alt="">
                  </span>
                  <b>
                    <span class="m0">机型</span>
                    <span class="m1">Samsung Galaxy S25 Ultra</span>
                  </b>
                </p>
                <span class="cvw">
                  <img class="cv" src="https://gamehub.xiaoji.com/assets/477c314b18.svg" alt="">
                  <i class="tap"></i>
                </span>
              </div>
              <div class="r"><b ref="countRef">{{ count }}</b><small>款游戏</small></div>
            </div>

            <div class="cps">
              <span class="cp on">全部</span>
              <span class="cp"><i style="--c:#d2ff30"></i>完美兼容</span>
              <span class="cp"><i style="--c:#8ccbff"></i>基本可玩</span>
              <span class="cp"><i style="--c:#ffc56b"></i>部分兼容</span>
            </div>

            <div class="g3w">
              <div class="g3">
                <div
                  v-for="(game, index) in games"
                  :key="game.name"
                  class="gi"
                  :style="{ '--i': index }"
                >
                  <img class="thumb" width="240" height="360" :src="game.cover" alt="">
                  <b>{{ game.name }}</b>
                  <small>完美兼容</small>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="fbox msheet">
          <div class="ms-in">
            <div class="hd">
              <b>选择机型</b>
              <img class="close" src="https://gamehub.xiaoji.com/assets/e6eb460295.svg" alt="">
            </div>
            <div class="tabs"><span class="on">机型</span><span>芯片</span></div>
            <div class="ss">
              <img src="https://gamehub.xiaoji.com/assets/1a4367c191.svg" alt="">
              搜索 CPU
            </div>
            <div class="lst">
              <div
                v-for="(device, index) in devices"
                :key="device.name"
                :id="index === 2 ? 'targetRow' : undefined"
                :class="rowClass(index)"
              >
                <p>
                  <b>{{ device.name }}</b>
                  <small v-if="device.chip">{{ device.chip }}</small>
                </p>
                <img class="ck" src="https://gamehub.xiaoji.com/assets/a8353f173d.svg" alt="">
                <i class="tap"></i>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.vc {
  position: relative;
  width: 100%;
  height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  overflow: hidden;
  isolation: isolate;
}

.vc-bg {
  position: absolute;
  z-index: -1;
  width: 84%;
  height: 80%;
  top: 6%;
  left: 8%;
  opacity: .42;
  filter: blur(70px) saturate(1.5);
  background: url("https://gamehub.xiaoji.com/assets/49e999c9ec.webp") center / cover no-repeat;
  -webkit-mask-image: radial-gradient(closest-side, #000 25%, transparent);
  mask-image: radial-gradient(closest-side, #000 25%, transparent);
  animation: vcpan 16s ease-in-out infinite alternate;
}

@keyframes vcpan {
  0%   { transform: scale(1) translate(0); }
  100% { transform: scale(1.12) translate(2%, -2%); }
}

.fit {
  position: relative;
  width: 424px;
  height: 704px;
  margin: 0 auto;
}

.fit-in {
  position: absolute;
  top: 0;
  left: 0;
  width: 424px;
  height: 704px;
  transform-origin: 0 0;
  will-change: transform;
  color: #fff;
  font-size: 14px;
  line-height: 1.3;
  text-align: left;
  overflow: hidden;
}

.fbox {
  position: absolute;
  left: 1px;
  width: 422px;
  padding: 10px;
  border: 1px solid rgba(255,255,255,.12);
  border-radius: 22px;
  background: rgba(10,10,12,.62);
  -webkit-backdrop-filter: blur(18px);
  backdrop-filter: blur(18px);
  transition:
    transform .9s cubic-bezier(.16, 1, .3, 1),
    opacity .7s cubic-bezier(.16, 1, .3, 1),
    filter .7s;
}

.mcard {
  top: 0;
  transform-origin: 50% 0;
  transform: translateY(237px);
}

.cqx.op .mcard {
  opacity: 0;
  filter: blur(3px) brightness(.6);
  transform: translateY(300px) scale(.84);
}

.cqx.s3 .mcard { transform: none; }

.mc-in {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px 4px;
  border-radius: 16px;
  background: rgba(255,255,255,.04);
}

.srch {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  max-width: 370px;
  height: 40px;
  margin: 0 16px;
  padding: 0 12px;
  border-radius: 48px;
  background: rgba(255,255,255,.08);
  color: rgba(255,255,255,.5);
  font-size: 14px;
}

.srch img {
  flex: none;
  width: 24px;
  height: 24px;
}

.dev {
  display: flex;
  align-items: center;
  gap: 16px;
  width: 370px;
  margin-top: 12px;
  padding: 12px;
  border-radius: 16px;
  background: rgba(255,255,255,.04);
}

.dev .l {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.nm {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
}

.ib {
  flex: none;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  background: rgba(255,255,255,.06);
}

.ib img {
  display: block;
  width: 16px;
  height: 16px;
}

.nm b {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  font-size: 16px;
  font-weight: 600;
  -webkit-mask-image: linear-gradient(90deg, #000 88%, transparent);
  mask-image: linear-gradient(90deg, #000 88%, transparent);
}

.m1,
.cqx.s3 .m0 { display: none; }
.cqx.s3 .m1 { display: inline; }

.cvw {
  position: relative;
  flex: none;
  display: flex;
}

.cv {
  display: block;
  width: 24px;
  height: 24px;
}

.tap {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 34px;
  height: 34px;
  margin: -17px 0 0 -17px;
  border-radius: 50%;
  background: rgba(255,255,255,.35);
  opacity: 0;
  pointer-events: none;
  transform: scale(.3);
}

.cqx.tp .cvw .tap,
.row.tp .tap {
  animation: tap .55s ease-out;
}

@keyframes tap {
  30% { opacity: 1; transform: scale(.8); }
  to  { opacity: 0; transform: scale(1.3); }
}

.dev .r {
  flex: none;
  width: 75px;
  text-align: right;
}

.dev .r b {
  display: block;
  font-size: 20px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.dev .r small {
  display: block;
  padding-top: 5px;
  color: rgba(255,255,255,.6);
  font-size: 12px;
}

.cps {
  display: flex;
  gap: 8px;
  width: 370px;
  height: 34px;
  margin-top: 12px;
}

.cp {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 34px;
  padding: 0 14px;
  border-radius: 17px;
  background: rgba(255,255,255,.05);
  color: rgba(255,255,255,.7);
  font-size: 12px;
  white-space: nowrap;
}

.cp:first-child { flex: 1; }
.cp.on { color: #fff; background: rgba(255,255,255,.14); }
.cp i { width: 8px; height: 8px; border-radius: 4px; background: var(--c); }

.g3w {
  width: 372px;
  height: 0;
  overflow: hidden;
  transition: height .9s cubic-bezier(.16, 1, .3, 1);
}

.cqx.s3 .g3w { height: 474px; }

.g3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px 12px;
  padding-top: 16px;
}

.gi {
  opacity: 0;
  transform: translateY(18px);
  transition: opacity .5s, transform .7s cubic-bezier(.16, 1, .3, 1);
}

.cqx.s3 .gi {
  opacity: 1;
  transform: none;
  transition-delay: calc(var(--i) * 70ms + .25s);
}

.thumb {
  display: block;
  width: 100%;
  aspect-ratio: 2 / 3;
  height: auto;
  border-radius: 12px;
  object-fit: cover;
  background: #1a1c20;
}

.gi b {
  display: block;
  overflow: hidden;
  padding-top: 8px;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: 14px;
  line-height: 20px;
}

.gi small {
  display: block;
  padding-top: 4px;
  color: #d2ff30;
  font-size: 11px;
  line-height: 14px;
}

.msheet {
  z-index: 2;
  top: 93px;
  height: 518px;
  overflow: hidden;
  transform-origin: 50% 0;
  opacity: .6;
  background: rgba(14,14,17,.96);
  transform: translateY(611px) scale(.86);
}

.cqx.op .msheet {
  opacity: 1;
  transform: none;
}

.ms-in {
  position: relative;
  height: 496px;
  padding: 56px 16px 0;
  border-radius: 16px;
  background: rgba(255,255,255,.04);
}

.hd {
  position: absolute;
  top: 16px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  height: 24px;
}

.hd b { font-size: 16px; line-height: 24px; }
.hd .close { position: absolute; right: 16px; width: 24px; height: 24px; }

.tabs {
  display: flex;
  height: 36px;
  padding: 2px;
  border-radius: 12px;
  background: rgba(255,255,255,.08);
}

.tabs span {
  flex: 1;
  display: grid;
  place-items: center;
  border-radius: 10px;
  color: #a1a1a6;
  font-size: 14px;
}

.tabs .on { color: #fff; font-weight: 600; background: rgba(255,255,255,.14); }

.ss {
  display: flex;
  align-items: center;
  height: 36px;
  margin-top: 12px;
  padding: 8px;
  border-radius: 12px;
  background: rgba(255,255,255,.08);
  color: rgba(255,255,255,.6);
  font-size: 12px;
}

.ss img {
  flex: none;
  width: 16px;
  height: 16px;
}

.lst {
  display: flex;
  flex-direction: column;
  gap: 8px;
  height: 344px;
  margin-top: 12px;
  overflow: hidden;
}

.row {
  position: relative;
  flex: none;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 56px;
  padding: 10px 12px;
  border-radius: 16px;
  background: rgba(255,255,255,.04);
  transition: background .4s;
}

.row p { flex: 1; min-width: 0; margin: 0; }
.row b { display: block; font-size: 14px; line-height: 20px; }
.row small { display: block; margin-top: 2px; color: #a1a1a6; font-size: 12px; line-height: 16px; }

.ck {
  display: block;
  opacity: 0;
  width: 16px;
  height: 16px;
  transform: scale(.4);
  transition: opacity .3s, transform .4s cubic-bezier(.3, 1.6, .5, 1);
}

.row.on { background: rgba(210,255,48,.12); }
.row.on .ck { opacity: 1; transform: none; }

@media (prefers-reduced-motion: reduce) {
  .vc-bg { animation: none; }
  .fbox, .g3w, .gi, .ck { transition: none !important; }
  .tap { animation: none !important; }
}
</style>
