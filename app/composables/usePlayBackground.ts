// /play 的页面背景：全站常用的几种底纹，选择结果记在浏览器本地
export interface PlayBackground {
  id: string
  label: string
}

export const PLAY_BACKGROUNDS: PlayBackground[] = [
  { id: 'ink', label: '纯墨' },
  { id: 'tile', label: '瓷砖柔光' },
  { id: 'grid', label: '网格' },
  { id: 'stripes', label: '斜纹' },
  { id: 'glow', label: '光晕场' },
]

const STORAGE_KEY = 'sketch:play:bg'

export function usePlayBackground() {
  const current = useState<string>('play-background', () => 'tile')
  const hydrated = ref(false)

  onMounted(() => {
    // URL 参数优先（截图脚本靠它锁定背景），其次本地选择
    const fromQuery = useRoute().query.bg
    if (typeof fromQuery === 'string' && PLAY_BACKGROUNDS.some((b) => b.id === fromQuery)) {
      current.value = fromQuery
    } else {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved && PLAY_BACKGROUNDS.some((b) => b.id === saved)) current.value = saved
    }
    hydrated.value = true
  })

  watch(current, (id) => {
    if (hydrated.value) localStorage.setItem(STORAGE_KEY, id)
  })

  const background = computed(() => PLAY_BACKGROUNDS.find((b) => b.id === current.value) ?? PLAY_BACKGROUNDS[0])
  /** 挂到页面根节点上的类名 */
  const bgClass = computed(() => `play-bg play-bg-${background.value.id}`)

  function setBackground(id: string) {
    if (PLAY_BACKGROUNDS.some((b) => b.id === id)) current.value = id
  }

  return { current, background, bgClass, setBackground, backgrounds: PLAY_BACKGROUNDS }
}
