# 首屏动态背景与实机录屏

案例由倾斜滚动的游戏封面墙、品牌绿呼吸光晕和居中录屏构成。切换到文档模式后，可一边观察舞台，一边查看关键实现。

## 封面墙的无缝滚动

每行先按索引从 12 张封面中取图，再复制一份。动画平移半个轨道宽度，正好回到第二份内容的起点，因此循环时不会跳帧。

```js
const rows = computed(() =>
  Array.from({ length: 4 }, (_, row) => {
    const covers = Array.from(
      { length: COVERS.length },
      (_, index) => COVERS[(index * 5 + row * 3) % COVERS.length],
    )

    return [...covers, ...covers]
  }),
)
```

```css
.hb-row {
  animation: 120s linear infinite hbslide;
}

@keyframes hbslide {
  to {
    transform: translate(-50%);
  }
}
```

## 录屏按可见状态播放

用 `IntersectionObserver` 在舞台进入视口后播放视频，离开视口时暂停，避免页面不可见时继续消耗资源。系统开启减少动态效果时保留 poster 静帧。

```js
videoObserver = new IntersectionObserver(([entry]) => {
  if (entry.isIntersecting && !reduceMotion.value) {
    video.value?.play().catch(() => {})
  } else {
    video.value?.pause()
  }
}, { threshold: 0.2 })

videoObserver.observe(video.value)
```

## 舞台居中

原站靠标题区下方的顶部留白定位主体。复刻去掉标题和按钮后，舞台改为视口居中：

```css
.hero {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}
```

录屏和封面墙素材使用原站 CDN 直链。
