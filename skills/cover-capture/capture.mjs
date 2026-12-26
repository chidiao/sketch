// 案例封面一键生成：截 ?full=1 的纯净画面 → 800×500 WebP
//
//   node skills/cover-capture/capture.mjs <slug>                 # 自有案例 → /demos/<slug>?full=1  → public/covers/demos/<slug>.webp
//   node skills/cover-capture/capture.mjs <site>/<case>          # 复刻案例 → /<site>/<case>?full=1 → public/covers/<site>/<case>.webp
//   node skills/cover-capture/capture.mjs components/<slug>      # 组件封面 → /play/cover → public/covers/components/<slug>.webp
//   node skills/cover-capture/capture.mjs ... --wait 6000 --port 3000 --debug-port 9224 --min-images 10
//   node skills/cover-capture/capture.mjs gamehub/hero --video-time 21 --wait 500   # 精确截视频第 21s
//   node skills/cover-capture/capture.mjs frame-scroll --scroll 1816                  # 精确截滚动到某个位置
//
// 为什么用 CDP：localhost 页面带 Nuxt dev 的 HMR 长连接，
// 直接 chrome --headless --screenshot 会卡住不退出；CDP 截完主动关闭即可。
// 依赖：系统 Chrome、Node >= 22（全局 WebSocket）、npx sharp-cli（临时，不写进项目依赖）。
import { spawn, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'

const args = process.argv.slice(2)
const target = (args[0] || '').replace(/^\/+|\/+$/g, '')
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`)
  return i > -1 ? args[i + 1] : fallback
}
if (!target) {
  console.error('用法: node skills/cover-capture/capture.mjs <slug | site/case> [--port 3000] [--wait 4000] [--video-time 21]')
  process.exit(1)
}

const root = resolve(import.meta.dirname, '../..')
const port = opt('port', '3000')
const wait = Number(opt('wait', '4000'))
const minImages = Number(opt('min-images', '0'))
const debugPort = Number(opt('debug-port', '9224'))
const videoTime = opt('video-time', null)
const scroll = opt('scroll', null)
const bg = opt('bg', null)
// 组件封面的背景优先级：柔光 > 光晕场/其他 > 纯黑。
// id 与 app/composables/usePlayBackground.ts 的 PLAY_BACKGROUNDS 一一对应，改预设时两处同步。
const COMPONENT_BG_PRIORITY = [
  'tile', 'violet', 'azure', 'amber', 'rose',
  'glow', 'aurora', 'grid', 'stripes', 'ink',
]
// 用户用 --bg 指定的优先；没指定就按优先级取第一个（默认柔光）
const usedBg = bg || COMPONENT_BG_PRIORITY[0]
// components/<slug> 走 /play/cover 舞台：按舞台元素裁切，输出仍是 800×500
const isComponent = target.startsWith('components/')
const isDemo = !target.includes('/')
const rel = isComponent ? target : isDemo ? `demos/${target}` : target
const query = isComponent
  ? `?bg=${usedBg}`
  : '?full=1'
const url = `http://localhost:${port}/${isComponent ? 'play/cover' : rel}${query}`
const tag = target.replace(/\//g, '-')
const png = resolve(root, `.cover-${tag}.png`)
const out = opt('out', resolve(root, 'public/covers', `${rel}.webp`))
// 组件封面按舞台元素裁切；其它来源仍截整屏
const clipSelector = opt('clip', isComponent ? '[data-play-stage]' : null)
const profile = resolve(root, `.cover-chrome-${tag}`)

const chrome = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  process.env.CHROME_PATH,
].find((p) => p && existsSync(p))
if (!chrome) throw new Error('找不到 Chrome，可用 CHROME_PATH 指定')

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

let child
let ws
try {
  rmSync(profile, { recursive: true, force: true })
  child = spawn(chrome, [
    '--headless=new', '--disable-gpu', '--no-sandbox', '--hide-scrollbars',
    '--force-device-scale-factor=1', '--window-size=1440,900',
    `--remote-debugging-port=${debugPort}`, `--user-data-dir=${profile}`,
    'about:blank',
  ], { stdio: 'ignore' })

  // 等调试端口就绪
  let cdpTarget
  for (let i = 0; i < 30 && !cdpTarget; i++) {
    await sleep(400)
    try {
      const list = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json()
      cdpTarget = list.find((t) => t.type === 'page')
    } catch { /* 还没起来 */ }
  }
  if (!cdpTarget) throw new Error('Chrome 调试端口未就绪')

  ws = new WebSocket(cdpTarget.webSocketDebuggerUrl)
  await new Promise((r, j) => { ws.addEventListener('open', r); ws.addEventListener('error', j) })
  let id = 0
  const pending = new Map()
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data)
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) }
  })
  const send = (method, params = {}) => new Promise((res) => {
    const i = ++id
    pending.set(i, res)
    ws.send(JSON.stringify({ id: i, method, params }))
  })

  await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440, height: 900, deviceScaleFactor: 1, mobile: false,
  })
  await send('Page.navigate', { url })
  // 等资源出画面：readyState、非 lazy 图片、视频有数据（最多 12s）
  let ready = false
  for (let i = 0; i < 45; i++) {
    await sleep(400)
    const r = await send('Runtime.evaluate', {
      expression: `(()=>{if(document.readyState!=='complete')return false;
        if([...document.images].filter(i=>i.loading!=='lazy').some(i=>!i.complete))return false;
        if([...document.querySelectorAll('video')].some(v=>v.readyState<2))return false;
        if(${minImages} && [...document.images].filter(i=>i.complete&&i.naturalWidth>0).length < ${minImages})return false;
        return true})()`,
      returnByValue: true,
    })
    if (r.result?.result?.value === true) { ready = true; break }
  }
  if (!ready) console.warn(`⚠ 18s 内未达到就绪条件（min-images=${minImages}），仍按当前画面截图`)

  // 精确帧：暂停视频并 seek 到指定秒，同时把循环 CSS 动画同步到同一时刻
  if (videoTime != null) {
    const t = Number(videoTime)
    if (!Number.isFinite(t) || t < 0) throw new Error('--video-time 需要非负秒数')
    const r = await send('Runtime.evaluate', {
      expression: `(async()=>{
        const v=document.querySelector('video');
        if(!v) return 'NO_VIDEO';
        v.autoplay=false; v.loop=false; v.pause();
        if(!Number.isFinite(v.duration)) return 'NO_DURATION';
        const target=Math.min(${t}, Math.max(0, v.duration-0.04));
        if(Math.abs(v.currentTime-target)>0.001){
          await new Promise((res,rej)=>{
            const to=setTimeout(()=>rej(new Error('seek timeout')),15000);
            v.addEventListener('seeked',()=>{clearTimeout(to);res()},{once:true});
            v.currentTime=target;
          });
        }
        v.pause();
        // 背景墙等 infinite 动画也定格到第 t 秒，整张封面是同一时刻
        const anims=document.getAnimations().filter(a=>a.effect?.getTiming().iterations===Infinity);
        for(const a of anims){ try{ a.pause(); a.currentTime=${t}*1000; }catch{} }
        return JSON.stringify({duration:v.duration,currentTime:v.currentTime,paused:v.paused,
          readyState:v.readyState,animationCount:anims.length});
      })()`,
      awaitPromise: true,
      returnByValue: true,
    })
    if (r.result?.exceptionDetails) throw new Error(`seek 失败: ${JSON.stringify(r.result.exceptionDetails)}`)
    const state = r.result?.result?.value
    if (typeof state !== 'string' || !state.startsWith('{')) throw new Error(`seek 失败: ${state}`)
    console.log(`定格 ${t}s → ${state}`)
  }
  // 滚动到指定位置再截：滚动驱动的案例要定格在某一帧/某一屏
  if (scroll != null) {
    const y = Number(scroll)
    if (!Number.isFinite(y)) throw new Error('--scroll 需要像素值')
    // 页面可能还没渲染出足够的可滚动高度（滚动被钳到 0），反复尝试并校验实际位置
    let pos = 0
    for (let i = 0; i < 20; i++) {
      await send('Runtime.evaluate', {
        expression: `window.scrollTo(0, ${y})`,
        returnByValue: true,
      })
      await sleep(300)
      const r = await send('Runtime.evaluate', {
        expression: 'Math.round(window.scrollY)',
        returnByValue: true,
      })
      pos = r.result?.result?.value ?? 0
      if (Math.abs(pos - y) <= 2) break
    }
    await sleep(800) // 等落位后的那一帧绘制完成
    console.log(`滚动到 ${y}px（实际 ${pos}px）`)
  }
  await sleep(wait) // 再等 hydration + 动画跑到有内容的一帧

  // 按元素裁切：封面台这类「画幅」页面要的是舞台本身，不是整屏
  let clip = null
  if (clipSelector) {
    const r = await send('Runtime.evaluate', {
      expression: `(()=>{const el=document.querySelector(${JSON.stringify(clipSelector)});
        if(!el)return null;const b=el.getBoundingClientRect();
        const subject=el.querySelector('[data-play-subject]')||el;
        return JSON.stringify({x:b.x+window.scrollX,y:b.y+window.scrollY,width:b.width,height:b.height,
          empty:subject.querySelectorAll('*').length===0})})()`,
      returnByValue: true,
    })
    const raw = r.result?.result?.value
    if (!raw) throw new Error(`页面上找不到 ${clipSelector}`)
    clip = JSON.parse(raw)
    console.log(`裁切 ${clipSelector} → ${Math.round(clip.width)}×${Math.round(clip.height)}`)
    console.log(`背景 ${usedBg}${bg ? '（--bg 指定）' : '（默认柔光）'}`)
    // 画幅是空的说明没填内容，多半是插槽里还没写主体或已被清空
    if (clip.empty) console.warn('⚠ 画幅里没有主体：先往 app/pages/play/cover.vue 的插槽里写好主体再截（背景覆盖层不算主体）')
  }

  const shot = await send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: false,
    ...(clip ? { clip: { ...clip, scale: 1 } } : {}),
  })
  if (!shot.result?.data) throw new Error(`截图失败: ${JSON.stringify(shot)}`)
  writeFileSync(png, Buffer.from(shot.result.data, 'base64'))
  console.log(`截图 ${url} → ${png}`)

  mkdirSync(dirname(out), { recursive: true })
  if (existsSync(out)) console.warn(`⚠ 覆盖已有封面：${out}`)
  const r = spawnSync('npx', [
    '-y', 'sharp-cli', '-i', png, '-o', out,
    'resize', '800', '500', '-f', 'webp', '-q', '80',
  ], { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' })
  if (r.status !== 0) throw new Error('sharp-cli 转换失败')
  console.log(`封面 ${out} (800×500 WebP q80, ${(statSync(out).size / 1024).toFixed(1)} KB)`)
} finally {
  if (ws) ws.close()
  if (child?.pid) {
    if (process.platform === 'win32') {
      spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' })
    } else {
      child.kill()
    }
  }
  rmSync(png, { force: true })
  // Chrome 退出后文件锁不会立刻释放，重试几次再删干净（否则每次留下几十 MB 的 profile）
  for (let i = 0; i < 5; i++) {
    try {
      rmSync(profile, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 })
      break
    } catch {
      await sleep(400)
    }
  }
}
