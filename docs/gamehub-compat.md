# gamehub · compat 右侧动画

原站：https://gamehub.xiaoji.com/zh-cn/

## 效果

一个手机尺寸的「兼容性查询」模拟面板，循环演示：

1. 数字从 0 滚到 244
2. 点击波纹出现
3. 机型选择弹层从下方滑入
4. 选中 Samsung Galaxy S25 Ultra
5. 弹层退出，游戏卡片展开，数字滚到 49

## 实现要点

- 原站是 React 19 + Vite，但动画本身是原生 Web API 手写，没有用动画库。
- 时间轴：`setTimeout` 阶段表，配置 `speed = 1.5`，所有延时除以它，实际约 6.4 秒循环。
- 触发与暂停：`IntersectionObserver` 控制进入视口才播放。
- 状态类：`tp` / `op` / `s3` 三个 class 驱动 CSS `transition`。
- 数字：`requestAnimationFrame` + `1 - (1 - t)³` 缓动。
- 缩放：固定 424×704 画布，用容器尺寸算 `k`，`transform: scale(k)`。
- 减少动态效果：`prefers-reduced-motion` 时直接跳到最终状态。

## 迁移到 Vue 3

- `setTimeout` 阶段表保留，移到 `CompatPanel.vue` 的 `setup` 中。
- `flags` 改为 `ref`，`cqxClass` 改为 `computed`。
- 在 `onBeforeUnmount` 里清理定时器和 `ResizeObserver`。
- 所有 DOM 查询改为模板 ref，避免 SSR 阶段访问 `window`。

## 踩坑

- 封面原图为 240×360（2:3），需给 `img` 加 `aspect-ratio: 2/3` 和 `width/height`，否则加载完会“拉伸抖动”。
- 缩放不能用 `window.innerWidth`，滚动条出现/消失会触发 resize 导致整体缩放跳动；改用容器 `clientWidth/clientHeight` + `ResizeObserver`。
