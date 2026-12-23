<script setup>
// 窗口风格代码块：圆点标题栏 + tab 切换，Shiki 构建期预渲染全部代码
import { codeToHtml } from 'shiki'

const props = defineProps({
  code: { type: String, default: '' },
  lang: { type: String, default: 'css' },
  codeTheme: { type: String, default: 'github-dark' },
  filename: { type: String, default: 'style.css' },
  tabs: { type: Array, default: () => [] },
})

// 单块与 code group 归一成同一结构；构建期一次性高亮，切换只切显示
const items = props.tabs.length
  ? props.tabs.map((t) => ({
      label: t.label || t.filename || 'untitled',
      code: t.code,
      lang: t.lang || props.lang,
      codeTheme: t.codeTheme || props.codeTheme,
    }))
  : [{ label: props.filename, code: props.code, lang: props.lang, codeTheme: props.codeTheme }]

const htmls = await Promise.all(
  items.map((it) => codeToHtml(it.code, { lang: it.lang, theme: it.codeTheme }))
)

const active = ref(0)
</script>

<template>
  <div class="code-window">
    <!-- 标题栏：红黄绿圆点 + tab 列表 -->
    <div class="window-bar">
      <div class="traffic-lights" aria-hidden="true">
        <span class="dot dot-red" />
        <span class="dot dot-yellow" />
        <span class="dot dot-green" />
      </div>
      <div class="window-tabs" role="tablist">
        <button
          v-for="(item, i) in items"
          :key="i"
          class="tab"
          :class="{ active: i === active }"
          role="tab"
          :aria-selected="i === active"
          @click="active = i"
        >{{ item.label }}</button>
      </div>
    </div>

    <!-- 代码区：所有 pane 预渲染，靠 active 切换显示 -->
    <div class="window-body">
      <div
        v-for="(html, i) in htmls"
        :key="i"
        v-show="i === active"
        class="code-pane"
        v-html="html"
      />
    </div>
  </div>
</template>

<style scoped>
.code-window {
  width: 100%;
  max-width: min(560px, 86vw);
  overflow: hidden;
  border: 1px solid #ffffff1f;
  border-radius: 12px;
  background: #08090ce8;
  box-shadow: 0 18px 60px #00000059;
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
}

.window-bar {
  display: flex;
  align-items: center;
  height: 40px;
  padding: 0 14px;
  border-bottom: 1px solid #ffffff14;
  background: #ffffff08;
}

.traffic-lights {
  display: flex;
  gap: 7px;
  flex: none;
  margin-right: 16px;
}

.dot {
  width: 11px;
  height: 11px;
  border-radius: 50%;
}
.dot-red { background: #ff5f57; }
.dot-yellow { background: #febc2e; }
.dot-green { background: #28c840; }

.window-tabs {
  display: flex;
  gap: 4px;
  overflow-x: auto;
}

.tab {
  flex: none;
  padding: 5px 10px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #ffffff59;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  cursor: pointer;
  transition: background 180ms, color 180ms;
}
.tab:hover { color: #ffffffb3; }
.tab.active { background: #ffffff17; color: #fff; }

.window-body {
  padding: 18px 20px;
}

/* MDC 全局 block 换行会与 Shiki \n 叠加，改回 inline */
.code-pane :deep(pre) {
  margin: 0;
  background: transparent !important;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: clamp(11px, 1.1vw, 14px);
  line-height: 1.75;
  white-space: pre-wrap;
  word-break: break-word;
}
.code-pane :deep(code) {
  display: block;
  font-family: inherit;
}
.code-pane :deep(pre code .line) {
  display: inline;
}
</style>
