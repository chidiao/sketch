<script setup>
// 原站「本地游戏 自动扫描导入」右侧演示（.imx）复刻：
// 时间轴切换 k2 / k3 / pk / tp 状态类，过渡与循环关键帧由 CSS 承担。
// 与同页 Compat.vue 各自独立实现，不共享逻辑或样式。
import { ref, onMounted, onBeforeUnmount } from 'vue'

const CDN = 'https://gamehub.xiaoji.com/assets/'

const primary = {
  icon: `${CDN}0c52cb6abe.svg`,
  title: '自动扫描本机',
  rec: '推荐',
  hint: '扫描常用位置，批量查找已安装游戏',
}

const subOptions = [
  { icon: `${CDN}c15a61ae54.svg`, title: '选择游戏文件夹', hint: '选择游戏所在文件夹，自动查找启动程序' },
  { icon: `${CDN}885aa73d59.svg`, title: '选择启动程序（.exe）', hint: '选择游戏所在文件夹，自动查找启动程序' },
  { icon: `${CDN}564704fb72.svg`, title: '选择游戏文件夹', hint: '选择游戏所在文件夹，自动查找启动程序' },
]

const games = [
  { cover: `${CDN}94d0d1d5f9.jpg`, name: 'GTA6', path: 'D:/Games/GTA VI/GTA6.exe' },
  { cover: `${CDN}96f6269a0b.jpg`, name: '黑神话：悟空', path: 'D:/Games/BlackMythWukong/b1.exe' },
  { cover: `${CDN}9622e0a604.jpg`, name: '空洞骑士：丝之歌', path: 'E:/Games/Silksong/Silksong.exe' },
]

const vcRef = ref(null)
const fitRef = ref(null)
const innerRef = ref(null)
const picked = ref(-1)
const flags = ref({ tp: false, k2: false, k3: false, pk: false })

const innerClass = computed(() =>
  ['imx', flags.value.tp && 'tp', flags.value.k2 && 'k2', flags.value.k3 && 'k3', flags.value.pk && 'pk']
    .filter(Boolean)
    .join(' '),
)

const speed = 1.5
const loop = 13500
const steps = [
  [0, () => { clearFlags(); picked.value = -1 }],
  [750, () => { picked.value = 0 }],
  [1800, () => setFlags({ tp: true })],
  [2250, () => setFlags({ k2: true })],
  [6750, () => { flags.value.k2 = false; setFlags({ k3: true }); picked.value = -1 }],
  [8100, () => setFlags({ pk: true })],
]

function setFlags(next) {
  Object.assign(flags.value, next)
}

function clearFlags() {
  flags.value = { tp: false, k2: false, k3: false, pk: false }
}

let timers = []
let observer = null
let resizeObserver = null
let reduceMotion = false

function layout() {
  const vc = vcRef.value
  const fit = fitRef.value
  if (!vc || !fit) return
  const k = Math.max(.45, Math.min(1, (vc.clientWidth - 48) / 370, (vc.clientHeight - 48) / 590))
  fit.style.setProperty('--k', k.toFixed(4))
}

function play() {
  timers.forEach(clearTimeout)
  timers = []

  if (reduceMotion) {
    setFlags({ k3: true, pk: true })
    picked.value = -1
    return
  }

  steps.forEach(([time, run]) => {
    timers.push(setTimeout(run, Math.round(time / speed)))
  })
  timers.push(setTimeout(play, Math.round(loop / speed)))
}

function stop() {
  timers.forEach(clearTimeout)
  timers = []
}

// 原站把 DOM 过渡与 tap 关键帧的 playbackRate 同步设为 speed，
// 让 CSS 动画与 setTimeout 时间轴保持同一节拍。
function speedTransitions(event) {
  event.target.getAnimations?.().forEach((anim) => {
    if (anim.transitionProperty === event.propertyName) anim.playbackRate = speed
  })
}

function speedTap(event) {
  if (event.animationName !== 'tap') return
  event.target.getAnimations?.().forEach((anim) => {
    if (anim.animationName === 'tap') anim.playbackRate = speed
  })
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

  const vc = vcRef.value
  vc.addEventListener('transitionrun', speedTransitions)
  vc.addEventListener('animationstart', speedTap)

  observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) play()
    else stop()
  }, { threshold: .25 })
  observer.observe(vc)
})

onBeforeUnmount(() => {
  stop()
  observer?.disconnect()
  resizeObserver?.disconnect()
  window.removeEventListener('resize', layout)
  const vc = vcRef.value
  vc?.removeEventListener('transitionrun', speedTransitions)
  vc?.removeEventListener('animationstart', speedTap)
})
</script>

<template>
  <div ref="vcRef" class="vc">
    <div ref="fitRef" class="fit">
      <div ref="innerRef" :class="innerClass">
        <!-- 第一幕：扫描方式选项 -->
        <div class="ims ims1">
          <div class="opt o1" :class="{ on: picked === 0 }">
            <i class="tap" />
            <i class="oi"><img :src="primary.icon" alt=""></i>
            <p>
              <b><span>{{ primary.title }}</span><span class="rec">{{ primary.rec }}</span></b>
              <small>{{ primary.hint }}</small>
            </p>
          </div>

          <div class="dv">
            <img src="https://gamehub.xiaoji.com/assets/e52939b4db.svg" alt="">
            <span>指定位置添加</span>
            <img src="https://gamehub.xiaoji.com/assets/e52939b4db.svg" alt="">
          </div>

          <div
            v-for="(option, index) in subOptions"
            :key="index"
            class="opt"
            :class="{ on: picked === index + 1 }"
          >
            <i class="oi"><img :src="option.icon" alt=""></i>
            <p>
              <b><span>{{ option.title }}</span></b>
              <small>{{ option.hint }}</small>
            </p>
          </div>
        </div>

        <!-- 第二幕：雷达扫描目录 -->
        <div class="ims ims2">
          <div class="srg" aria-hidden="true">
            <i class="r1" />
            <i class="r2" />
            <i class="r3" />
            <i class="sw" />
            <i class="wv" />
            <i class="wv w2" />
          </div>

          <div class="sc sl">
            <div class="fl"><img src="https://gamehub.xiaoji.com/assets/9622e0a604.jpg" alt=""></div>
          </div>
          <div class="sc sr2">
            <div class="fl"><img src="https://gamehub.xiaoji.com/assets/96f6269a0b.jpg" alt=""></div>
          </div>
          <div class="sc sm">
            <div class="fl">
              <img src="https://gamehub.xiaoji.com/assets/94d0d1d5f9.jpg" alt="">
              <i class="beam" />
            </div>
          </div>

          <div class="spill">
            <span class="dots"><i /><i /><i /></span>
            <span>扫描目录</span>
          </div>
        </div>

        <!-- 第三幕：扫描结果与导入 -->
        <div class="ims ims3">
          <h5>扫描完成</h5>
          <p class="sum">
            <b>找到 3 个游戏文件</b>
            <small>识别有误？点封面更换游戏</small>
          </p>

          <div class="fls">
            <div v-for="(game, index) in games" :key="game.name" class="gf" :style="{ '--i': index }">
              <span class="cv">
                <img :src="game.cover" alt="">
                <i class="swp" />
              </span>
              <p>
                <b>{{ game.name }}</b>
                <small>{{ game.path }}</small>
              </p>
              <i class="rd" />
            </div>
          </div>

          <p class="cnt">已选择 1 个文件</p>
          <div class="ibtn">
            <span>导入并进入游戏库</span>
            <em>1</em>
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
  background: #000;
}

.fit {
  position: relative;
  width: calc(370px * var(--k, 1));
  height: calc(590px * var(--k, 1));
  margin: 0 auto;
}

.imx {
  --ease: cubic-bezier(.2, .7, .2, 1);
  position: absolute;
  top: 0;
  left: 0;
  width: 370px;
  height: 590px;
  transform-origin: 0 0;
  transform: scale(var(--k, 1));
  color: #fff;
  text-align: left;
  font-size: 14px;
  line-height: 1.3;
  will-change: transform;
}

.imx img {
  display: block;
  max-width: none;
}

.opt {
  position: relative;
  display: flex;
  align-items: center;
  gap: 12px;
  height: 76px;
  margin-bottom: 12px;
  padding: 16px;
  border-radius: 16px;
  background: #ffffff14;
  transition: background .4s, box-shadow .4s, transform .3s var(--ease);
}

.opt.on {
  background: #d2ff3014;
  transform: translate(6px);
  box-shadow: inset 0 0 0 1px #d2ff308c;
}

.opt.on .oi {
  background: #d2ff302e;
}

.oi {
  position: relative;
  flex: none;
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: #ffffff1f;
  overflow: hidden;
}

.oi img {
  width: 20px;
  height: 20px;
}

.o1 .oi img {
  position: relative;
  z-index: 1;
  width: 24px;
  height: 24px;
}

.o1.on .oi::after {
  content: "";
  position: absolute;
  inset: -30%;
  background: conic-gradient(from 0deg, transparent 0 70%, #d2ff308c 100%);
  animation: 1.2s linear infinite sweep;
}

@keyframes sweep {
  to { transform: rotate(1turn); }
}

.opt b {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
  white-space: nowrap;
}

.opt .rec {
  display: inline-flex;
  align-items: center;
  height: 20px;
  padding: 2px 8px;
  border-radius: 6px;
  background: #d2ff301f;
  color: #d2ff30;
  font-size: 11px;
  font-weight: 400;
  line-height: 14px;
}

.opt small {
  display: block;
  margin-top: 4px;
  color: #fff9;
  font-size: 12px;
  line-height: 16px;
  white-space: nowrap;
}

.tap {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 34px;
  height: 34px;
  margin: -17px 0 0 -17px;
  border-radius: 50%;
  background: #ffffff59;
  opacity: 0;
  pointer-events: none;
  transform: scale(.3);
}

.imx.tp .o1 .tap {
  animation: .55s ease-out tap;
}

@keyframes tap {
  30% { opacity: 1; transform: scale(.8); }
  to  { opacity: 0; transform: scale(1.3); }
}

.dv {
  display: flex;
  align-items: center;
  gap: 16px;
  height: 16px;
  margin: 4px 0 16px;
  color: #fff9;
  font-size: 12px;
  white-space: nowrap;
}

.dv img {
  flex: 1;
  min-width: 0;
  height: 1px;
}

.ims {
  position: absolute;
  left: 0;
  width: 370px;
  transition:
    opacity .6s cubic-bezier(.16, 1, .3, 1),
    transform .8s cubic-bezier(.16, 1, .3, 1),
    filter .6s;
}

.ims1 { top: 101px; }

.imx.k2 .ims1,
.imx.k3 .ims1 {
  opacity: 0;
  filter: blur(4px);
  pointer-events: none;
  transform: translateY(-24px) scale(.94);
}

.ims2 {
  top: 96px;
  left: -11px;
  width: 392px;
  height: 398px;
  opacity: 0;
  pointer-events: none;
  transform: scale(.88);
}

.imx.k2 .ims2 {
  opacity: 1;
  transition-delay: .15s;
  transform: none;
}

.imx.k3 .ims2 {
  opacity: 0;
  filter: blur(4px);
  transform: scale(1.06);
}

.srg {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.srg i {
  position: absolute;
  border-radius: 50%;
}

.srg .r1 { width: 306px; height: 306px; top: 46px; left: 43px; background: #d2ff300d; }
.srg .r2 { width: 238px; height: 238px; top: 80px; left: 77px; background: #d2ff300d; }
.srg .r3 { width: 176px; height: 176px; top: 111px; left: 108px; background: #d2ff300d; }

.imx.k2 .srg .r1 { animation: 2.4s ease-in-out infinite sbr; }
.imx.k2 .srg .r2 { animation: 2.4s ease-in-out .3s infinite sbr; }
.imx.k2 .srg .r3 { animation: 2.4s ease-in-out .6s infinite sbr; }

@keyframes sbr {
  50% { background: #d2ff3016; transform: scale(1.045); }
}

.srg .sw {
  width: 306px;
  height: 306px;
  top: 46px;
  left: 43px;
  opacity: 0;
  background: conic-gradient(from 0deg, transparent 0 72%, #d2ff300d 80%, #d2ff3042 99.6%, #d2ff3099 100%);
  -webkit-mask-image: radial-gradient(closest-side, #000 70%, transparent 100%);
  mask-image: radial-gradient(closest-side, #000 70%, transparent 100%);
  transition: opacity .6s;
}

.imx.k2 .srg .sw {
  opacity: 1;
  animation: 2.2s linear infinite sweep;
}

.srg .wv {
  width: 176px;
  height: 176px;
  top: 111px;
  left: 108px;
  opacity: 0;
  box-shadow: inset 0 0 0 1px #d2ff3080;
}

.imx.k2 .srg .wv { animation: 2.4s cubic-bezier(.2, .6, .3, 1) infinite swv; }
.imx.k2 .srg .w2 { animation-delay: 1.2s; }

@keyframes swv {
  0%  { opacity: 0; transform: scale(1); }
  12% { opacity: .9; }
  to  { opacity: 0; transform: scale(1.85); }
}

.sc {
  position: absolute;
  opacity: 0;
  transition: opacity .6s, transform 1s cubic-bezier(.16, 1, .3, 1);
}

.sc .fl {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
}

.sc img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.sl, .sr2 { z-index: 1; }
.sl .fl, .sr2 .fl { opacity: .6; background: #2c3628; border-radius: 19px; padding: 4.74px; }
.sl img, .sr2 img { border-radius: 12px; }

.sl {
  width: 93px;
  height: 112.2px;
  top: 138.6px;
  left: 59px;
  transform: translate(70px) scale(.8);
}

.sr2 {
  width: 90.4px;
  height: 108.9px;
  top: 141px;
  left: 245px;
  transform: translate(-70px) scale(.8);
}

.sm {
  z-index: 2;
  width: 137.8px;
  height: 174.2px;
  top: 114px;
  left: 119.7px;
  transform: translateY(40px) scale(.9);
}

.sm .fl {
  background: #3d4c32;
  border-radius: 24px;
  padding: 5.42px;
  box-shadow: inset 0 0 0 1px #e5f3d88f;
}

.sm img { border-radius: 16px; }

.sm::after {
  content: "";
  position: absolute;
  z-index: -1;
  inset: 0;
  border-radius: 24px;
  box-shadow: 0 20px 26px #00000073;
}

.imx.k2 .sc { opacity: 1; }
.imx.k2 .sm { transition-delay: .15s; transform: none; }
.imx.k2 .sl { transition-delay: .4s; transform: rotate(-12deg); }
.imx.k2 .sr2 { transition-delay: .4s; transform: rotate(10deg); }

.imx.k2 .sm .fl { animation: 3.4s ease-in-out .9s infinite alternate sfm; }
.imx.k2 .sl .fl { animation: 3.8s ease-in-out .9s infinite alternate sfs; }
.imx.k2 .sr2 .fl { animation: 3.1s ease-in-out 1.3s infinite alternate-reverse sfs; }

@keyframes sfm {
  0% { transform: translateY(0); }
  to { transform: translateY(-9px); }
}

@keyframes sfs {
  0% { transform: translateY(5px) rotate(1.5deg); }
  to { transform: translateY(-6px) rotate(-1.5deg); }
}

.beam {
  position: absolute;
  top: 0;
  left: 5.42px;
  right: 5.42px;
  height: 46px;
  border-radius: 16px 16px 0 0;
  opacity: 0;
  pointer-events: none;
  mix-blend-mode: screen;
  background: linear-gradient(#0000, #d2ff3024 70%, #d2ff3061 96%, #e8ff8cf2 100%);
}

.imx.k2 .beam { animation: 1.5s cubic-bezier(.45, .05, .55, .95) .7s infinite sbm; }

@keyframes sbm {
  0%       { opacity: 0; transform: translateY(-40px); }
  15%, 85% { opacity: 1; }
  to       { opacity: 0; transform: translateY(130px); }
}

.spill {
  position: absolute;
  z-index: 3;
  top: 318px;
  left: 109.5px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  width: 173px;
  height: 30px;
  border-radius: 15px;
  background: #d2ff30;
  color: #172109;
  font-size: 12px;
  font-weight: 600;
  line-height: 16px;
  opacity: 0;
  transform: translateY(10px);
  transition: opacity .5s, transform .7s cubic-bezier(.16, 1, .3, 1);
}

.imx.k2 .spill {
  opacity: 1;
  transform: none;
  transition-delay: .55s;
  animation: 1.6s ease-in-out 1.2s infinite spg;
}

@keyframes spg {
  50% { box-shadow: 0 0 0 5px #d2ff3029, 0 0 22px #d2ff3059; }
}

.spill .dots {
  display: inline-flex;
  gap: 2px;
}

.spill .dots i {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: #172109;
  opacity: .25;
}

.imx.k2 .spill .dots i { animation: 1s infinite sdt; }
.imx.k2 .spill .dots i:nth-child(2) { animation-delay: .2s; }
.imx.k2 .spill .dots i:nth-child(3) { animation-delay: .4s; }

@keyframes sdt {
  30% { opacity: 1; }
  60% { opacity: .25; }
}

.ims3 {
  top: 2px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 19px;
  opacity: 0;
  pointer-events: none;
}

.imx.k3 .ims3 { opacity: 1; }

.ims3 > :not(.fls) {
  opacity: 0;
  transform: translateY(16px);
  transition: opacity .5s, transform .7s cubic-bezier(.16, 1, .3, 1);
}

.imx.k3 .ims3 > :not(.fls) { opacity: 1; transform: none; }
.imx.k3 .ims3 > .sum { transition-delay: 80ms; }
.imx.k3 .ims3 > .cnt { transition-delay: .55s; }
.imx.k3 .ims3 > .ibtn { transition-delay: .6s; }

.ims3 h5 {
  margin: 0;
  color: #fff;
  font-size: 25px;
  font-weight: 700;
  line-height: 35px;
}

.ims3 .sum { margin: 0; text-align: center; }
.ims3 .sum b { display: block; color: #e6e6e6; font-size: 14px; font-weight: 600; line-height: 18px; }
.ims3 .sum small { display: block; margin-top: 5px; color: #fff9; font-size: 12px; line-height: 16px; }

.fls {
  display: flex;
  flex-direction: column;
  align-self: stretch;
  gap: 12px;
}

.gf {
  position: relative;
  height: 112px;
  border-radius: 18px;
  opacity: 0;
  transform: translateY(24px);
  background: linear-gradient(#ffffff0d, #ffffff08);
  box-shadow: inset 0 0 0 1px #ffffff12;
  transition:
    opacity .5s,
    transform .7s cubic-bezier(.16, 1, .3, 1),
    box-shadow .4s;
}

.imx.k3 .gf {
  opacity: 1;
  transform: none;
  transition-delay: calc(.2s + var(--i) * .12s), calc(.2s + var(--i) * .12s), 0s;
}

.gf .cv {
  position: absolute;
  top: 16px;
  left: 16px;
  width: 60px;
  height: 80px;
  border-radius: 12px;
  overflow: hidden;
}

.gf .cv img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.gf .swp {
  position: absolute;
  bottom: 4px;
  left: 4px;
  width: 20px;
  height: 20px;
  border-radius: 15px;
  background: #000c url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='%23fff' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12.6 6.2A4.9 4.9 0 0 0 3.7 4.4'/%3E%3Cpath d='M3.4 9.8a4.9 4.9 0 0 0 8.9 1.8'/%3E%3Cpath d='M3.2 1.9v2.7h2.7'/%3E%3Cpath d='M12.8 14.1v-2.7h-2.7'/%3E%3C/svg%3E") 50% / 11px no-repeat;
}

.gf p {
  position: absolute;
  top: 33px;
  left: 90px;
  width: 220px;
  margin: 0;
}

.gf p b {
  display: block;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.gf p small {
  display: block;
  margin-top: 6px;
  color: #fff9;
  font-size: 12px;
  line-height: 16px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.gf .rd {
  position: absolute;
  top: 18px;
  left: 331px;
  width: 22px;
  height: 22px;
  border-radius: 11px;
  background: #ffffff0f;
  transition: background .3s;
}

.gf .rd::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: 50%;
  opacity: 0;
  transform: scale(.4);
  background: #d2ff30 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Cpath d='M4 8.3l2.6 2.5L12 5.4' fill='none' stroke='%23000' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") 50% / 13px no-repeat;
  transition: opacity .25s, transform .45s cubic-bezier(.3, 1.6, .5, 1);
}

.imx.pk .gf:first-child {
  box-shadow: inset 0 0 0 2px #565656;
}

.imx.pk .gf:first-child .rd::after {
  opacity: 1;
  transform: none;
}

.ims3 .cnt {
  margin: -3px 0 0;
  align-self: stretch;
  text-align: center;
  color: #fff;
  font-size: 12px;
  line-height: 16px;
}

.ibtn {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  align-self: stretch;
  height: 58px;
  margin-top: -3px;
  border-radius: 20px;
  background: #d2ff30;
  color: #000;
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
  transition: transform .2s var(--ease), box-shadow .4s, background .3s;
}

.ibtn em {
  position: absolute;
  top: 17px;
  right: 17px;
  width: 24px;
  height: 24px;
  border-radius: 8px;
  background: #27350b;
  color: #d2ff30;
  font-size: 12px;
  font-style: normal;
  font-weight: 700;
  line-height: 24px;
  text-align: center;
  transform: scale(0);
  transition: transform .45s cubic-bezier(.3, 1.6, .5, 1);
}

.imx.pk .ibtn em {
  transition-delay: .15s;
  transform: none;
}

@media (prefers-reduced-motion: reduce) {
  .srg i, .sc .fl, .beam, .spill, .o1.on .oi::after {
    animation: none !important;
  }
  .ims, .opt, .sc, .spill, .gf, .gf .rd::after, .ibtn em, .ims3 > :not(.fls) {
    transition: none !important;
  }
}
</style>
