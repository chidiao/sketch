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

仓库默认已经把 `app/pages/play/` 排除掉了，随笔改完不会被 `git add .` 顺手收走。

- **`.gitignore`** 里有一条 `app/pages/play/`（目录级，以后新增的 page 文件也挡得住）。注意 page 是路由的一部分，ignore 后新克隆会缺这两个路由 —— 基线版本已经提交过，仓库里仍然保留。
- **已跟踪文件靠 `skip-worktree`**：`.gitignore` 对已跟踪文件无效，仓库默认给两个 page 设了 `git update-index --skip-worktree`。效果是 `git status` 看不到随笔改动，`git add .` 也不会把它们收进去。
- **想提交随笔时**先解除开关：`git update-index --no-skip-worktree app/pages/play/index.vue`（cover 同理），提交完再 `git update-index --skip-worktree` 设回去。
- 舞台组件 `app/components/play/` **不在**排除范围内 —— 它是页面几何，随仓库走。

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
- **面板打开时不自动隐藏**：否则面板会连同按钮组一起淡出，用户还没点完就看不见了，所以 `panel` 非空时按钮组强制保持可见。
- 背景预设（`app/assets/css/play.css` 的 `.play-bg-*`）分 **4 类**，面板按组渲染，组之间加浅分割线（`border-white/8`）：

  | 组 | 预设 |
  |---|---|
  | **柔光**（低饱和双色氛围） | 瓷砖柔光 / 紫罗兰柔光 / 天青柔光 / 暖阳柔光 / 玫瑰柔光 |
  | **纹理** | 网格 / 斜纹 |
  | **光晕场** | 光晕场 / 极光场 |
  | **纯色** | 纯墨 |

  分组定义在 `usePlayBackground.ts` 的 `PLAY_BACKGROUND_GROUPS`（组顺序即面板顺序），每个预设用 `group` 字段归类。新增背景时在 `usePlayBackground.ts` 与 `play.css` 两处同步，id 要一一对应。
- 背景选择写 `localStorage['sketch:play:bg']`，所有 /play 页面共用；URL 上的 `?bg=` 优先（截图脚本靠它锁定背景）。

## 自定义背景（agent 出封面时用）

预设里没有跟案例搭的底纹时，**不用改框架**：给舞台组件传 `background` prop。`<Play />` 与 `<PlayCover />` 都有这个 prop。

| 传值 | 效果 |
|---|---|
| 空 / 不传 | **不覆盖**，走页面预设背景（非自定义方案） |
| 类名，如 `play-bg-violet` | 追加成背景覆盖层的 class |
| CSS 字符串，如 `background: #0d0b14; ...` | 作为背景覆盖层的内联 style |

判定规则：值里含 `:` 或 `;` 就算 CSS 字符串，否则算类名（`splitBackground()`，在 `usePlayBackground.ts`）。

写法：

```vue
<PlayCover :background="coverBg">
  <AppCodeBlock :tabs="tabs" />
</PlayCover>
```

```ts
const coverBg = 'background: #0d0b14; background-image: radial-gradient(70% 62% at 32% 30%, #a78bfa4d, transparent 72%)'
```

- 覆盖层是 `fixed inset-0 size-full`，**铺满整个视口**，遮挡页面预设背景；主体在 `z-1`、盖在它上面。
- 覆盖层在画幅之外，所以裁切 `[data-play-stage]` 得到的 800×500 里背景也是满的。
- **主体与背景分开**：主体留在默认插槽（72px 留白、居中），背景层单独铺，互不影响。
- 「画幅是空的」检测只看主体插槽（`[data-play-subject]`），背景不算主体。
- **面板里没有自定义入口**：背景预设只有 4 类固定档位，自定义是出封面时的临时手段，不进用户界面，也不改 `usePlayBackground` 的预设逻辑。

## 封面台：出封面的流程

`/play/cover` 默认空白：画幅是**一个没有任何装饰的 800×500 方块**（不要圆角、描边、阴影、外框），自身透明，底色来自整页背景。组件展示页是内容页、不是满屏舞台，`?full=1` 那条链路对它不适用，所以组件封面走这里。

需要出封面时（默认链路做不到，或用户明确要求用这条路）：

1. **写主体** → 写进 `app/pages/play/cover.vue` 的插槽里（例如 `<UiBubble bare :size="120" :gap="28" :colors="[...]" />`）。
2. **截取** → `node skills/cover-capture/capture.mjs components/<slug>`（见 `cover-capture`），按 `[data-play-stage]` 元素裁切，输出 `public/covers/components/<slug>.webp`。画幅是空的时候脚本会警告。
3. **不必立刻擦除** → 出完封面把主体留在插槽里。下次有新的封面需求时，**先擦掉旧主体再写新的**，否则两个主体会叠在同一张画幅里。

构图约定：主体在画幅正中，四周留白 72px（封面台的固定内边距）。展示型组件要能直接摆在任意背景上时，加 `bare` 之类的开关 prop（泡泡组件的 `bare` 会去掉舞台底色与内边距）。

## 验收

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/play
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/play/cover
```

- `/play/**` 页面没有导航栏、默认空白；背景类名挂在页面根节点上。
- 空内容时**没有滚动条**（`documentElement.clientWidth === window.innerWidth`）；内容更高时在根节点内部滚动。
- 封面台画幅正好 800×500、没有任何装饰外框；填充主体后主体居中（偏差 0px），四周留白均匀。
