<script setup lang="ts">
import { articleId, parseArticleNo } from '~/utils/articleNo'

const emit = defineEmits<{ navigate: [] }>()

const input = ref('')
const notFound = ref(false)

watch(input, () => (notFound.value = false))

function jump() {
  if (!input.value.trim()) return
  const no = parseArticleNo(input.value)
  const target = no ? document.getElementById(articleId(no)) : null
  if (!target) {
    notFound.value = true
    return
  }
  target.scrollIntoView({ behavior: 'smooth' })
  emit('navigate')
}
</script>

<template>
  <div class="article-jump">
    <input
      v-model="input"
      type="text"
      inputmode="decimal"
      enterkeyhint="go"
      autocomplete="off"
      placeholder="條號，如 184 或 15-1"
      aria-label="輸入條號跳轉"
      :aria-invalid="notFound || undefined"
      @keydown.enter="jump"
    />
    <small v-if="notFound" class="article-jump-error" role="alert">找不到此條號</small>
  </div>
</template>
