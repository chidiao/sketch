import { ref, toValue } from 'vue'
import Lenis from 'lenis'
import Snap from 'lenis/snap'

// 多案例/多屏整屏翻页引擎（独立于 useSnapScroll，后者服务手写 .screen 的旧舞台如 GamehubScrollStage）
// 契约：容器内每个直接子级 .deck-screen 占满一屏、承载一个案例；不足两屏不启用翻页
// 无 wrapper 时以 window 为滚动载体；传入 wrapper（如 AppCaseStudy 的内联舞台面板）时
// 以该元素为滚动容器，并把每屏高度同步到 --deck-screen-h
const GESTURE_MIN = 28
const GESTURE_GAP = 200

export function useSnapDeck(
  root: MaybeRefOrGetter<HTMLElement | null>,
  wrapper?: MaybeRefOrGetter<HTMLElement | undefined>,
) {
  const activeIndex = ref(0)
  let lenis: InstanceType<typeof Lenis> | null = null
  let snap: InstanceType<typeof Snap> | null = null
  let detach: (() => void) | null = null
  let observer: ResizeObserver | null = null

  onMounted(() => {
    const rootEl = toValue(root)
    const screens = Array.from(rootEl?.querySelectorAll<HTMLElement>(':scope > .deck-screen') || [])
    if (!rootEl || screens.length < 2) return

    let acc = 0
    let lastAt = 0

    const scrollWrapper = toValue(wrapper)
    lenis = new Lenis({
      ...(scrollWrapper ? { wrapper: scrollWrapper, content: rootEl } : {}),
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
      }
    })

    snap = new Snap(lenis, {
      type: 'lock',
      distanceThreshold: '100%',
      debounce: 0,
      duration: 0.9,
      easing: (t) => 1 - Math.pow(1 - t, 3),
      onSnapComplete: (item) => {
        activeIndex.value = item.index ?? 0
      }
    })

    if (scrollWrapper) {
      // lenis/snap 的 addElements 以 document 坐标算吸附点，与自定义 wrapper 的 scrollTop 不兼容；
      // 改为按相对内容的数值注册，并在 wrapper 尺寸变化时同步刷新（如拆解文档展开导致高度变化）
      const refreshSnaps = () => {
        detach?.()
        rootEl.style.setProperty('--deck-screen-h', `${scrollWrapper.clientHeight}px`)
        const rootTop = rootEl.getBoundingClientRect().top
        const removers = screens.map((el) =>
          snap!.add(Math.max(0, Math.round(el.getBoundingClientRect().top - rootTop)))
        )
        detach = () => removers.forEach((remove) => remove())
      }
      refreshSnaps()
      observer = new ResizeObserver(refreshSnaps)
      observer.observe(scrollWrapper)
    } else {
      detach = snap.addElements(screens, { align: 'start' })
    }
  })

  onBeforeUnmount(() => {
    observer?.disconnect()
    detach?.()
    snap?.destroy()
    lenis?.destroy()
  })

  return { activeIndex }
}
