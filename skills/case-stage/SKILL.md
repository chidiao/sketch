---
name: case-stage
description: sketch 项目案例页的舞台规范：不放标题与说明、只留主体内容且垂直水平居中，两种视图几何一致。新增或修改案例组件时使用。
---

# 案例舞台规范

案例页是**纯舞台**，不是内容页。用户明确要求：所有案例**只保留主题内容、居中显示**，标题、说明文字、按钮都不属于案例本身。

## 三条硬约定

1. **不放标题**：案例组件里不写 `<h1>`/`<h2>`、不写「来自 XX 的真实评价」这类原站标题，也不写案例说明。案例名称只出现在首页卡片、站点页列表和 `useHead({ title })` 里。
2. **主体居中**：根容器占满视口（`min-height/height: 100vh` 或 `h-screen`），主体在水平、垂直方向都居中——`display:grid; place-items:center` / `display:flex; align-items:center; justify-content:center` / `flex-direction:column; justify-content:center` 均可。不要靠 `padding-top` 把内容压到某个位置。
3. **两种视图几何一致**：默认视图的 nav 是 `fixed` 不占文档流，全屏视图（`?full=1`）只是隐藏外壳（见 `fullscreen-view`），所以同一个组件在两种 URL 下看到的构图必须相同。封面截全屏视图才等于实际效果。

## 现状对照

| 案例 | 根容器 | 居中方式 |
|---|---|---|
| `gamehub/CompatPanel.vue` | `.vc` `height:100vh` | `display:grid; place-items:center`，内层 `.fit` 424×704 固定 |
| `gamehub/ReviewsPanel.vue` | `.reviews` `min-height:100vh` | `display:flex; flex-direction:column; justify-content:center`，`.rv-wrap` 两行跑马灯 |
| `gamehub/HeroPanel.vue` | `.hero` `min-height:100vh` | `display:flex; align-items:center; justify-content:center`，背景墙绝对定位铺满 |
| `demos/CodeRain.vue` | `min-h-screen w-full` | canvas `absolute inset-0` 铺满，本身就是满屏主体 |
| `demos/PicsumWall.vue` | `min-h-screen pt-nav` + 内层 `.wall-fill`（= `min-height: calc(100vh - var(--nav-h))`） | 大屏多列 grid 铺满、首张跨 2×2；小屏（<640px）单列 |

路径相对 `app/components/`，自动导入名带目录前缀（如 `<GamehubCompatPanel />`），见 `component-layout`。

## 案例页按屏幕分档

远程图片类的案例按屏宽分两档，档位常量集中在一处（如 `PicsumWall.vue` 的 `TIERS`）：小屏（`< 640px`）单列 + 小尺寸，大屏多列（2/3/4）+ 大尺寸，避免手机下载桌面尺寸的图片。

两种布局模式对应两种几何，**不要混用**：

- **大屏铺满**：grid 行用 `1fr`，图片 `absolute inset-0` + `object-cover` 撑满格子，文档高正好等于视口高、不出滚动条；格子比例由视口决定，图片按比例裁切。
- **小屏滚动**：不再靠 grid 行高撑满，改为给方块写 `aspect-ratio` 按比例定高，页面纵向滚动。**请求尺寸的宽高比必须与显示比例一致**，否则 `object-cover` 会裁掉画面两侧。

比例固定一种（如 `PicsumWall.vue` 的 `RATIO = '4 / 3'`），不做风格切换。切换比例会同时改变「格子形状」与「用户看图的习惯」，收益不抵复杂度。

配套两点：根容器用 `overflow-x-hidden`（不是 `overflow-hidden`）让小屏能纵向滚动；悬浮按钮用 `fixed`（不是 `absolute`），否则会跟着长页面沉到底部。

根容器默认写 `min-h-screen`（满屏铺满，页面更高时自然变长）。若该案例页要在默认视图里避开固定 nav，根容器加 `pt-nav`（`--nav-h`，默认视图 56px、全屏视图 0；另有 `pt-nav-2` / `-pt-nav-2` 增减），内容区用 `min-h-[calc(100vh_-_var(--nav-h))]`（或组件内等价类，如 `PicsumWall` 的 `.wall-fill`）而不是 `h-full`（父级只有 `min-height` 时百分比不解析）。见 `fullscreen-view` 的「页面级导航占位」。

`ReviewsPanel` 的标题曾带 `margin-bottom:52px`，去掉标题后靠 `justify-content:center` 自然居中；不要改成 `padding` 补偿。

**适用边界**：本规范只管 `gamehub/` 与 `demos/` 下的案例主体。`common/` 下的展示型组件（如 `Bubble`）是局部可复用件，不占满视口，不受本规范约束。

## 加新案例时

- 页面文件 `app/pages/...` 只放组件 + `useHead`（见 `fullscreen-view`），组件内部自己负责满屏居中。
- 复刻时如果原站靠标题/导航栏把主体推到下方，**去掉那些元素后要重新居中**（`HeroPanel` 就是把原站 `padding-top:196px` 改成 flex 居中）。
- 外壳（图标化的全屏入口 / 退出全屏 + 返回主页）由 `app/components/app/CaseShell.vue` 绝对定位，属于展示层，不算案例内容：进入案例页时隐藏、鼠标移动显现、静止 1.5s 淡出，也不会进入全屏截图；按钮组位置在两种视图下固定，不随全屏切换移动（详见 `fullscreen-view`）。

## 验收

```bash
curl -s "http://localhost:3000/gamehub/reviews?full=1" | grep -c "来自玩家"   # 0，无标题
```

再用 1440×900 视口截图 `/<案例>?full=1`：主体应落在视口中心，上下留白大致对称，画面里没有标题、说明、导航、按钮。
