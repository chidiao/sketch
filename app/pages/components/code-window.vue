<script setup>
useHead({ title: '窗口代码块 · 组件 · Sketch' })

const singleCode = `.grid {
  background-color: #10121a;
  background-image:
    linear-gradient(#ffffff14 1px, transparent 1px),
    linear-gradient(90deg, #ffffff14 1px, transparent 1px);
  background-size: 36px 36px;
}`

const groupTabs = [
  {
    label: 'index.html',
    lang: 'html',
    code: `<div class="card">
  <h2>Sketch</h2>
  <p>拆解喜欢的界面</p>
</div>`
  },
  {
    label: 'style.css',
    lang: 'css',
    code: `.card {
  padding: 24px;
  border-radius: 12px;
  background: #10121a;
}`
  },
  {
    label: 'main.js',
    lang: 'js',
    code: `const card = document.querySelector('.card')
card.addEventListener('click', () => {
  console.log('clicked')
})`
  }
]

const propRows = [
  { name: 'code', type: 'string', def: "''", desc: '单个模式的代码字符串' },
  { name: 'filename', type: 'string', def: "'style.css'", desc: '单个模式的标签文字' },
  { name: 'tabs', type: '{ label, code, lang?, theme? }[]', def: '[]', desc: '传入则切换为 code group 模式' },
  { name: 'lang', type: 'string', def: "'css'", desc: '默认语言，tab 未指定时沿用' },
  { name: 'theme', type: 'string', def: "'github-dark'", desc: 'Shiki 主题，tab 未指定时沿用' }
]
</script>

<template>
  <main class="mx-auto max-w-[900px] px-6 pb-24 pt-nav-6">
    <header class="border-b border-white/10 pb-8">
      <h1 class="m-0 text-[28px] font-bold tracking-wide">窗口代码块</h1>
      <p class="mt-3 max-w-[600px] text-[13px] leading-[1.9] text-white/50">
        macOS 窗口风格的代码面板：红黄绿圆点标题栏 + 标签切换。Shiki 构建期预渲染全部代码，切换只换显示不重新高亮。
      </p>
    </header>

    <section class="mt-9">
      <h2 class="m-0 mb-4 text-[13px] font-semibold text-white/70">单个代码块</h2>
      <div class="overflow-hidden rounded-[14px] border border-white/10 p-6">
        <CommonCodeBlockWindow :code="singleCode" filename="pattern.css" />
      </div>
    </section>

    <section class="mt-9">
      <h2 class="m-0 mb-4 text-[13px] font-semibold text-white/70">Code Group · 点击标签切换</h2>
      <div class="overflow-hidden rounded-[14px] border border-white/10 p-6">
        <CommonCodeBlockWindow :tabs="groupTabs" />
      </div>
    </section>

    <section class="mt-9">
      <h2 class="m-0 mb-4 text-[13px] font-semibold text-white/70">Props</h2>
      <div class="flex flex-col gap-2">
        <div
          v-for="row in propRows"
          :key="row.name"
          class="grid grid-cols-[110px_150px_1fr] items-center gap-4 rounded-[10px] border border-white/10 bg-white/3 px-4 py-3 text-[12px]"
        >
          <code class="text-[#d2ff30]">{{ row.name }}</code>
          <span class="font-mono text-white/40">{{ row.type }}</span>
          <span class="text-white/55">{{ row.desc }}（默认 {{ row.def }}）</span>
        </div>
      </div>
    </section>
  </main>
</template>
