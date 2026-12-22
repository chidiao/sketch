<script setup>
import { ChevronDown, Menu, X } from '@lucide/vue'

const route = useRoute()
const docsOpen = ref(false)
watch(() => route.path, () => { docsOpen.value = false })
const path = `/skills/${route.params.slug.join('/')}`

const { data: doc } = await useAsyncData(`skill-${path}`, () =>
  queryCollection('skills').path(path).first(),
)
const { data: skills } = await useAsyncData('skills-nav', () =>
  queryCollection('skills').all(),
)

const ROOT = '/skills/skill'
const docs = computed(() => [...(skills.value ?? [])].sort((a, b) => (a.path === ROOT ? -1 : b.path === ROOT ? 1 : 0)))

if (!doc.value) {
  throw createError({ statusCode: 404, statusMessage: 'Skill 不存在' })
}

useHead({ title: `${path === ROOT ? '规范总览' : doc.value.name || doc.value.title} · Skills · Sketch` })
</script>

<template>
  <div class="mx-auto flex min-h-screen max-w-[1400px] pt-nav">
    <aside class="sticky top-14 hidden h-[calc(100vh-56px)] w-[262px] flex-none overflow-y-auto border-r border-white/8 px-6 py-8 md:block">
      <div class="mb-4 px-3 text-[11px] font-semibold tracking-[.14em] text-white/35">SKILLS</div>
      <nav class="flex flex-col gap-1">
        <NuxtLink
          v-for="item in docs"
          :key="item.path"
          :to="item.path"
          class="group rounded-[10px] px-3 py-[10px] transition-colors"
          :class="item.path === path ? 'bg-white/7' : 'hover:bg-white/4'"
        >
          <div
            class="text-[13px] font-semibold transition-colors"
            :class="item.path === path ? 'text-[#d2ff30]' : 'text-white/70 group-hover:text-white'"
          >
            {{ item.name || item.title }}
            <span v-if="item.path === ROOT" class="ml-1.5 whitespace-nowrap rounded-[4px] border border-[#d2ff30]/30 px-1 py-[1px] text-[9px] font-medium tracking-[.08em] text-[#d2ff30]/80">START</span>
          </div>
          <div class="mt-1 truncate text-[11px] text-white/40">{{ item.description }}</div>
        </NuxtLink>
      </nav>
    </aside>

    <main class="min-w-0 flex-1 px-6 py-10 md:px-10">
      <div class="mx-auto max-w-[860px]">
        <!-- 小屏目录 -->
        <div v-if="docs.length" class="mb-7 md:hidden">
          <button
            type="button"
            class="inline-flex items-center gap-2 rounded-[10px] border border-white/14 bg-white/5 px-3 py-2 text-[12px] text-white/75 transition-colors hover:border-[#d2ff30]/50 hover:text-[#d2ff30]"
            :aria-expanded="docsOpen"
            aria-controls="mobile-docs-nav"
            aria-label="展开文档目录"
            @click="docsOpen = !docsOpen"
          >
            <span class="relative inline-flex h-[14px] w-[14px] items-center justify-center">
              <Transition
                enter-active-class="transition-all duration-200 ease-out"
                enter-from-class="rotate-90 scale-75 opacity-0"
                enter-to-class="rotate-0 scale-100 opacity-100"
                leave-active-class="transition-all duration-150 ease-in"
                leave-from-class="rotate-0 scale-100 opacity-100"
                leave-to-class="-rotate-90 scale-75 opacity-0"
              >
                <component
                  :is="docsOpen ? X : Menu"
                  :key="docsOpen ? 'close' : 'menu'"
                  class="absolute"
                  :size="14"
                  :stroke-width="1.8"
                />
              </Transition>
            </span>
            目录
            <span class="text-white/35">{{ docs.length }}</span>
            <ChevronDown :size="13" :stroke-width="1.8" class="transition-transform duration-300" :class="docsOpen ? 'rotate-180' : ''" />
          </button>
          <div
            id="mobile-docs-nav"
            class="grid transition-all duration-300 ease-out"
            :class="docsOpen ? 'grid-rows-[1fr] opacity-100' : 'pointer-events-none grid-rows-[0fr] opacity-0'"
          >
            <div class="overflow-hidden">
              <nav class="mt-2 flex flex-col gap-1 rounded-[14px] border border-white/10 bg-[#0b0c0e]/55 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,.05)] backdrop-blur-xl backdrop-saturate-150">
                <NuxtLink
                  v-for="item in docs"
                  :key="item.path"
                  :to="item.path"
                  class="rounded-[10px] px-3 py-[10px] transition-colors"
                  :class="item.path === path ? 'bg-white/7' : 'hover:bg-white/4'"
                  @click="docsOpen = false"
                >
                  <div class="text-[13px] font-semibold" :class="item.path === path ? 'text-[#d2ff30]' : 'text-white/70'">
                    {{ item.name || item.title }}
                    <span v-if="item.path === ROOT" class="ml-1.5 whitespace-nowrap rounded-[4px] border border-[#d2ff30]/30 px-1 py-[1px] text-[9px] font-medium tracking-[.08em] text-[#d2ff30]/80">START</span>
                  </div>
                  <div class="mt-1 truncate text-[11px] text-white/40">{{ item.description }}</div>
                </NuxtLink>
              </nav>
            </div>
          </div>
        </div>

        <article class="prose prose-invert max-w-none">
          <ContentRenderer :value="doc" />
        </article>
      </div>
    </main>
  </div>
</template>
