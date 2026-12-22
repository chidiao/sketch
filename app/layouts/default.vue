<script setup>
// 默认布局
import { sites } from '~/data/sites'

const route = useRoute()

// 是否展示外壳：案例页或页面声明了外链
const showShell = computed(() => {
  const seg = route.path.split('/').filter(Boolean)
  const pathIsCase = seg.length >= 2 && (seg[0] === 'demos' || sites.some((s) => s.slug === seg[0]))
  return pathIsCase || (route.meta.shellLinks || []).length > 0
})

const isFull = computed(() => route.query.full === '1')

useHead({ htmlAttrs: computed(() => (isFull.value ? { class: 'is-full' } : {})) })
</script>

<template>
  <div>
    <AppSiteNav />
    <AppCaseShell :show-shell="showShell" :full="isFull" />

    <slot />
  </div>
</template>
