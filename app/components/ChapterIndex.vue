<script setup lang="ts">
/** navigate：使用者已選定目的地，供抽屜據以關閉 */
const emit = defineEmits<{ navigate: [] }>()

const { headings } = useLaw()
</script>

<template>
  <nav v-if="headings.length" aria-label="章節索引">
    <div class="chapter-index-title">章節索引</div>
    <ArticleJump @navigate="emit('navigate')" />
    <a
      v-for="h in headings"
      :key="h.id"
      :href="`#${h.id}`"
      class="chapter-index-link"
      :style="{ paddingLeft: `${h.level * 0.6 + 0.5}rem` }"
      @click="emit('navigate')"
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
