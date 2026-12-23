<script setup>
const route = useRoute()
const slug = computed(() => {
  const value = route.params.slug
  return Array.isArray(value) ? value.join('/') : value
})
const docPath = computed(() => `/case-notes/${slug.value}`)
const casePath = computed(() => `/${slug.value}`)

const { data: doc } = await useAsyncData(() => `case-note-page-${docPath.value}`, () =>
  queryCollection('caseNotes').path(docPath.value).first(),
)

if (!doc.value) {
  throw createError({ statusCode: 404, statusMessage: '案例拆解文档不存在' })
}

useHead({ title: `${doc.value.title || '案例拆解'} · Sketch` })
</script>

<template>
  <main class="mx-auto min-h-screen max-w-5xl px-6 pb-16 pt-24 text-white">
    <NuxtLink :to="casePath" class="mb-8 inline-flex items-center gap-2 text-sm text-white/65 transition-colors hover:text-[#d2ff30]">
      <span aria-hidden="true">←</span>
      返回案例
    </NuxtLink>
    <article class="prose prose-invert max-w-none">
      <ContentRenderer :value="doc" />
    </article>
  </main>
</template>
