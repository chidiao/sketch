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

</script>

<template>
  <div class="[--nav-h:56px]">
    <AppSiteNav />
    <AppCaseShell :is-case="isCase" />

    <slot />
  </div>
</template>
