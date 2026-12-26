<script setup>
useHead({ title: '光泽泡泡 · 组件 · Sketch' })

const propRows = [
  { name: 'size', type: 'number', def: '160', desc: '泡泡直径（px）' },
  { name: 'gap', type: 'number', def: '28', desc: '泡泡间距（px）' },
  { name: 'colors', type: '{ name, value }[]', def: '七色数组', desc: '配色列表，value 为颜色值' },
  { name: 'bare', type: 'boolean', def: 'false', desc: '裸模式：去掉舞台底色与内边距，直接摆在任意背景上' }
]
const customColors = [
  { name: '青', value: '#0ea5e9' },
  { name: '紫', value: '#8b5cf6' },
  { name: '玫红', value: '#ec4899' }
]
</script>

<template>
  <main class="mx-auto max-w-[900px] px-6 pb-24 pt-nav-6">
    <header class="border-b border-white/10 pb-8">
      <h1 class="m-0 text-[28px] font-bold tracking-wide">光泽泡泡</h1>
      <p class="mt-3 max-w-[600px] text-[13px] leading-[1.9] text-white/50">
        纯 CSS 光泽球体：inset 阴影模拟玻璃质感 + 伪元素高光，尺寸与配色可配。
      </p>
    </header>

    <section class="mt-9">
      <h2 class="m-0 mb-4 text-[13px] font-semibold text-white/70">默认七色</h2>
      <div class="overflow-hidden rounded-[14px] border border-white/10">
        <UiBubble />
      </div>
    </section>

    <section class="mt-9">
      <h2 class="m-0 mb-4 text-[13px] font-semibold text-white/70">自定义尺寸与配色</h2>
      <div class="overflow-hidden rounded-[14px] border border-white/10">
        <UiBubble :size="96" :gap="20" :colors="customColors" />
      </div>
    </section>

    <section class="mt-9">
      <h2 class="m-0 mb-4 text-[13px] font-semibold text-white/70">Props</h2>
      <div class="flex flex-col gap-2">
        <div
          v-for="row in propRows"
          :key="row.name"
          class="grid grid-cols-[110px_130px_1fr] items-center gap-4 rounded-[10px] border border-white/10 bg-white/3 px-4 py-3 text-[12px]"
        >
          <code class="text-[#d2ff30]">{{ row.name }}</code>
          <span class="font-mono text-white/40">{{ row.type }}</span>
          <span class="text-white/55">{{ row.desc }}（默认 {{ row.def }}）</span>
        </div>
      </div>
    </section>
  </main>
</template>
