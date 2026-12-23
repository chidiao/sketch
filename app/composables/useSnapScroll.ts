import { toValue } from 'vue'
import Lenis from 'lenis'
import Snap from 'lenis/snap'

// 整屏滚动：Lenis 平滑滚动 + lenis/snap 的 lock 吸附
// 手势阈值：一次手势累计位移满 24px 才翻一屏，与原站引擎的判定一致
const GESTURE_MIN = 24
const GESTURE_GAP = 180

export function useSnapScroll(
  root: MaybeRefOrGetter<HTMLElement | null>,
  wrapper?: MaybeRefOrGetter<HTMLElement | undefined>,
) {
  let lenis: InstanceType<typeof Lenis> | null = null
  let snap: InstanceType<typeof Snap> | null = null
  let detach: (() => void) | null = null

  onMounted(() => {
    const nodes = Array.from(toValue(root)?.querySelectorAll<HTMLElement>('.screen') || [])
    if (!nodes.length) return

    let acc = 0
    let lastAt = 0

    const scrollWrapper = toValue(wrapper)
    lenis = new Lenis({
      ...(scrollWrapper ? { wrapper: scrollWrapper, content: toValue(root)! } : {}),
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
      easing: (t) => 1 - Math.pow(1 - t, 3)
    })
    detach = snap.addElements(nodes, { align: 'start' })
  })

  onBeforeUnmount(() => {
    detach?.()
    snap?.destroy()
    lenis?.destroy()
  })
}
