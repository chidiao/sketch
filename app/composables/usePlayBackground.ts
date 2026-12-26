// /play 的页面背景：4 类预设，选择结果记在浏览器本地

export interface PlayBackground {
  id: string
  label: string
  /** 所属分组；面板按组渲染，组之间加浅分割线 */
  group: string
}

/** 预设分 4 类，数组顺序即面板里的上下顺序 */
export interface PlayBackgroundGroup {
  id: string
  label: string
}

export const PLAY_BACKGROUND_GROUPS: PlayBackgroundGroup[] = [
  { id: 'soft', label: '柔光' },
  { id: 'texture', label: '纹理' },
  { id: 'glow', label: '光晕场' },
  { id: 'plain', label: '纯色' },
]

export const PLAY_BACKGROUNDS: PlayBackground[] = [
  { id: 'tile', label: '瓷砖柔光', group: 'soft' },
  { id: 'violet', label: '紫罗兰柔光', group: 'soft' },
  { id: 'azure', label: '天青柔光', group: 'soft' },
  { id: 'amber', label: '暖阳柔光', group: 'soft' },
  { id: 'rose', label: '玫瑰柔光', group: 'soft' },
  { id: 'grid', label: '网格', group: 'texture' },
  { id: 'stripes', label: '斜纹', group: 'texture' },
  { id: 'glow', label: '光晕场', group: 'glow' },
  { id: 'aurora', label: '极光场', group: 'glow' },
  { id: 'ink', label: '纯墨', group: 'plain' },
]

const STORAGE_KEY = 'sketch:play:bg'

/**
 * 背景覆盖的两种写法：传类名就追加 class，传 CSS 字符串就当内联 style。
 * 空值 = 不覆盖，走页面预设背景。
 */
export function splitBackground(value?: string): { class?: string; style?: string } {
  const v = value?.trim()
  if (!v) return {}
  return /[:;]/.test(v) ? { style: v } : { class: v }
}

export function usePlayBackground() {
  const current = useState<string>('play-background', () => 'tile')
  const hydrated = ref(false)
  /** URL 指定的背景不落盘：截图脚本的 ?bg= 不该改掉用户自己的选择 */
  const pinned = ref(false)

  onMounted(() => {
    const fromQuery = useRoute().query.bg
    if (typeof fromQuery === 'string' && PLAY_BACKGROUNDS.some((b) => b.id === fromQuery)) {
      current.value = fromQuery
      pinned.value = true
    } else {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved && PLAY_BACKGROUNDS.some((b) => b.id === saved)) current.value = saved
    }
    hydrated.value = true
  })

  watch(current, (id) => {
    if (!hydrated.value || pinned.value) return
    localStorage.setItem(STORAGE_KEY, id)
  })

  const background = computed(() => PLAY_BACKGROUNDS.find((b) => b.id === current.value) ?? PLAY_BACKGROUNDS[0])
  /** 挂到页面根节点上的类名 */
  const bgClass = computed(() => `play-bg play-bg-${background.value.id}`)
  /** 面板按组渲染，组间加浅分割线 */
  const groups = computed(() =>
    PLAY_BACKGROUND_GROUPS.map((g) => ({
      ...g,
      items: PLAY_BACKGROUNDS.filter((b) => b.group === g.id),
    })),
  )

  function setBackground(id: string) {
    pinned.value = false
    if (PLAY_BACKGROUNDS.some((b) => b.id === id)) current.value = id
  }

  return { current, background, backgrounds: PLAY_BACKGROUNDS, groups, bgClass, setBackground }
}
