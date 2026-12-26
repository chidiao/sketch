---
name: play
description: Sketch 的 /play 随笔场：不出导航栏的空白画布分类，模板就是 page 文件本身、提交边界手动控制；页面只呈现结果，不在页面里输入运行。涉及 /play 路由、画布、背景与封面台时使用。
---

# /play 随笔场

## 定位

`/play` 是一个**不出现在导航栏**的分类，只从首页 hero 的入口按钮进入（`app/pages/index.vue`）。它提供若干**预设**：每个预设 = 一条路由 + 一块空白画布 + 一个插槽。

预设清单在 `app/data/play.ts`（`playPresets`），由悬浮按钮组的「预设」面板读取。

| 路由 | 预设 | 画布 |
|---|---|---|
| `/play` | 随笔广场 | 整屏 |
| `/play/cover` | 封面 / 截图台 | 固定 800×500 |

## 三条硬规矩

1. **页面默认空白。** 预设页不预置任何主体、不放说明文字、不放控件；打开就是一块干净的画布。封面台尤其如此：画幅里默认什么都没有，避免截图拍进不该有的东西。
2. **代码只在代码层面。** 页面不提供编辑器，不在浏览器里输入运行。页面只是仓库里那份代码的结果。
3. **背景属于整页。** 背景预设挂在页面根节点（布局层），不是挂在某个主题区或画幅上。

## 你在 IDE 里改哪个文件

**就是 page 文件本身**：

| 预设 | 改这个文件 | 往哪写 |
|---|---|---|
| `/play` 随笔广场 | `app/pages/play/index.vue` | `<Play>` 插槽里 |
| `/play/cover` 封面台 | `app/pages/play/cover.vue` | `<PlayCover>` 插槽里 |

舞台（画布与几何）在 `app/components/play/<预设>.vue`，只管画布和暴露 `<slot />`；**内容全部写在 page 的插槽里**。改完 HMR 一下页面就跟着变。

## 装配关系

| 文件 | 角色 | 自动导入名 |
|---|---|---|
| `app/pages/play/<预设>.vue` | **模板**：画什么写在这（插槽里） | — |
| `app/components/play/<预设>.vue` | 舞台：只管画布与 `<slot />` | `<Play<预设>>` |

舞台与内容分开放，是为了画面几何（画幅尺寸、留白、居中）不被内容改动牵连。

## 提交边界（手动控制）

不做自动化，就两步：

1. 随笔写在 page 的插槽里。
2. 满意了**手动提交**这个 page —— 这次提交就是模板更新。

想在提交前保护随笔不被 `git add .` 顺手收走，两种办法：

- **还没跟踪**：把该 page 加进 `.gitignore`（仓库里预留了注释掉的规则，见 `.gitignore` 末尾）。注意 page 是路由的一部分，ignore 后新克隆会缺这个路由。
- **已经跟踪**：`.gitignore` 对已跟踪文件无效，用 `git update-index --skip-worktree <文件>`（这才是对已跟踪文件生效的开关）。

## 布局

- `/play/**` 统一用 `app/layouts/play.vue`：只渲染 `AppPlayShell` + 页面内容，**没有导航栏**，方便截图与投屏。
- 布局根节点：`h-screen overflow-y-auto` + 背景类名（`play-bg play-bg-*`）。
  - **固定一屏**：内容更高时在根节点内部滚动，文档本身不出滚动条。
  - `html:has(.play-bg) { overflow-y: hidden }`（在 `play.css`）负责压掉文档级滚动条。Nuxt 开发模式的错误浮层里有个 `sr-only` 活区绝对定位在视口底边外 1px，会给正好一屏的页面加出 15px 滚动条（生产构建里没有这个元素）。
- 页面根容器用 `min-h-screen`，**不加 `pt-nav`**（没有导航就没有占位）。
- 不接全屏视图（`?full=1` 是给带导航的案例页用的），`/play` 本身已经是纯净画面。

## 悬浮按钮组

`app/components/app/play/shell/index.vue`（`<AppPlayShell />`）是页面上唯一的常驻控件：

- 位置 `fixed left-6 top-6`（没有导航，不用案例外壳的 `top-[72px]`）。
- 按钮：预设面板、背景面板、返回主页。两个面板互斥展开。
- **没有收起按钮**：显隐走 `useIdleChrome(1500)`，初始隐藏，指针/按键唤出，静止 1.5s 淡出 —— 无头截图时没有指针事件，按钮组始终不入镜。
- 背景预设（`app/assets/css/play.css` 的 `.play-bg-*`）取自全站常用底纹：纯墨 / 瓷砖柔光 / 网格 / 斜纹 / 光晕场。新增背景时在 `usePlayBackground.ts` 与 `play.css` 两处同步。
- 背景选择写 `localStorage['sketch:play:bg']`，所有 /play 页面共用；URL 上的 `?bg=` 优先（截图脚本靠它锁定背景）。

## 封面台：出封面的流程

`/play/cover` 默认空白：画幅是**一个没有任何装饰的 800×500 方块**（不要圆角、描边、阴影、外框），自身透明，底色来自整页背景。组件展示页是内容页、不是满屏舞台，`?full=1` 那条链路对它不适用，所以组件封面走这里。

需要出封面时（默认链路做不到，或用户明确要求用这条路）：

1. **临时填充主体** → 写进 `app/pages/play/cover.vue` 的插槽里（例如 `<UiBubble bare :size="120" :gap="28" :colors="[...]" />`）。
2. **截取** → `node skills/cover-capture/capture.mjs components/<slug>`（见 `cover-capture`），按 `[data-play-stage]` 元素裁切，输出 `public/covers/components/<slug>.webp`。画幅是空的时候脚本会警告。
3. **清空** → 把插槽内容删掉，页面回到空白。

构图约定：主体在画幅正中，四周留白 72px（封面台的固定内边距）。展示型组件要能直接摆在任意背景上时，加 `bare` 之类的开关 prop（泡泡组件的 `bare` 会去掉舞台底色与内边距）。

## 验收

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/play
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/play/cover
```

- `/play/**` 页面没有导航栏、默认空白；背景类名挂在页面根节点上。
- 空内容时**没有滚动条**（`documentElement.clientWidth === window.innerWidth`）；内容更高时在根节点内部滚动。
- 封面台画幅正好 800×500、没有任何装饰外框；填充主体后主体居中（偏差 0px），四周留白均匀。
