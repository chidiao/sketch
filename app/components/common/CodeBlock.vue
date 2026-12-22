<script setup>
// 通用代码高亮块：Shiki 服务端预渲染，项目各处复用
// 只负责高亮与卡片外观，背景透明以融入外层容器
import { codeToHtml } from 'shiki'

const props = defineProps({
  code: { type: String, required: true },
  lang: { type: String, default: 'css' },
  theme: { type: String, default: 'github-dark' },
})

// 顶层 await：SSR 预渲染出高亮 HTML，客户端 hydration 结构一致
const html = await codeToHtml(props.code, {
  lang: props.lang,
  theme: props.theme,
})
</script>

<template>
  <div class="code-block" v-html="html" />
</template>

<style scoped>
.code-block {
  /* width 撑满父容器，max-width 统一上限，避免各代码块按内容收缩导致宽度不一 */
  width: 100%;
  max-width: min(520px, 84vw);
  padding: 18px 22px;
  border: 1px solid #ffffff1f;
  border-radius: 12px;
  background: #08090ccc;
  -webkit-backdrop-filter: blur(12px);
  backdrop-filter: blur(12px);
  box-shadow: 0 18px 60px #00000059;
}

.code-block :deep(pre) {
  margin: 0;
  background: transparent !important;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: clamp(11px, 1.1vw, 14px);
  line-height: 1.75;
  white-space: pre-wrap;
  word-break: break-word;
}

.code-block :deep(code) {
  display: block;
  font-family: inherit;
}

/* MDC 全局样式 pre code .line{display:block} 会把 Shiki 每行变成块级，
   与 Shiki 自带的 \n 换行叠加后行距翻倍。改回 inline，只靠 \n 换行 */
.code-block :deep(pre code .line) {
  display: inline;
}
</style>
