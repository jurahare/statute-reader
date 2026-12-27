<script setup lang="ts">
import { siteConfig } from '~~/config/site.config'

const { pcode, law, body, headings, ready } = useLaw()
await ready

useHead({
  title: () =>
    law.value ? `${law.value.name} — ${siteConfig.projectName}` : siteConfig.projectName,
})

function toChineseDate(iso: string): string {
  const match = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/)
  if (match) {
    const y = parseInt(match[1]!, 10)
    const m = parseInt(match[2]!, 10)
    const d = parseInt(match[3]!, 10)
    return `${y}年${m}月${d}日`
  }
  return iso
}
</script>

<template>
  <div v-if="law">
    <header class="law-header">
      <h1>{{ law.name }}</h1>
      <div class="law-meta">
        <span>{{ law.lawLevel }}位階</span>
        <span v-if="law.isAbolished" class="badge-abolished">（已廢止）</span>
        <span> · 最後異動日期：{{ toChineseDate(law.lastAmended) }}</span>
        <a
          v-if="law.lawUrl"
          :href="law.lawUrl"
          target="_blank"
          rel="noopener"
          class="law-source-link"
        >
          全國法規資料庫
        </a>
      </div>
      <div v-if="law.effectiveNote" class="law-effective-note">⚠ {{ law.effectiveNote }}</div>
    </header>

    <!-- 半寬模式內嵌摺疊 TOC -->
    <details v-if="headings.length" class="inline-toc">
      <summary>章節索引</summary>
      <ArticleJump />
      <a
        v-for="h in headings"
        :key="h.id"
        :href="`#${h.id}`"
        class="inline-toc-chapter"
        :style="{ paddingLeft: `${h.level * 0.6 + 0.25}rem` }"
      >
        {{ h.name }}
      </a>
    </details>

    <!-- 遞迴渲染 body -->
    <RecursiveBody :nodes="body" :law-name="law.name" />
  </div>

  <div v-else class="empty-state">找不到此法規（pcode: {{ pcode }}）</div>
</template>
