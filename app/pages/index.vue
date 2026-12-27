<script setup lang="ts">
import { siteConfig } from '~~/config/site.config'

const { laws, grouped } = await useLawList()
</script>

<template>
  <div>
    <h1>{{ siteConfig.projectName }}</h1>
    <p class="home-intro">
      我們提供法律學習與國家考試的常用的法規。資料每週日從<a
        href="https://law.moj.gov.tw/"
        target="_blank"
        rel="noopener"
        >全國法規資料庫</a
      >自動同步，支援筆電（三欄）、平板（雙欄）、手機（單欄）三種閱讀模式。
    </p>

    <div v-if="!laws.length" class="empty-state">尚無法規資料，請先執行同步腳本。</div>

    <section v-for="group in grouped" :key="group.category" class="home-category">
      <h2>{{ group.category }}</h2>
      <ul class="home-law-list">
        <li v-for="law in group.laws" :key="law.pcode">
          <NuxtLink :to="`/law/${law.pcode}`" :class="{ abolished: law.isAbolished }">
            {{ law.name }}
          </NuxtLink>
        </li>
      </ul>
    </section>
  </div>
</template>
