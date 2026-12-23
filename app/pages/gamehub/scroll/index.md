# 整屏滚动：Lenis 平滑与吸附

本案例由六个 `.screen` 组成。`GamehubScrollStage` 通过模板 ref 把舞台交给 `useSnapScroll`；滚动引擎只管理输入、平滑滚动、屏幕吸附和卸载清理，屏幕内容与配色留在舞台组件。

## 接入舞台

```vue
<script setup>
const stage = useTemplateRef('stage')
useSnapScroll(stage)
</script>

<template>
  <div ref="stage" class="stage">
    <section class="screen">...</section>
    <!-- 其余屏幕保持同一结构 -->
  </div>
</template>
```

`useSnapScroll` 在 `onMounted` 里读取根节点并收集 `.screen`。节点只在 DOM 挂载后查询，避免 setup 阶段访问浏览器 DOM。

## Lenis 平滑滚动

```ts
lenis = new Lenis({
  autoRaf: true,
  lerp: 0.1,
  smoothKeyboard: true,
  virtualScroll: (data) => {
    if (data.event?.type !== 'wheel') return

    const now = performance.now()
    if (now - lastAt > GESTURE_GAP) acc = 0
    lastAt = now
    acc += data.deltaY

    if (Math.abs(acc) < GESTURE_MIN) {
      data.event.preventDefault()
      return false
    }
    acc = 0
  },
})
```

Lenis 自己驱动 RAF。`lerp: 0.1` 提供平滑惯性，键盘滚动仍交给 Lenis。滚轮增量会先累计：24px 以内的细小输入被拦截；超过阈值后放行一次翻屏。两次滚轮事件间隔超过 180ms 时清空累计量，避免慢速滚动残留到下一次手势。

## 一次手势吸附一屏

```ts
snap = new Snap(lenis, {
  type: 'lock',
  distanceThreshold: '100%',
  debounce: 0,
  duration: 0.9,
  easing: (t) => 1 - Math.pow(1 - t, 3),
})

detach = snap.addElements(nodes, { align: 'start' })
```

`lock` 把手势结果吸附到目标屏起点。吸附使用固定时长和缓出 easing，结束后可及时释放锁；仅靠 `lerp` 收敛可能拖长锁定时间，连续输入会像被吞掉。

## 卸载清理

```ts
onBeforeUnmount(() => {
  detach?.()
  snap?.destroy()
  lenis?.destroy()
})
```

先移除屏幕节点，再销毁 snap，最后销毁 Lenis，避免监听器或 `lenis` 页面状态残留。
