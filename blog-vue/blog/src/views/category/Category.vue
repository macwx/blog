<template>
  <div>
    <section class="page-hero">
      <div class="wrap page-hero-inner">
        <p class="kicker">CATEGORIES</p>
        <h1 class="page-title">分类</h1>
        <p class="page-desc">共 {{ count }} 个主题分类。点击分类查看该方向下的全部文章。</p>
      </div>
    </section>

    <div class="wrap page-body">
      <div class="filter-row">
        <input v-model="filterKw" class="text-input filter-input" type="search" placeholder="筛选分类名称…" aria-label="筛选分类" />
      </div>

      <div v-if="filteredCategories.length" class="cat-grid">
        <router-link
          v-for="item in filteredCategories"
          :key="item.id"
          :to="'/categories/' + item.id"
          class="cat-card surface-card lift-card"
        >
          <div class="cat-top">
            <h2 class="cat-name">{{ item.categoryName }}</h2>
            <span class="cat-count"><b>{{ item.articleCount || 0 }}</b> 篇</span>
          </div>
          <div class="bar-track" aria-hidden="true">
            <div class="bar-fill" :style="{ width: barWidth(item.articleCount) }"></div>
          </div>
        </router-link>
      </div>
      <div v-else class="empty-state">{{ loading ? '正在加载分类…' : '没有匹配的分类' }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import axios from "axios";

const categoryList = ref([]);
const count = ref(0);
const loading = ref(true);
const filterKw = ref("");

const maxCount = computed(() => Math.max(1, ...categoryList.value.map((c) => c.articleCount || 0)));

const filteredCategories = computed(() => {
  const kw = filterKw.value.trim().toLowerCase();
  const sorted = [...categoryList.value].sort((a, b) => (b.articleCount || 0) - (a.articleCount || 0));
  if (!kw) return sorted;
  return sorted.filter((c) => String(c.categoryName || "").toLowerCase().includes(kw));
});

function barWidth(n) {
  return Math.max(4, Math.round(((n || 0) / maxCount.value) * 100)) + "%";
}

axios.get("/api/categories").then(({ data }) => {
  categoryList.value = data.data?.recordList || [];
  count.value = data.data?.count || categoryList.value.length;
}).finally(() => {
  loading.value = false;
});
</script>

<style scoped>
.filter-row { margin-bottom: 22px; display: flex; justify-content: flex-end; }
.filter-input { max-width: 280px; }
.cat-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
.cat-card { padding: 22px 24px 20px; display: block; }
.cat-card:hover { border-color: var(--accent); }
.cat-top { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
.cat-name { font-size: 17px; font-weight: 700; line-height: 1.4; }
.cat-count { font-size: 12.5px; color: var(--muted); white-space: nowrap; }
.cat-count b { font-family: var(--font-mono); font-size: 18px; color: var(--ink); font-weight: 700; margin-right: 2px; }
.bar-track { margin-top: 18px; height: 4px; border-radius: 2px; background: var(--surface-soft); overflow: hidden; }
.bar-fill { height: 100%; background: var(--accent); border-radius: 2px; transition: width .5s var(--ease); }

@media (max-width: 960px) { .cat-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 600px) { .cat-grid { grid-template-columns: 1fr; } .filter-input { max-width: none; } }
</style>
