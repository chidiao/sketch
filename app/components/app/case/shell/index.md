# CaseShell

`index.vue` 是案例页外壳。它只负责案例周边的导航操作，不属于案例舞台内容；由默认 layout 在页面级判断后挂载。文档说明用于维护组件实现，不是案例拆解笔记。

## 接口

- `showShell`：是否显示普通模式的外壳与进入全屏按钮。
- `full`：是否处于 `?full=1` 模式；全屏时显示退出按钮，不显示拆解文档按钮。
- `route.meta.shellLinks`：页面可声明的外链数组，每项使用 `href` 和 `label`；外壳统一使用 `Link` 图标。
- `route.meta.caseNotesMode`：`inline`（默认）显示页内切换按钮；`new-tab` 显示打开独立拆解路由的链接。

## 按钮组

按钮从左向右按下表顺序渲染；仅满足显示条件的按钮出现。外壳整体通过 idle 逻辑自动显隐。

| 按钮 | 显示条件 | 功能 |
|---|---|---|
| 全屏展示（`Fullscreen`） | `!full && showShell` | 跳到当前路径并附加 `?full=1`，隐藏导航，进入纯舞台视图 |
| 退出全屏（`Minimize2`） | `full` | 返回当前 `route.path`，退出全屏 |
| 查看拆解 / 返回案例（`BookOpen`） | `route.meta.caseNotes` 且模式为 `inline`（默认） | 切换共享的 `case-notes-visible` 状态；开启时显示拆解文档，关闭时恢复纯舞台 |
| 新标签打开拆解（`BookOpen`） | `route.meta.caseNotesMode === 'new-tab' && !full` | 在新标签打开 `/case-notes${route.path}`，当前案例页保持不变 |
| 返回主页（`Home`） | 外壳已挂载 | 跳转 `/`；普通与全屏模式都有 |
| 页面外链（`Link`） | 每条 `route.meta.shellLinks` | 新标签打开对应 `href`；`label` 用作按钮提示和无障碍名称 |

普通案例视图通常包含「全屏展示」和「返回主页」，有拆解文档时增加文档操作按钮：默认页内切换，`new-tab` 模式打开独立文档页。有声明外链时追加外链按钮。全屏视图包含「退出全屏」「返回主页」及声明的外链。

## 状态与交互

- `useIdleChrome(1500, showShell || full)` 管理外壳显隐。静止 1.5 秒后收起，指针或键盘活动可唤出。
- `route.fullPath` 变化时，普通/全屏切换保持外壳可见以播放按钮交替动画；换页面时重置隐藏状态。
- 案例文档按钮仅在 `route.meta.caseNotes` 且非全屏时显示。点击更新共享的 `case-notes-visible` 状态，由 `CaseStudy` 控制文档面板；离开页面或进入全屏会关闭文档。
- `caseNotesMode: 'new-tab'` 时改用原生新标签链接，避免案例被内嵌滚动容器约束。
- 全屏和文档模式按钮互斥；`TransitionGroup` 用不同 key 交叉过渡，离场项脱离布局流。
- 外链按 `shellLinks` 顺序追加，并与内置按钮共用 idle 显隐。

## 维护边界

- 修改按钮时同步检查 `title`、`aria-label`、条件和 `TransitionGroup` key，避免交叉过渡时挤动布局。
- 全屏视图不能显示文档面板或操作按钮进入封面截图；维持既有 `?full=1` 行为。
- 页面级 `shellLinks` 继续只支持外链；若要加入不同类型操作，再单独扩展接口与渲染逻辑。
- 此 Markdown 是组件旁的内部维护文档。Nuxt Content 只扫描 `skills/**/SKILL.md` 和案例页内的 `index.md`，不会将此文件注册为站点内容。

## 验证

- 检查普通/全屏按钮切换、返回主页、外链和 idle 显隐。
- 带 `caseNotes` 的页面检查文档按钮开关、导航离开重置及进入全屏关闭。
- `caseNotesMode: 'new-tab'` 页面检查独立文档链接及新标签打开。
- 无 `caseNotes` 的页面不应出现文档按钮。
