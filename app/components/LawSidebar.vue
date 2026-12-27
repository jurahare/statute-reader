<script setup lang="ts">
import { shouldFocusSearch } from '~/composables/useSearchFocus'

/** navigate：使用者已選定目的地，供抽屜據以關閉 */
const emit = defineEmits<{ navigate: [] }>()

const route = useRoute()
const currentPcode = computed(() => (route.params.pcode as string) || null)
const searchQuery = ref('')
const openCategories = ref<Set<string>>(new Set())
const searchInput = ref<HTMLInputElement | null>(null)

// 由 MobileNav「搜尋」按鈕觸發時自動 focus 搜尋框
watch(shouldFocusSearch, (val) => {
  if (val) {
    nextTick(() => {
      searchInput.value?.focus()
      shouldFocusSearch.value = false
    })
  }
})

const { laws, grouped } = await useLawList()

// 搜尋篩選
const displayGroups = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return grouped.value
  return grouped.value
    .map((g) => ({
      ...g,
      laws: g.laws.filter((l) => l.name.toLowerCase().includes(q)),
    }))
    .filter((g) => g.laws.length > 0)
})

// 追蹤哪些分類要展開
function isOpen(cat: string): boolean {
  return openCategories.value.has(cat)
}

function toggleCategory(cat: string) {
  const next = new Set(openCategories.value)
  if (next.has(cat)) {
    next.delete(cat)
  } else {
    next.add(cat)
  }
  openCategories.value = next
}

// 根據路由與搜尋自動展開
watch(
  [currentPcode, displayGroups, searchQuery],
  () => {
    const next = new Set<string>()

    if (searchQuery.value.trim()) {
      // 搜尋模式：展開所有符合的分類
      for (const g of displayGroups.value) {
        next.add(g.category)
      }
    } else {
      // 非搜尋模式：展開目前路由所屬分類
      if (currentPcode.value) {
        const law = laws.value.find((l) => l.pcode === currentPcode.value)
        if (law) next.add(law.customCategory)
      }
    }

    openCategories.value = next
  },
  { immediate: true },
)
</script>

<template>
  <nav aria-label="法規目錄">
    <div class="sidebar-search">
      <input
        ref="searchInput"
        v-model="searchQuery"
        type="search"
        placeholder="搜尋法規..."
        aria-label="搜尋法規"
      />
    </div>

    <div v-if="!laws.length" class="empty-state">尚無法規資料</div>

    <div v-for="group in displayGroups" :key="group.category" class="accordion-category">
      <button
        type="button"
        class="accordion-summary"
        :aria-expanded="isOpen(group.category)"
        @click="toggleCategory(group.category)"
      >
        <span>{{ group.category }}</span>
        <span class="accordion-arrow" aria-hidden="true">▸</span>
      </button>
      <div v-show="isOpen(group.category)" class="accordion-body">
        <NuxtLink
          v-for="law in group.laws"
          :key="law.pcode"
          :to="`/law/${law.pcode}`"
          class="accordion-law-link"
          :class="{ active: law.pcode === currentPcode, abolished: law.isAbolished }"
          :aria-current="law.pcode === currentPcode ? 'page' : undefined"
          @click="emit('navigate')"
        >
          {{ law.name }}
        </NuxtLink>
      </div>
    </div>
  </nav>
</template>

<style scoped>
nav {
  display: block;
}

/* 覆寫 Pico class-less 對 button 的預設樣式 */
.accordion-summary {
  width: 100%;
  margin: 0;
  padding: 0.4rem 0.75rem;
  border: none;
  border-radius: 0;
  background: transparent;
  box-shadow: none;
  /* 不可用 --pico-color：框架在 button 上將它改設為按鈕反白字色（白） */
  color: inherit;
  text-align: left;
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  user-select: none;
}

.accordion-summary:hover {
  background: var(--pico-muted-border-color, #f0f0f0);
}

.accordion-summary:focus-visible {
  outline: 2px solid var(--pico-primary, #0066cc);
  outline-offset: -2px;
}

.accordion-arrow {
  font-size: 0.7rem;
  transition: transform 0.2s ease;
}

.accordion-summary[aria-expanded='true'] .accordion-arrow {
  transform: rotate(90deg);
}
</style>
