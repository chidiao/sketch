<script setup lang="ts">
// /play 悬浮按钮组：切预设、切页面背景、返回主页；静止时自动淡出
// 布局要求：/play 全站不带导航，这个按钮组是页面上唯一的常驻控件
import { Home, LayoutGrid, Palette } from '@lucide/vue'
import { playPresets } from '~/data/play'

const { current, groups, setBackground } = usePlayBackground()

type PanelKind = 'presets' | 'background' | null
const panel = ref<PanelKind>(null)

const { visible: chromeVisible, show: showChrome, reset, reveal } = useIdleChrome(1500, true)

// 切页面时收起面板并让按钮组重新进入 idle 状态
const route = useRoute()
watch(() => route.fullPath, () => {
  panel.value = null
  reset()
})

function toggle(kind: PanelKind) {
  panel.value = panel.value === kind ? null : kind
  reveal()
}

function chooseBackground(id: string) {
  setBackground(id)
  panel.value = null
  reveal()
}
</script>

<template>
  <div
    class="fixed left-6 top-6 z-50 transition-opacity duration-500"
    :class="panel ? 'opacity-100' : (chromeVisible ? 'opacity-100' : 'pointer-events-none opacity-0')"
    @pointerenter="showChrome"
  >
    <div class="relative flex items-center gap-2">
      <button
        type="button"
        class="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/14 bg-[#0b0c0e]/70 text-white/75 backdrop-blur-md transition-all duration-300 ease-out hover:border-[#d2ff30]/50 hover:text-[#d2ff30]"
        :class="panel === 'presets' ? 'border-[#d2ff30]/50 text-[#d2ff30]' : ''"
        title="预设"
        aria-label="预设"
        :aria-expanded="panel === 'presets'"
        @click="toggle('presets')"
      >
        <LayoutGrid :size="15" :stroke-width="2.4" />
      </button>

      <button
        type="button"
        class="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/14 bg-[#0b0c0e]/70 text-white/75 backdrop-blur-md transition-all duration-300 ease-out hover:border-[#d2ff30]/50 hover:text-[#d2ff30]"
        :class="panel === 'background' ? 'border-[#d2ff30]/50 text-[#d2ff30]' : ''"
        title="页面背景"
        aria-label="页面背景"
        :aria-expanded="panel === 'background'"
        @click="toggle('background')"
      >
        <Palette :size="15" :stroke-width="2.4" />
      </button>

      <NuxtLink
        to="/"
        class="inline-flex h-9 w-9 items-center justify-center rounded-[10px] border border-white/14 bg-[#0b0c0e]/70 text-white/75 backdrop-blur-md transition-all duration-300 ease-out hover:border-[#d2ff30]/50 hover:text-[#d2ff30]"
        title="返回主页"
        aria-label="返回主页"
      >
        <Home :size="15" :stroke-width="2.4" />
      </NuxtLink>

      <!-- 预设面板 -->
      <Transition name="play-panel">
        <div
          v-if="panel === 'presets'"
          class="absolute left-0 top-11 w-[196px] rounded-[12px] border border-white/12 bg-[#0b0c0e]/85 p-2 shadow-[0_18px_50px_rgba(0,0,0,.55)] backdrop-blur-xl"
        >
          <p class="m-0 px-1.5 pb-2 text-[10px] tracking-[.16em] text-white/35">预设</p>
          <NuxtLink
            v-for="preset in playPresets"
            :key="preset.slug"
            :to="preset.to"
            class="flex items-center gap-2.5 rounded-[8px] px-1.5 py-1.5 text-white/65 transition-colors hover:bg-white/6 hover:text-white"
            :class="route.path === preset.to ? 'text-[#d2ff30]' : ''"
          >
            <component :is="preset.icon" :size="14" :stroke-width="1.9" class="flex-none" />
            <span class="min-w-0">
              <span class="block truncate text-[12px]">{{ preset.title }}</span>
              <span class="block truncate text-[10.5px] text-white/30">{{ preset.purpose }}</span>
            </span>
          </NuxtLink>
        </div>
      </Transition>

      <!-- 背景预设面板：4 组分类，组间浅分割线；末尾是自定义覆盖 -->
      <Transition name="play-panel">
        <div
          v-if="panel === 'background'"
          class="absolute left-0 top-11 max-h-[calc(100vh-108px)] w-[196px] overflow-y-auto rounded-[12px] border border-white/12 bg-[#0b0c0e]/85 p-2 shadow-[0_18px_50px_rgba(0,0,0,.55)] backdrop-blur-xl"
        >
          <p class="m-0 px-1.5 pb-2 text-[10px] tracking-[.16em] text-white/35">页面背景</p>

          <div v-for="(g, gi) in groups" :key="g.id">
            <div :class="gi > 0 ? 'mt-1.5 border-t border-white/8 pt-1.5' : ''">
              <p class="m-0 px-1.5 pb-1 text-[9.5px] tracking-[.18em] text-white/25">{{ g.label }}</p>
              <button
                v-for="bg in g.items"
                :key="bg.id"
                type="button"
                class="flex w-full items-center gap-2.5 rounded-[8px] px-1.5 py-1.5 text-left transition-colors hover:bg-white/6"
                :class="bg.id === current ? 'text-[#d2ff30]' : 'text-white/65'"
                @click="chooseBackground(bg.id)"
              >
                <span
                  class="h-6 w-6 flex-none rounded-[6px] border border-white/12"
                  :class="`play-bg play-bg-${bg.id}`"
                  aria-hidden="true"
                />
                <span class="text-[12px]">{{ bg.label }}</span>
              </button>
            </div>
          </div>

        </div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.play-panel-enter-active,
.play-panel-leave-active {
  transition: opacity 200ms ease-out, transform 200ms ease-out;
}

.play-panel-enter-from,
.play-panel-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
