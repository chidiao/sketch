---
name: cover-capture
description: 为 sketch 项目的官网卡、复刻案例与自有案例生成首页 grid 卡片封面。需要截取官网首页 / 截取本地案例运行画面、压缩到 800×500 WebP 时使用。
---

# 案例封面截图与压缩

新增案例时用本流程生成首页卡片封面。四类来源不同，**规格完全相同**：

| 来源 | 截什么 | 路径 |
|---|---|---|
| 官网卡 | 外链官网首屏 | `public/covers/<站点 slug>.webp` |
| 复刻案例 | 本站 `/<站点>/<案例>?full=1` 纯净画面 | `public/covers/<站点>/<案例>.webp` |
| 自有案例 | 本站 `/demos/<slug>?full=1` 纯净画面 | `public/covers/demos/<slug>.webp` |
| 组件卡 | 本站 `/play/cover` 的 800×500 画幅（按元素裁切） | `public/covers/components/<slug>.webp` |

## 0. 只有空封面才动，其余一律不碰

**判断依据是「这个条目有没有封面」，不是封面长什么样。**

| 状态 | 做法 |
|---|---|
| 图片封面（`/covers/xxx.webp`） | **不更新、不替换、不提醒** |
| 文字封面（如 `cover: 'Bubble'`） | **不更新、不替换、不提醒** |
| 柔光占位（`cover: ''`） | 空封面 → 可以生成，生成前问用户一句要截哪几个 |

- 案例代码改过、封面可能过期 —— **也不要提醒**。封面是主观挑图，跟代码正确性无关，用户没提就当它没问题。
- 用户明确说「重新截封面 / 封面不对」→ 才可以跑 `capture.mjs` 覆盖同名文件。
- 官网卡、复刻案例、自有案例的封面一旦存在就都属于「不碰」。
- 反过来：条目封面为空时是**该补**的缺口，可以主动提出「这个条目还没封面，要不要截」，但要等用户点头再跑脚本。

## 1. 官网卡：截外链官网

用系统 Chrome 无头模式截目标官网首页（本机已验证路径）：

```bash
"/c/Program Files/Google/Chrome/Application/chrome.exe" \
  --headless=new --disable-gpu --no-sandbox --hide-scrollbars \
  --window-size=1440,900 --virtual-time-budget=8000 \
  --screenshot="D:/git/sketch/public/covers/<slug>.png" \
  "https://目标官网/"
```

- `--window-size=1440,900`：8:5 首屏，和卡片比例一致；`--virtual-time-budget=8000` 等动画/图片加载完。
- 官方示例：`/covers/gamehub.webp` 来自 `https://gamehub.xiaoji.com/zh-cn/`。
- 官网卡是 `app/data/cases.ts` 中 `category: 'case'` 且 `external: true` 的普通条目，封面与外链地址直接维护在该条目上。

## 2. 本地案例：截纯净画面（推荐一键脚本）

案例在项目内运行，但站点带 nav 和外壳按钮，直接截会把外壳拍进封面。用全屏视图（`?full=1`，见 `fullscreen-view` skill）+ CDP 截图，已封装成脚本：

```bash
cd "D:/git/sketch"
node skills/cover-capture/capture.mjs code-rain                 # 自有案例 → /demos/code-rain?full=1
node skills/cover-capture/capture.mjs gamehub/timeline        # 复刻案例 → /gamehub/timeline?full=1
node skills/cover-capture/capture.mjs gamehub/hero --wait 6000 --port 3001
```

参数与推导规则（`skills/cover-capture/capture.mjs`）：

| 参数 | 默认 | 说明 |
|---|---|---|
| 第 1 个参数 | 必填 | `<slug>` 视为自有案例；含 `/` 的 `<site>/<case>` 视为复刻案例；`components/<slug>` 视为组件卡（走 `/play/cover` 舞台） |
| `--wait` | 4000 | 资源就绪后再等动画的毫秒数（视频类 6000，Canvas 类 4000，跑马灯 3500） |
| `--port` | 3000 | dev server 端口 |
| `--debug-port` | 9224 | CDP 端口；连续批量生成时换开避免冲突 |
| `--min-images` | 0 | 就绪条件再加一条：已解码图片数 ≥ N。异步出图的 demo 必填（如图墙 `--min-images 10`） |
| `--video-time` | 无 | 精确帧：暂停视频并 seek 到指定秒（见下节） |
| `--scroll <px>` | 无 | 截取前先滚动到指定像素位置：滚动驱动的案例要定格在某一帧/某一屏（见下节） |
| `--bg <id>` | 柔光优先（默认 `tile`） | 组件卡专用：指定封面台的背景预设（`ink` / `tile` / `violet` / `azure` / `amber` / `rose` / `grid` / `stripes` / `glow` / `aurora`） |
| `--clip <选择器>` | 组件卡为 `[data-play-stage]` | 按元素矩形裁切而不是截整屏；组件卡走画幅裁切，其它来源仍截整屏 |

**注意就绪判断的盲区**：脚本等的是「非 lazy 图片全部 complete」，页面里只有 logo 之类的小图时它会**立刻**判定就绪，异步内容（接口拉数据后才渲染的 demo）还没出来就被截了。纯靠 `--wait` 兜底不稳（外网 CDN 一慢就截到骨架屏，图墙曾多次产出 3.9KB 的空图）。**异步出图的 demo 一律加 `--min-images`**：图墙是 logo + 9 张 picsum = 10 张，全部解码完才算就绪。

```bash
node skills/cover-capture/capture.mjs picsum --wait 4000 --min-images 10
```

脚本做的事：
1. 启动系统 Chrome（`--headless=new --window-size=1440,900 --remote-debugging-port=<debug-port>`）
2. CDP 连上后 `Emulation.setDeviceMetricsOverride` 固定 1440×900，导航到 `http://localhost:<port>/<rel>?full=1`
3. 轮询等 `readyState`、非 lazy 图片、视频 `readyState>=2`、已解码图片数 ≥ `--min-images`（最多 18s，未达成会打警告），再等 `--wait` 让动画进入有内容的一帧
4. `Page.captureScreenshot` 存临时 PNG → `npx -y sharp-cli ... resize 800 500 -f webp -q 80` → 对应 webp 路径（目标已存在时打「⚠ 覆盖已有封面」警告）
5. 关 Chrome（Windows 用 `taskkill /T`）、删临时 PNG 与 profile（`.cover-*.png`、`.cover-chrome-*`、`.tmp-*` 已在 `.gitignore`）

**为什么必须 CDP**：localhost 页面带 Nuxt dev 的 HMR 长连接，`chrome --screenshot` 直接截会卡住不退出；CDP 截完主动关闭进程即可。也不要用 `file://` 静态快照，Canvas / 视频类案例需要真实执行 JS 才有画面。

**不要复用别的项目现成缩略图，也不要一站点共用一张**：首页现在以案例为单位，每个案例一张实拍封面；**已有封面（图片或文字）一律不主动重截，也不提醒用户**（见第 0 节）。

### 精确帧：视频类案例

视频每帧画面差别很大，靠「等 N 秒再截」不可控。用 `--video-time <秒>` 定格指定时刻：

```bash
node skills/cover-capture/capture.mjs gamehub/hero --video-time 21 --wait 800
```

脚本在资源就绪后：
1. `autoplay=false; loop=false; pause()` 先停掉自动播放（否则 IntersectionObserver 的 `play()` 与 loop 会让时间继续走）
2. `video.currentTime = t`，等 `seeked` 事件（最多 15s），再 `pause()` 兜底；`t` 超过时长会夹到 `duration - 0.04`
3. `document.getAnimations().filter(a => a.effect.getTiming().iterations === Infinity)` 里的循环 CSS 动画也 `pause()` + `currentTime = t*1000`，让背景墙和视频**定格在同一时刻**，整张封面是同一帧的画面
4. 打印实际状态 `duration / currentTime / paused / readyState / animationCount`，再等 `--wait` 让该帧完成绘制后截图

`--wait` 在有 `--video-time` 时可以调小到 500–800ms（画面已固定，不需要再等动画跑）。实测 `gamehub/hero` 视频时长 49.67s、5 个循环动画；目前封面用第 21s（游戏库 UI + Tomb Raider 画面）。想换帧只改秒数重跑，其它案例不受影响。

**为什么不用 ffmpeg/ffprobe**：素材是原站直链，不落地到 `public/`，封面要反映本站真实渲染（含玻璃框、透视背景墙），所以仍在浏览器里定格截屏，而不是离线抽帧。

### 精确帧：滚动驱动的案例

滚动驱动的案例（帧序列、滚动动画）靠 `--wait` 等不到确定画面，要用 `--scroll` 定格到某个滚动位置：

```bash
node skills/cover-capture/capture.mjs frame-scroll --scroll 2231 --wait 1500
```

脚本会 `window.scrollTo(0, N)` 后回读实际位置：页面可能还没渲染出足够的可滚动高度（此时滚动被钳到 0），所以脚本每 300ms 重试一次，直到实际位置与目标相差 ≤ 2px 才继续，最多 20 次；随后再等 800ms 让该帧绘制完成。

**位置怎么算**：帧序列类案例的进度与帧号线性对应。目标位置 = 区域起点 + (目标帧索引 / (帧数 - 1)) × 可滚动距离。例：24 帧序列的第 18 帧（索引 17）在 1440×900 下为 900 + (17 / 23) × 1801.8 ≈ 2231。

## 3. 规格要求

| 项 | 值 |
|---|---|
| 尺寸 | **800 × 500（8:5 = 1.6），固定不变** |
| 格式 | WebP，quality 80 |
| 目标体积 | < 100KB（实测官网 26KB / 复刻案例 9–18KB / 自有 38KB） |
| 路径 | 官网 `public/covers/<slug>.webp`；复刻 `public/covers/<站点>/<案例>.webp`；自有 `public/covers/demos/<slug>.webp` |
| 命名 | 官网与站点同名；案例与路由末段同名；自有与 demo 的 `slug` 同名 |
| 截图视口 | 1440 × 900（同为 8:5，缩放不裁切） |

**比例是全站固定的：8:5（1.6）= 800×500。** 首页卡片 `aspect-ratio: 8/5`、封面 `aspect-ratio: 8/5` 都锁这个值。新案例截图一律压成 800×500，不要改比例——否则封面会被裁切或留空，破坏首页一致性。若真要换比例，必须同时改 `app/components/app/case/Card.vue` 的 aspect 类、`capture.mjs` 的 resize 参数和本表。

封面完整展示（`object-fit: cover` + 容器同比例，不裁切），两行信息条在封面下方的独立区域，不叠加在封面上（见 `home-card`）。

手压外链官网 PNG 时：

```bash
cd "D:/git/sketch"
npx -y sharp-cli \
  -i public/covers/<slug>.png -o public/covers/<slug>.webp \
  resize 800 500 -f webp -q 80
```

确认 WebP 输出尺寸和体积后，再清理源 PNG。

## 4. 注册到首页

- 复刻案例：`app/data/cases.ts` 中对应 `category: 'case'` 条目加 `siteId` / `label` / `short` / `cover` / `hue`（卡片第一行是站点名，第二行是 `short`）。
- 自有案例：`app/data/cases.ts` 中对应 `category: 'demo'` 条目加 `label` / `short` / `cover`。
- 组件卡：`app/data/cases.ts` 中对应 `category: 'component'` 条目加 `label` / `short` / `cover` / `hue` / `to`。
- 项目卡：`app/data/cases.ts` 中对应 `category: 'project'` 条目，当前经 `SHOW_PROJECTS_SECTION` 并入「随笔」。
- 首页 `index.vue` 按 `category` 过滤后自动拼成各分区 grid，不需要改首页代码。
- 改 `cover` 字段的路径指向同样属于「动封面」，已有封面不主动换（第 0 节）；只有 `cover: ''` 的空条目才值得补。

### 组件卡封面：走 `/play/cover` 画幅

组件展示页是**内容页**（标题 + 说明 + 预览区 + Props），不是满屏舞台，也不进全屏视图（见 `fullscreen-view`），所以「截 `?full=1` 纯净画面」链路对它不适用。组件封面改由 `/play/cover` 封面台产出（见 `play` skill）：

```bash
node skills/cover-capture/capture.mjs components/bubble
node skills/cover-capture/capture.mjs components/bubble --bg glow
```

推导规则：`components/<slug>` → 打开 `/play/cover`（`--bg` 会追加成 `?bg=<id>`），等画面就绪后**按 `[data-play-stage]` 元素矩形裁切**，输出 `public/covers/components/<slug>.webp`。画幅本身就是 800×500，裁切后不需要再变形缩放。

- **封面台默认是空白的**：画幅里什么都没有。出封面时先把主体写进 `app/pages/play/cover.vue` 的插槽里。**截完不必清空**；下次要出别的封面时，先擦掉旧主体再写新的。
- 画幅是空的时候脚本会打警告「画幅是空的」，说明还没填内容。
- 背景由 `?bg=` 锁定，同一条命令每次跑出来的封面一致。
- **背景默认取柔光**：按「柔光 > 光晕场/纹理 > 纯黑」挑底纹（当前默认 `tile`），色调更贴主体；用户 `--bg <id>` 指定的优先。
- **半透明 / 毛玻璃的组件要留意吸色**：`backdrop-filter` 会把底纹透进组件内部，代码区之类的深色面可能被染绿发浑。发浑就 `--bg` 换一个更干净的底纹，或 `--bg ink`。
- **背景按组件挑**：优先选色调跟主体搭的柔光（比如代码块配紫、彩色主体配中性）。首页卡片并排，想统一就挑同一款。
- **预设里没有搭的就自己铺背景**：在 `app/pages/play/cover.vue` 里给 `<PlayCover>` 传 `background` prop（类名或 CSS 字符串），覆盖层会铺满视口并遮住页面背景（见 `play` skill）。脚本不用加参数。
- 画幅元素带 `data-play-stage` 标记；新增别的「画幅页」时，用 `--clip <选择器>` 指定裁切对象即可。
- `AppCaseCard` 的 `cover` 支持三态：图片路径、文字、空。组件卡用实拍封面时写 `cover: '/covers/components/<slug>.webp'`；写 `'Bubble'` 这类非路径字符串会渲染成 8:5 渐变文字封面；`''` 是柔光占位块（见 `home-card`）。

规格不变：800×500 WebP q80 < 100KB。

```ts
// app/data/cases.ts
{ id: 'gamehub-reviews', category: 'case', siteId: 'gamehub', label: '盖世游戏', short: '评论滚动动画', cover: '/covers/gamehub/reviews.webp', hue: [...], to: '/gamehub/reviews' }
```

## 验收

```bash
curl -s -o /dev/null -w "%{http_code} %{size_download}\n" http://localhost:3000/covers/gamehub/reviews.webp
curl -s -o /dev/null -w "%{http_code}\n" "http://localhost:3000/gamehub/reviews?full=1"
curl -s -o /dev/null -w "%{http_code} %{size_download}\n" http://localhost:3000/covers/components/bubble.webp
curl -s -o /dev/null -w "%{http_code}\n" "http://localhost:3000/play/cover"
```

应为 `200`、封面体积 < 100KB；再打开 webp 目视确认：**画面里不能有 nav、返回按钮、全屏入口、案例标题**，主体居中（见 `case-stage`），且动画/视频类案例要有实际内容（不是空背景）。组件卡封面还要额外确认：主体在画幅里居中、四周留白均匀，背景预设与预期一致。
