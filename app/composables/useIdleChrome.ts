import { toValue } from 'vue'

// 外壳控件的 idle 显隐：指针/按键唤出，静止后淡出
export function useIdleChrome(idleMs = 3000, enabled: MaybeRefOrGetter<boolean> = true) {
  const visible = ref(false)
  let timer
  let suppressUntil = 0

  function reveal() {
    visible.value = true
    clearTimeout(timer)
    timer = setTimeout(() => { visible.value = false }, idleMs)
  }

  function show() {
    if (!toValue(enabled)) return
    if (Date.now() < suppressUntil) return
    reveal()
  }

  function hide() {
    visible.value = false
    clearTimeout(timer)
  }

  function reset() {
    hide()
    suppressUntil = Date.now() + 600
  }

  onMounted(() => {
    reset()
    window.addEventListener('pointermove', show)
    window.addEventListener('pointerdown', show)
    window.addEventListener('keydown', show)
  })

  onBeforeUnmount(() => {
    clearTimeout(timer)
    window.removeEventListener('pointermove', show)
    window.removeEventListener('pointerdown', show)
    window.removeEventListener('keydown', show)
  })

  return { visible, show, hide, reset, reveal }
}
