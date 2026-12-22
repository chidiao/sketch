<script setup>
// Picsum 占位图墙
import { Check, Copy, LoaderCircle, Shuffle } from '@lucide/vue'

const API = 'https://picsum.photos/v2/list'
const ROWS = 3
const FEATURE = '1100/917'

const photos = ref([])
const page = ref(0)
const columns = ref(4)
const loading = ref(false)
const failed = ref('')
const copiedId = ref('')
const fading = ref(false)

let copyTimer
let resizeTimer
let reduced = false

const imgUrl = (id, size) => `https://picsum.photos/id/${id}/${size}`
const tileSize = computed(() => {
  const w = columns.value * 220
  return `${w}/${Math.round(w / 1.2)}`
})
const gridStyle = computed(() => ({
  gridTemplateColumns: `repeat(${columns.value}, minmax(0, 1fr))`,
  gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))`,
}))

function columnsFor(width) {
  return width >= 1024 ? 4 : width >= 640 ? 3 : 2
}

async function load() {
  if (loading.value) return
  loading.value = true
  failed.value = ''
  fading.value = true
  await new Promise((r) => setTimeout(r, reduced ? 0 : 240))
  const p = Math.floor(Math.random() * 90) + 1
  const limit = columns.value * ROWS - 3
  try {
    const res = await fetch(`${API}?page=${p}&limit=${limit}`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    if (!data.length) throw new Error('这一页没有图片')
    photos.value = data
    page.value = p
  } catch (e) {
    failed.value = e instanceof Error ? e.message : '请求失败'
    photos.value = []
  } finally {
    fading.value = false
    loading.value = false
  }
}

async function copy(photo) {
  const url = imgUrl(photo.id, photo.id === photos.value[0]?.id ? FEATURE : tileSize.value)
  try {
    await navigator.clipboard.writeText(url)
  } catch {
    const input = document.createElement('textarea')
    input.value = url
    document.body.appendChild(input)
    input.select()
    document.execCommand('copy')
    input.remove()
  }
  copiedId.value = photo.id
  clearTimeout(copyTimer)
  copyTimer = setTimeout(() => { copiedId.value = '' }, 1600)
}

function adapt() {
  const next = columnsFor(window.innerWidth)
  if (next === columns.value) return
  columns.value = next
  load()
}

function onResize() {
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(adapt, 200)
}

onMounted(() => {
  columns.value = columnsFor(window.innerWidth)
  reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  load()
  window.addEventListener('resize', onResize)
})

onBeforeUnmount(() => {
  clearTimeout(copyTimer)
  clearTimeout(resizeTimer)
  window.removeEventListener('resize', onResize)
})
</script>

<template>
  <div class="relative min-h-screen w-full overflow-hidden bg-[#07080b] pt-nav">
    <div class="pointer-events-none absolute inset-0 [background-image:radial-gradient(58%_46%_at_50%_0%,rgba(210,255,48,.12),transparent_72%)]" />

    <!-- 照片墙 -->
    <div
      v-if="photos.length"
      class="grid min-h-nav gap-3 p-4 md:p-5 transition-opacity duration-300"
      :class="fading ? 'opacity-0' : 'opacity-100'"
      :style="gridStyle"
    >
      <button
        v-for="(photo, i) in photos"
        :key="photo.id"
        type="button"
        class="tile-in group relative overflow-hidden rounded-[14px] border border-white/8 bg-white/4 transition-colors duration-300 hover:border-[#d2ff30]/40"
        :class="[
          i === 0 ? 'col-span-2 row-span-2' : '',
          copiedId === photo.id ? 'border-[#d2ff30]/80' : '',
        ]"
        :style="{ '--i': i }"
        @click="copy(photo)"
      >
        <img
          :src="imgUrl(photo.id, i === 0 ? FEATURE : tileSize)"
          :alt="photo.author"
          class="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        >
        <span class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/5 to-transparent" />
        <span
          class="pointer-events-none absolute bottom-3 left-3.5 text-white/70 transition-colors group-hover:text-white"
          :class="i === 0 ? 'text-[13px]' : 'text-[11px]'"
        >{{ photo.author }}</span>

        <span
          v-if="copiedId === photo.id"
          class="pointer-events-none absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-1 text-[10px] text-[#d2ff30] backdrop-blur-md"
        >
          <Check :size="11" :stroke-width="2.4" />已复制
        </span>
        <span
          v-else
          class="pointer-events-none absolute right-2.5 top-2.5 grid h-6 w-6 place-items-center rounded-full bg-black/45 text-white/80 opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100"
        >
          <Copy :size="12" :stroke-width="1.8" />
        </span>
      </button>
    </div>

    <!-- 骨架 -->
    <div v-else-if="!failed" class="grid min-h-nav gap-3 p-4 md:p-5" :style="gridStyle">
      <div
        v-for="i in columns * ROWS - 3"
        :key="i"
        class="animate-pulse rounded-[14px] border border-white/6 bg-white/4"
        :class="i === 1 ? 'col-span-2 row-span-2' : ''"
      />
    </div>

    <!-- 失败 -->
    <div v-else class="flex min-h-nav flex-col items-center justify-center gap-4 p-4 text-center">
      <p class="text-[13px] text-white/45">图片加载失败 · {{ failed }}</p>
      <button
        type="button"
        class="rounded-full border border-white/12 bg-white/6 px-5 py-2 text-[12px] text-white/75 transition-colors hover:border-[#d2ff30]/50 hover:text-[#d2ff30]"
        @click="load"
      >
        重试
      </button>
    </div>

    <!-- 换一批 -->
    <button
      type="button"
      class="absolute right-6 bottom-6 grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-[#0b0c0e]/80 text-white/75 shadow-[0_10px_30px_rgba(0,0,0,.55)] backdrop-blur-xl transition-colors hover:border-[#d2ff30]/60 hover:text-[#d2ff30] disabled:opacity-50"
      :title="loading ? '加载中' : `换一批 · 第 ${page} 页`"
      :aria-label="loading ? '加载中' : '换一批'"
      :disabled="loading"
      @click="load"
    >
      <LoaderCircle v-if="loading" :size="17" :stroke-width="1.8" class="animate-spin" />
      <Shuffle v-else :size="17" :stroke-width="1.8" />
    </button>
  </div>
</template>

<style scoped>
.tile-in {
  animation: rise 0.6s cubic-bezier(0.22, 1, 0.36, 1) both;
  animation-delay: calc(var(--i) * 45ms);
}

@keyframes rise {
  from {
    opacity: 0;
    transform: translateY(16px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .tile-in {
    animation: none;
  }
}
</style>
