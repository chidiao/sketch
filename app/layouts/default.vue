<script setup>
// 默认布局
import { resolveComponent } from 'vue'
import { BookOpen, Boxes, Fullscreen, Home, Layers, Menu, PenLine, X } from '@lucide/vue'
import GitHubMark from '~/components/app/GitHubMark.vue'
import { sites } from '~/data/sites'

const route = useRoute()
const nav = [
  { label: '首页', to: '/', icon: Home },
  { label: '案例', to: '/#cases', icon: Layers },
  { label: '随笔', to: '/#demos', icon: PenLine },
  { label: '组件', to: '/#components', icon: Boxes },
  { label: 'Skills', to: '/skills/skill', match: '/skills', icon: BookOpen },
  { label: 'GitHub', to: 'https://github.com/chidiao/sketch', icon: GitHubMark, external: true },
].map((item) => ({
  ...item,
  tag: item.external ? 'a' : resolveComponent('NuxtLink'),
  attrs: item.external
    ? { href: item.to, target: '_blank', rel: 'noopener noreferrer' }
    : { to: item.to },
}))
// 首页分区滚动跟随
const SECTION_IDS = ['cases', 'demos', 'components']
const activeSection = ref('')
let spyRaf = 0
let spyLocked = false
let spyLockTimer

function syncActiveSection() {
  spyRaf = 0
  if (route.path !== '/') { activeSection.value = ''; return }
  if (spyLocked) return
  let current = ''
  for (const id of SECTION_IDS) {
    const el = document.getElementById(id)
    if (el && el.getBoundingClientRect().top <= 120) current = id
  }
  activeSection.value = current
}

function onScroll() {
  if (spyRaf) return
  spyRaf = requestAnimationFrame(syncActiveSection)
}

function lockSection(id) {
  activeSection.value = id
  spyLocked = true
  clearTimeout(spyLockTimer)
  spyLockTimer = setTimeout(() => { spyLocked = false }, 1200)
}

watch(() => route.hash, (hash) => {
  const id = hash.replace(/^#/, '')
  if (SECTION_IDS.includes(id)) lockSection(id)
}, { immediate: true })

watch(() => route.path, () => { nextTick(() => syncActiveSection()) })

const isActive = (item) => {
  if (item.to.includes('#')) {
    const id = item.to.split('#')[1]
    return route.path === '/' && activeSection.value === id
  }
  if (item.to === '/') return route.path === '/' && !activeSection.value
  return route.path.startsWith(item.match || item.to)
}

const isCase = computed(() => {
  const seg = route.path.split('/').filter(Boolean)
  if (seg.length < 2) return false
  if (seg[0] === 'demos') return true
  return sites.some((s) => s.slug === seg[0])
})

// 小屏导航折叠
const menuOpen = ref(false)
watch(() => route.path, () => { menuOpen.value = false })

// 案例页外壳
const IDLE_MS = 3000
const chromeVisible = ref(false)
let idleTimer
let suppressUntil = 0

function showChrome() {
  if (!isCase.value || Date.now() < suppressUntil) return
  chromeVisible.value = true
  clearTimeout(idleTimer)
  idleTimer = setTimeout(() => { chromeVisible.value = false }, IDLE_MS)
}

function onVisibilityChange() {
  menuOpen.value = false
  chromeVisible.value = false
  clearTimeout(idleTimer)
  suppressUntil = Date.now() + 600
}

watch(() => route.path, onVisibilityChange)
onMounted(() => {
  onVisibilityChange()
  window.addEventListener('pointermove', showChrome)
  window.addEventListener('pointerdown', showChrome)
  window.addEventListener('keydown', showChrome)
  window.addEventListener('scroll', onScroll, { passive: true })
  syncActiveSection()
})
onBeforeUnmount(() => {
  clearTimeout(idleTimer)
  window.removeEventListener('pointermove', showChrome)
  window.removeEventListener('pointerdown', showChrome)
  window.removeEventListener('keydown', showChrome)
  window.removeEventListener('scroll', onScroll)
  cancelAnimationFrame(spyRaf)
  clearTimeout(spyLockTimer)
})

const navLinkClass = 'inline-flex items-center gap-[6px] rounded-lg px-3 py-1.5 text-[13px] transition-colors'
</script>

<template>
  <div>
    <!-- 毛玻璃导航 -->
    <header class="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#0b0c0e]/55 shadow-[inset_0_1px_0_rgba(255,255,255,.05)] backdrop-blur-xl backdrop-saturate-150">
      <nav class="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-6">
        <NuxtLink to="/" class="inline-flex items-center gap-[9px] text-[15px] font-bold tracking-[-.02em] text-white/90 hover:text-white">
          <img src="/logo.svg" alt="Sketch logo" class="h-[24px] w-[24px]">
          <span>Sketch</span>
        </NuxtLink>

        <!-- 桌面导航 -->
        <div class="hidden items-center gap-1 md:flex">
          <component
            :is="item.tag"
            v-for="item in nav"
            :key="item.label"
            v-bind="item.attrs"
            :class="[navLinkClass, item.external ? 'ml-1 px-2.5' : '', isActive(item) ? 'bg-white/8 text-[#d2ff30]' : 'text-white/55 hover:text-white']"
            :title="item.external ? item.label : undefined"
            :aria-label="item.external ? item.label : undefined"
          >
            <component :is="item.icon" :size="item.external ? 15 : 14" :stroke-width="item.external ? undefined : 1.8" />
            <span v-if="!item.external">{{ item.label }}</span>
          </component>
        </div>

        <!-- 小屏：汉堡按钮 -->
        <button
          type="button"
          class="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/14 bg-white/5 text-white/75 transition-colors hover:border-[#d2ff30]/50 hover:text-[#d2ff30] md:hidden"
          :aria-expanded="menuOpen"
          aria-controls="mobile-nav"
          aria-label="展开导航"
          @click="menuOpen = !menuOpen"
        >
          <span class="relative inline-flex h-[17px] w-[17px] items-center justify-center">
            <Transition
              enter-active-class="transition-all duration-200 ease-out"
              enter-from-class="rotate-90 scale-75 opacity-0"
              enter-to-class="rotate-0 scale-100 opacity-100"
              leave-active-class="transition-all duration-150 ease-in"
              leave-from-class="rotate-0 scale-100 opacity-100"
              leave-to-class="-rotate-90 scale-75 opacity-0"
            >
              <component
                :is="menuOpen ? X : Menu"
                :key="menuOpen ? 'close' : 'menu'"
                class="absolute"
                :size="17"
                :stroke-width="2"
              />
            </Transition>
          </span>
        </button>
      </nav>

      <!-- 折叠面板 · 半透明毛玻璃 -->
      <div
        id="mobile-nav"
        class="grid transition-all duration-300 ease-out md:hidden"
        :class="menuOpen ? 'grid-rows-[1fr] opacity-100' : 'pointer-events-none grid-rows-[0fr] opacity-0'"
      >
        <div class="overflow-hidden">
          <div class="border-t border-white/10 px-6 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,.04)]">
            <component
              :is="item.tag"
              v-for="item in nav"
              :key="item.label"
              v-bind="item.attrs"
              class="flex items-center gap-[10px] rounded-[10px] px-3 py-[10px] text-[13px] transition-colors"
              :class="isActive(item) ? 'bg-white/8 text-[#d2ff30]' : 'text-white/70 hover:bg-white/5 hover:text-white'"
              @click="menuOpen = false"
            >
              <component :is="item.icon" :size="15" :stroke-width="item.external ? undefined : 1.8" />
              {{ item.label }}
            </component>
          </div>
        </div>
      </div>
    </header>

    <!-- 案例页外壳 -->
    <div
      v-if="isCase"
      class="fixed left-6 top-[72px] z-10 transition-opacity duration-500"
      :class="chromeVisible ? 'opacity-100' : 'pointer-events-none opacity-0'"
      @pointerenter="showChrome"
    >
      <NuxtLink
        :to="`/full${route.path}`"
        class="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/14 bg-[#0b0c0e]/70 text-white/75 backdrop-blur-md transition-colors hover:border-[#d2ff30]/50 hover:text-[#d2ff30]"
        title="全屏展示"
        aria-label="全屏展示"
      >
        <Fullscreen :size="15" :stroke-width="2.4" />
      </NuxtLink>
    </div>

    <!-- nav 占位 -->
    <div :class="isCase ? '' : 'pt-14'">
      <slot />
    </div>
  </div>
</template>
