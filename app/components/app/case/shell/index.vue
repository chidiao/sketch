<script setup>
// 案例页外壳
import { Link, Fullscreen, Home, Minimize2, BookOpen } from '@lucide/vue'

const props = defineProps({
  showShell: { type: Boolean, default: false },
  full: { type: Boolean, default: false },
})
const route = useRoute()
const caseNotesVisible = useState('case-notes-visible', () => false)
const hasCaseNotes = computed(() => Boolean(route.meta.caseNotes))
const notesMode = computed(() => route.meta.caseNotesMode || 'inline')
const caseNotesPath = computed(() => `/case-notes${route.path}`)

// 页面级追加的外链按钮，图标固定为 Link
const shellLinks = computed(() => route.meta.shellLinks || [])

const toggleCaseNotes = () => {
  caseNotesVisible.value = !caseNotesVisible.value
  reveal()
}

const { visible: chromeVisible, show: showChrome, reset, reveal } = useIdleChrome(1500, () => props.showShell || props.full)

// 只切换全屏模式时保持外壳可见，好让新旧按钮的交替动画能被看到；换页面才收起
const isFullPath = (p) => /[?&]full=1(?:&|$)/.test(p || '')
watch(() => route.fullPath, (to, from) => {
  const samePage = to.split('?')[0] === from?.split('?')[0]
  if (!samePage || isFullPath(to)) caseNotesVisible.value = false
  if (samePage && isFullPath(to) !== isFullPath(from)) reveal()
  else reset()
})

const fullTo = computed(() => ({ path: route.path, query: { ...route.query, full: '1' } }))
</script>

<template>
  <div
    v-if="showShell || full"
    class="fixed left-6 top-[72px] z-50 transition-opacity duration-500"
    :class="chromeVisible ? 'opacity-100' : 'pointer-events-none opacity-0'"
    @pointerenter="showChrome"
  >
    <TransitionGroup
      tag="div"
      class="relative flex items-center gap-2"
      enter-from-class="translate-x-3 scale-90 opacity-0"
      enter-to-class="translate-x-0 scale-100 opacity-100"
      leave-active-class="absolute left-0 top-0"
      leave-from-class="translate-x-0 scale-100 opacity-100"
      leave-to-class="-translate-x-3 scale-90 opacity-0"
    >
      <NuxtLink
        v-if="!full && showShell"
        key="enter-full"
        :to="fullTo"
        class="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/14 bg-[#0b0c0e]/70 text-white/75 backdrop-blur-md transition-all duration-300 ease-out hover:border-[#d2ff30]/50 hover:text-[#d2ff30]"
        title="全屏展示"
        aria-label="全屏展示"
      >
        <Fullscreen :size="15" :stroke-width="2.4" />
      </NuxtLink>

      <NuxtLink
        v-if="full"
        key="exit-full"
        :to="route.path"
        class="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/14 bg-[#0b0c0e]/70 text-white/75 backdrop-blur-md transition-all duration-300 ease-out hover:border-[#d2ff30]/50 hover:text-[#d2ff30]"
        title="退出全屏"
        aria-label="退出全屏"
      >
        <Minimize2 :size="15" :stroke-width="2.4" />
      </NuxtLink>

      <a
        v-if="hasCaseNotes && notesMode === 'new-tab' && !full"
        key="case-notes-new-tab"
        :href="caseNotesPath"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/14 bg-[#0b0c0e]/70 text-white/75 backdrop-blur-md transition-all duration-300 ease-out hover:border-[#d2ff30]/50 hover:text-[#d2ff30]"
        title="新标签页打开拆解"
        aria-label="新标签页打开拆解"
      >
        <BookOpen :size="15" :stroke-width="2.2" />
      </a>

      <button
        v-if="hasCaseNotes && notesMode !== 'new-tab' && !full"
        key="case-notes"
        type="button"
        class="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/14 bg-[#0b0c0e]/70 text-white/75 backdrop-blur-md transition-all duration-300 ease-out hover:border-[#d2ff30]/50 hover:text-[#d2ff30]"
        :class="caseNotesVisible ? 'border-[#d2ff30]/50 text-[#d2ff30]' : ''"
        :title="caseNotesVisible ? '返回案例' : '查看拆解'"
        :aria-label="caseNotesVisible ? '返回案例' : '查看拆解'"
        :aria-pressed="caseNotesVisible"
        @click="toggleCaseNotes"
      >
        <BookOpen :size="15" :stroke-width="2.2" />
      </button>

      <NuxtLink
        key="home"
        to="/"
        class="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/14 bg-[#0b0c0e]/70 text-white/75 backdrop-blur-md transition-all duration-300 ease-out hover:border-[#d2ff30]/50 hover:text-[#d2ff30]"
        title="返回主页"
        aria-label="返回主页"
      >
        <Home :size="15" :stroke-width="2.4" />
      </NuxtLink>

      <a
        v-for="link in shellLinks"
        :key="`shell-link-${link.href}`"
        :href="link.href"
        target="_blank"
        rel="noopener noreferrer"
        class="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/14 bg-[#0b0c0e]/70 text-white/75 backdrop-blur-md transition-all duration-300 ease-out hover:border-[#d2ff30]/50 hover:text-[#d2ff30]"
        :title="link.label"
        :aria-label="link.label"
      >
        <Link :size="15" :stroke-width="2.4" />
      </a>
    </TransitionGroup>
  </div>
</template>
