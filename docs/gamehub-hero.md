# gamehub · 首屏动态背景 + 居中实机录屏

原站：https://gamehub.xiaoji.com/zh-cn/

需求：只复刻首屏的**动态背景**和**居中手机播放**，原站的大标题、副标题、下载按钮、导航一律不保留。

## 原站结构（React 19 + Vite，逆向自 `/assets/index-DB_hjho8.js` 与 `index-BXrdAe4x.css`）

```
section.hero
├── div.hero-bg[aria-hidden]        ← 动态背景
│   └── div.hb-wall
│       └── div.hb-row × 4         ← 每行 24 张 img（12 张 × 2）
├── div.wrap.hero-txt              ← 标题 / 副标题 / 下载按钮（本次不保留）
└── div.stage.rv-in                ← 居中主体
    └── div.land.glass > div.scr > video
```

## 动态背景

- 12 张游戏封面 `https://gamehub.xiaoji.com/assets/<hash>.webp`。
- 4 行，第 r 行按 `covers[(n*5 + r*3) % 12]` 取 12 张再 `concat` 自己一遍；奇数行 `margin-left:-160px`。
- `.hb-wall`：`opacity:.32`、`translate(-50%,-50%) perspective(1400px) rotateX(34deg) rotate(-10deg)`，形成倾斜透视墙；`top:46%`。
- `.hb-row`：`animation:120s linear infinite hbslide`，偶数行 `150s` + `reverse`；`@keyframes hbslide { to { transform: translate(-50%) } }`。因为每行正好是「一份 + 一份」，移动 -50% 时回到视觉原点，无缝。
- 三层压暗：`.hero-bg` 的 `mask-image:radial-gradient(64% 52% at 50% 30%, #00000024 32%, #000 88%)`；`.hero-bg:after` 的纵向 `linear-gradient`；图片自身 `filter:saturate(.75) brightness(.84)`。
- `.stage:before` 品牌绿呼吸光晕（6s `breathe`）、`.stage:after` 透视网格地面，属于舞台氛围，一并保留。

## 居中播放

- `.stage` `max-width:880px`、`perspective:1800px`；`.land.glass` 玻璃框（`backdrop-filter:blur(18px) saturate(1.4)` + 内阴影 + 斜向高光 `:after`）；`.scr` `aspect-ratio:2400/1080`。
- 视频 `https://gamehub-cdn.youwo.com/uploads/homepage/220edafcaw.mp4`（约 9.9MB，1600×720，时长 49.67s），`autoplay muted loop playsInline`，poster 为 `/assets/homepage-poster-zh.jpg`。画面内容是手柄墙中央的手机在运行游戏，所以「手机播放」实际是这个横屏录屏，不是竖屏手机模型。
- 首页封面 `public/covers/gamehub/hero.webp` 定格在**视频第 21s**（游戏库 UI + Tomb Raider 画面）：`node skills/cover-capture/capture.mjs gamehub/hero --video-time 21 --wait 800`，脚本同时把循环 CSS 动画同步到 21s。换帧只改 `--video-time` 的秒数。
- 原站用 `IntersectionObserver(threshold:.2)`：进入视口 `play()`，离开 `pause()`；卸载时用 `useRef` 记住 `currentTime`，切语言回来后恢复。本站单语言，省略进度恢复。
- `prefers-reduced-motion` 时原站把 video 换成 poster 静态图；本项目同样处理，并关掉行滚动、呼吸光晕与入场过渡。

## 迁移到 Vue 3

- 状态改为 `ref`：`entered` / `reduceMotion`；`rows` 用 `computed` 生成。
- 两个 `IntersectionObserver` 放 `onMounted`，`onBeforeUnmount` 里 `disconnect()` 并 `pause()`，避免 SSR 访问 `window`。
- CSS 基本照搬原站，放在 `HeroPanel.vue` 的 `<style scoped>` 里；只把 `.hero` 改成 `min-height:100vh` 的 flex 居中（原站靠 196px 顶部 padding 把舞台压在标题下方，去掉文案后必须重新居中）。

## 素材约定

沿用 `skills/icons/SKILL.md` 与 `cover-capture` 的约定：复刻组件内部**优先用原站素材**，`webp` / `mp4` / `poster` 全部走原站直链，不落地到 `public/`，也不替换成 lucide 或自绘图。已验证这些 URL 无防盗链（带 `Referer: http://localhost:3000/` 仍返回 200/206）。

## 踩坑

- 视频 9.9MB，首屏只 `preload="metadata"`，poster 先占位，避免首屏被大文件拖慢。
- `translate(-50%)` 是单值语法（等价于 `translateX(-50%)`），不要写成 `translate(-50%, -50%)`，否则行会纵向错位。
- `.stage .land { transform: scale(var(--sc,.94)) }` 与 `.rv-in` 入场 transform 作用在不同元素上，别合并，否则入场动画会被缩放覆盖。
