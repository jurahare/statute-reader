<script setup lang="ts">
import { articleId } from '~/utils/articleNo'
import { hasMultipleParagraphs, parseContent } from '~/utils/lawContent'
import type { AnchoredNode } from '~/utils/lawTree'

defineProps<{
  nodes: AnchoredNode[]
  lawName: string
}>()

/** 標題層級 → 字級：款(level 3)=1rem，每升一層 +0.14rem */
function headingSize(level: number): string {
  return `${1.0 + Math.max(0, 3 - level) * 0.14}rem`
}
</script>

<template>
  <template v-for="(node, i) in nodes" :key="i">
    <!-- heading -->
    <h2
      v-if="node.type === 'heading' && node.name"
      :id="node.id"
      class="chapter-heading"
      :style="{ fontSize: headingSize(node.level ?? 3) }"
    >
      {{ node.name }}
    </h2>

    <!-- article -->
    <div
      v-else-if="node.type === 'article' && node.no"
      :id="articleId(node.no)"
      class="article-block"
    >
      <span class="article-no">
        {{ node.no }}
        <CopyArticleButton :law-name="lawName" :no="node.no" :content="node.content ?? ''" />
      </span>
      <div
        class="article-body"
        :class="{ 'multi-paragraph': hasMultipleParagraphs(node.content ?? '') }"
      >
        <template v-for="(p, pi) in parseContent(node.content ?? '')" :key="pi">
          <p v-if="p.text" :class="`law-${p.type}`">{{ p.text }}</p>
        </template>
      </div>
    </div>

    <!-- recurse children -->
    <RecursiveBody v-if="node.children?.length" :nodes="node.children" :law-name="lawName" />
  </template>
</template>
