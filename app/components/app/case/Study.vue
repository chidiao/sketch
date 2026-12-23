<script setup>
const props = defineProps({
  layout: { type: String, default: 'horizontal', validator: (value) => ['horizontal', 'vertical'].includes(value) },
})

const route = useRoute()
const docPath = computed(() => `/case-notes${route.path}`)
const visible = useState('case-notes-visible', () => false)
const { data: doc } = await useAsyncData(() => `case-note-${docPath.value}`, () =>
  queryCollection('caseNotes').path(docPath.value).first(),
)

if (!doc.value) {
  throw createError({ statusCode: 404, statusMessage: '案例拆解文档不存在' })
}
</script>

<template>
  <div class="case-study" :class="[`case-study--${layout}`, { 'case-study--visible': visible }]">
    <section class="case-study__stage">
      <slot />
    </section>
    <article
      class="case-study__doc prose prose-invert max-w-none"
      aria-label="案例拆解文档"
      :aria-hidden="!visible"
      :inert="!visible"
    >
      <ContentRenderer :value="doc" />
    </article>
  </div>
</template>

<style scoped>
.case-study {
  display: grid;
  grid-template-columns: minmax(0, 100%) minmax(0, 0%);
  height: 100vh;
  min-height: 100vh;
  overflow: hidden;
  transition: grid-template-columns 420ms cubic-bezier(0.4, 0, 0.2, 1), grid-template-rows 420ms cubic-bezier(0.4, 0, 0.2, 1);
}

.case-study__stage {
  min-width: 0;
  min-height: 0;
  height: 100vh;
  overflow: hidden;
}

.case-study__doc {
  min-width: 0;
  overflow: auto;
  opacity: 0;
  transform: translateX(14px);
  pointer-events: none;
  padding: 72px clamp(20px, 4vw, 56px) 32px;
  border-left: 1px solid #ffffff14;
  background: #0b0c0eee;
  scrollbar-gutter: stable;
  scrollbar-width: thin;
  scrollbar-color: #ffffff38 transparent;
  transition: opacity 260ms ease, transform 260ms ease;
}

.case-study__doc::-webkit-scrollbar {
  width: 8px;
}

.case-study__doc::-webkit-scrollbar-track {
  background: transparent;
}

.case-study__doc::-webkit-scrollbar-thumb {
  border: 2px solid transparent;
  border-radius: 999px;
  background: #ffffff38;
  background-clip: padding-box;
}

.case-study__doc::-webkit-scrollbar-thumb:hover {
  background: #d2ff3080;
  background-clip: padding-box;
}

.case-study--visible.case-study--horizontal {
  grid-template-columns: minmax(0, 50%) minmax(0, 50%);
}

.case-study--visible .case-study__doc {
  opacity: 1;
  transform: translateX(0);
  pointer-events: auto;
}

.case-study--vertical {
  grid-template-columns: minmax(0, 100%);
  grid-template-rows: minmax(0, 100%) minmax(0, 0%);
}

.case-study--visible.case-study--vertical {
  grid-template-rows: minmax(0, 50%) minmax(0, 50%);
}

.case-study--vertical .case-study__stage :deep(.hero) {
  min-height: 0;
  height: 100%;
}

.case-study--vertical .case-study__doc {
  border-top: 1px solid #ffffff14;
  border-left: 0;
  padding-top: 20px;
  transform: translateY(14px);
}

.case-study--visible.case-study--vertical .case-study__doc {
  transform: translateY(0);
}

@media (max-width: 760px) {
  .case-study--horizontal {
    grid-template-columns: minmax(0, 100%);
    grid-template-rows: minmax(0, 100%) minmax(0, 0%);
  }

  .case-study--visible.case-study--horizontal {
    grid-template-rows: minmax(0, 50%) minmax(0, 50%);
  }

  .case-study--horizontal .case-study__stage :deep(.hero) {
    min-height: 0;
    height: 100%;
  }

  .case-study--horizontal .case-study__doc {
    border-top: 1px solid #ffffff14;
    border-left: 0;
    padding-top: 20px;
    transform: translateY(14px);
  }

  .case-study--visible.case-study--horizontal .case-study__doc {
    transform: translateY(0);
  }
}
</style>
