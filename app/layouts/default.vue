<script setup>
// 默认布局
import { sites } from '~/data/sites'

const route = useRoute()

const isCase = computed(() => {
  const seg = route.path.split('/').filter(Boolean)
  if (seg.length < 2) return false
  if (seg[0] === 'demos') return true
  return sites.some((s) => s.slug === seg[0])
})

const isFull = computed(() => route.query.full === '1')

useHead({ htmlAttrs: computed(() => (isFull.value ? { class: 'is-full' } : {})) })
</script>

<template>
  <div>
    <AppSiteNav />
    <AppCaseShell :is-case="isCase" :full="isFull" />

    <slot />
  </div>
</template>
