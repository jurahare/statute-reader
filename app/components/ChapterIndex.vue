<script setup lang="ts">
import { currentLaw } from '~/composables/useCurrentLaw'
import { collectHeadings, withAnchors } from '~/utils/lawTree'

const headings = computed(() => collectHeadings(withAnchors(currentLaw.value?.body ?? [])))
</script>

<template>
  <nav v-if="headings.length" aria-label="章節索引">
    <div class="chapter-index-title">章節索引</div>
    <ArticleJump />
    <a
      v-for="h in headings"
      :key="h.id"
      :href="`#${h.id}`"
      class="chapter-index-link"
      :style="{ paddingLeft: `${h.level * 0.6 + 0.5}rem` }"
    >
      {{ h.name }}
    </a>
  </nav>
  <div v-else class="empty-state">請選擇法規</div>
</template>

<style scoped>
nav {
  display: block;
}
</style>
