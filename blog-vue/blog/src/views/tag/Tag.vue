<template>
  <div>
    <section class="page-hero">
      <div class="wrap page-hero-inner">
        <p class="kicker">TAGS</p>
        <h1 class="page-title">标签</h1>
        <p class="page-desc">共 {{ count }} 个关键词标签，支持名称搜索与排序。</p>
      </div>
    </section>

    <div class="wrap page-body">
      <div class="page-narrow">
        <div class="tag-toolbar">
          <input v-model="keyword" class="text-input" type="search" placeholder="搜索标签名称…" aria-label="搜索标签" />
          <div class="sort-toggle" role="group" aria-label="标签排序方式">
            <button type="button" :class="{ active: sortMode === 'name' }" @click="sortMode = 'name'">拼音 / 字母</button>
            <button type="button" :class="{ active: sortMode === 'id' }" @click="sortMode = 'id'">默认顺序</button>
          </div>
        </div>

        <div v-if="filteredTags.length" class="tag-cloud-box surface-card">
          <router-link
            v-for="tag in filteredTags"
            :key="tag.id"
            :to="'/tags/' + tag.id"
            class="tag-item"
          ># {{ tag.tagName }}</router-link>
        </div>
        <div v-else class="empty-state">{{ loading ? '正在加载标签…' : '没有匹配的标签' }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import axios from "axios";

const tagList = ref([]);
const count = ref(0);
const loading = ref(true);
const keyword = ref("");
const sortMode = ref("name");

const filteredTags = computed(() => {
  const kw = keyword.value.trim().toLowerCase();
  let list = tagList.value.filter((t) => !kw || String(t.tagName || "").toLowerCase().includes(kw));
  list = [...list].sort((a, b) => {
    if (sortMode.value === "id") return Number(a.id) - Number(b.id);
    return String(a.tagName).localeCompare(String(b.tagName), "zh-Hans-CN");
  });
  return list;
});

axios.get("/api/tags").then(({ data }) => {
  tagList.value = data.data?.recordList || [];
  count.value = data.data?.count || tagList.value.length;
}).finally(() => {
  loading.value = false;
});
</script>

<style scoped>
.tag-toolbar { display: flex; gap: 12px; margin-bottom: 20px; align-items: center; }
.tag-cloud-box { padding: clamp(22px, 3vw, 34px); display: flex; flex-wrap: wrap; gap: 10px; }
.tag-item {
  display: inline-flex;
  align-items: center;
  padding: 8px 16px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink-soft);
  font-size: 14px;
  transition: all .2s ease;
}
.tag-item:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-soft); transform: translateY(-1px); }

.sort-toggle { display: flex; border: 1px solid var(--line); border-radius: 10px; overflow: hidden; flex: none; }
.sort-toggle button { padding: 0 14px; min-height: 46px; border: 0; background: var(--surface); color: var(--muted); font-size: 13px; cursor: pointer; white-space: nowrap; }
.sort-toggle button.active { background: var(--ink); color: var(--bg); }

@media (max-width: 600px) { .tag-toolbar { flex-direction: column; align-items: stretch; } .sort-toggle button { flex: 1; } }
</style>
