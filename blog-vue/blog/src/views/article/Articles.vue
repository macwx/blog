<template>
  <div>
    <section class="page-hero">
      <div class="wrap page-hero-inner">
        <p class="kicker">ALL WRITING</p>
        <h1 class="page-title">全部文章</h1>
        <p class="page-desc">共 {{ totalCount }} 篇文章。支持按关键词检索，或按分类筛选。</p>
      </div>
    </section>

    <div class="wrap page-body">
      <!-- 搜索栏 -->
      <form class="articles-toolbar surface-card" @submit.prevent="submitSearch">
        <div class="kw-input-wrap">
          <input v-model="keywordInput" class="text-input" type="search" placeholder="搜索文章标题或内容，回车搜索…" aria-label="文章关键词搜索" />
        </div>
        <button type="submit" class="btn btn-primary" :disabled="loading">搜索</button>
        <button v-if="activeKeyword || selectedCategory" type="button" class="btn btn-ghost" @click="resetFilters">重置</button>
      </form>

      <!-- 分类筛选 -->
      <div class="cat-filter-bar" role="group" aria-label="按分类筛选">
        <button
          type="button"
          class="chip cat-chip"
          :class="{ active: !selectedCategory }"
          @click="selectCategory(null)"
        >全部</button>
        <button
          v-for="cat in sortedCategories"
          :key="cat.id"
          type="button"
          class="chip cat-chip"
          :class="{ active: String(selectedCategory) === String(cat.id) }"
          @click="selectCategory(cat.id)"
        >{{ cat.categoryName }} <span class="cat-n">{{ cat.articleCount }}</span></button>
      </div>

      <div class="result-meta">
        <span v-if="activeKeyword">关键词「{{ activeKeyword }}」共找到 {{ filteredResults.length }} 篇</span>
        <span v-else>已加载 {{ articles.length }} / {{ totalCount }} 篇</span>
        <span class="view-toggle">
          <button type="button" :class="{ active: viewMode === 'grid' }" @click="viewMode = 'grid'">网格</button>
          <button type="button" :class="{ active: viewMode === 'list' }" @click="viewMode = 'list'">列表</button>
        </span>
      </div>

      <div v-if="displayItems.length" :class="viewMode === 'grid' ? 'cards-grid' : 'cards-list'">
        <template v-for="(item, idx) in displayItems" :key="item.id">
          <article class="article-card surface-card lift-card">
            <router-link :to="'/articles/' + item.id" class="card-cover-link" v-if="item.articleCover">
              <img class="card-cover" :src="item.articleCover" :alt="item.articleTitle" loading="lazy" @error="hideBrokenImg" />
            </router-link>
            <div class="card-body">
              <div class="meta-line">
                <span class="pin" v-if="Number(item.isTop) === 1">置顶</span>
                <span>{{ formatDate(item.createTime) }}</span>
                <template v-if="item.categoryName">
                  <i></i>
                  <router-link :to="'/categories/' + item.categoryId" class="cat-link">{{ item.categoryName }}</router-link>
                </template>
              </div>
              <h2 class="card-title">
                <router-link :to="'/articles/' + item.id" v-html="highlight(item.articleTitle)"></router-link>
              </h2>
              <p v-if="item.excerpt" class="card-ex" v-html="highlight(item.excerpt)"></p>
              <div v-if="item.tagDTOList && item.tagDTOList.length" class="tag-row">
                <router-link v-for="t in item.tagDTOList.slice(0, 3)" :key="t.id" :to="'/tags/' + t.id" class="tag-link"># {{ t.tagName }}</router-link>
              </div>
            </div>
          </article>
          <PromoFeedItem
            v-if="(idx + 1) % 6 === 0"
            :layout="viewMode === 'grid' ? 'card' : 'banner'"
            :start-index="Math.floor((idx + 1) / 6)"
          />
        </template>
      </div>
      <div v-else-if="loading" class="empty-state">正在加载文章…</div>
      <div v-else class="empty-state">没有找到符合条件的文章。</div>

      <div class="load-more-bar" v-if="canLoadMore">
        <button type="button" class="btn btn-ghost" :disabled="loading" @click="loadMore">
          {{ loading ? '加载中…' : (activeKeyword ? '显示更多结果' : '加载更多') }}
        </button>
      </div>
      <p v-if="!canLoadMore && articles.length && !activeKeyword" class="end-tip">已加载全部文章</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import axios from "axios";
import dayjs from "dayjs";
import { useBlogStore } from "@/store";
import PromoFeedItem from "@/components/PromoFeedItem.vue";

const store = useBlogStore();
const route = useRoute();
const router = useRouter();

const articles = ref([]);
const searchResults = ref([]);
const categories = ref([]);
const selectedCategory = ref(null);
const keywordInput = ref(String(route.query.keyword || ""));
const activeKeyword = ref(String(route.query.keyword || "").trim());
const currentPage = ref(1);
const hasMore = ref(true);
const loading = ref(false);
const viewMode = ref("grid");
const kwPage = ref(1);
const KW_SIZE = 12;

const blogInfo = computed(() => store.blogInfo);
const totalCount = computed(() => blogInfo.value.articleCount || 0);

const sortedCategories = computed(() =>
  [...categories.value].sort((a, b) => (b.articleCount || 0) - (a.articleCount || 0))
);

const categoryObj = computed(() => categories.value.find((c) => String(c.id) === String(selectedCategory.value)));

const filteredResults = computed(() => searchResults.value);

const kwDisplayList = computed(() => filteredResults.value.slice(0, kwPage.value * KW_SIZE));
const displayItems = computed(() => activeKeyword.value ? kwDisplayList.value : articles.value);

const canLoadMore = computed(() => {
  if (loading.value) return false;
  if (activeKeyword.value) return kwDisplayList.value.length < filteredResults.value.length;
  return hasMore.value && (totalCount.value ? articles.value.length < totalCount.value : true);
});

function formatDate(v) { return v ? dayjs(v).format("YYYY-MM-DD") : ""; }

function cleanText(md) {
  return String(md || "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*`~|]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function escapeReg(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

function highlight(text) {
  const safe = escapeHtml(text);
  if (!activeKeyword.value) return safe;
  return safe.replace(new RegExp(escapeReg(escapeHtml(activeKeyword.value)), "gi"), (m) => `<mark>${m}</mark>`);
}

function hideBrokenImg(e) { e.target.style.display = "none"; }

async function loadAllArticles() {
  loading.value = true;
  try {
    const { data } = await axios.get("/api/articles", { params: { current: currentPage.value } });
    const list = Array.isArray(data.data) ? data.data : [];
    const exist = new Set(articles.value.map((a) => a.id));
    const mapped = list
      .filter((x) => !exist.has(x.id))
      .map((x) => ({
        ...x,
        excerpt: cleanText(x.articleContent).slice(0, 110),
      }));
    articles.value.push(...mapped);
    currentPage.value += 1;
    if (!list.length || list.length < 10) hasMore.value = false;
  } finally {
    loading.value = false;
  }
}

async function loadCategoryArticles() {
  loading.value = true;
  try {
    const { data } = await axios.get("/api/articles/condition", {
      params: { categoryId: selectedCategory.value, current: currentPage.value },
    });
    const list = (data.data && data.data.articlePreviewDTOList) || [];
    const exist = new Set(articles.value.map((a) => a.id));
    articles.value.push(...list.filter((x) => !exist.has(x.id)));
    currentPage.value += 1;
    const limit = categoryObj.value ? categoryObj.value.articleCount : null;
    if (!list.length || (limit !== null && articles.value.length >= limit)) hasMore.value = false;
  } finally {
    loading.value = false;
  }
}

async function runKeywordSearch() {
  loading.value = true;
  try {
    const { data } = await axios.get("/api/articles/search", {
      params: { current: 1, keywords: activeKeyword.value },
    });
    const list = Array.isArray(data.data) ? data.data : [];
    searchResults.value = list.map((x) => ({
      ...x,
      excerpt: cleanText(x.articleContent).slice(0, 180),
      tagDTOList: [],
      categoryName: x.categoryName || "",
    }));
  } finally {
    loading.value = false;
  }
}

function loadMore() {
  if (!canLoadMore.value) return;
  if (activeKeyword.value) kwPage.value += 1;
  else if (selectedCategory.value) loadCategoryArticles();
  else loadAllArticles();
}

function reloadCurrent() {
  articles.value = [];
  currentPage.value = 1;
  hasMore.value = true;
  kwPage.value = 1;
  if (activeKeyword.value) runKeywordSearch();
  else if (selectedCategory.value) loadCategoryArticles();
  else loadAllArticles();
}

function submitSearch() {
  const kw = keywordInput.value.trim();
  activeKeyword.value = kw;
  selectedCategory.value = null;
  router.replace({ path: "/articles", query: kw ? { keyword: kw } : {} }).catch(() => {});
  reloadCurrent();
}

function selectCategory(id) {
  selectedCategory.value = id;
  reloadCurrent();
}

function resetFilters() {
  keywordInput.value = "";
  activeKeyword.value = "";
  selectedCategory.value = null;
  router.replace({ path: "/articles" }).catch(() => {});
  reloadCurrent();
}

watch(() => route.query.keyword, (val) => {
  const kw = String(val || "").trim();
  if (kw !== activeKeyword.value) {
    keywordInput.value = kw;
    activeKeyword.value = kw;
    selectedCategory.value = null;
    reloadCurrent();
  }
});

onMounted(() => {
  axios.get("/api/categories").then(({ data }) => {
    categories.value = data.data?.recordList || [];
  }).catch(() => {});
  reloadCurrent();
});
</script>

<style scoped>
.articles-toolbar { display: flex; gap: 12px; padding: 18px; align-items: center; }
.kw-input-wrap { flex: 1; min-width: 0; }

.cat-filter-bar {
  display: flex; flex-wrap: wrap; gap: 8px; margin-top: 20px;
  max-height: 116px; overflow-y: auto;
}
.cat-chip { cursor: pointer; background: var(--surface); font-family: var(--font-sans); }
.cat-chip.active { background: var(--ink); color: var(--bg); border-color: var(--ink); }
.cat-chip.active .cat-n { color: var(--bg); opacity: .75; }
.cat-n { font-size: 11px; color: var(--muted); font-family: var(--font-mono); }

.result-meta { margin: 22px 0 16px; display: flex; justify-content: space-between; align-items: center; font-size: 13px; color: var(--muted); }
.view-toggle { display: inline-flex; border: 1px solid var(--line); border-radius: 8px; overflow: hidden; }
.view-toggle button { padding: 5px 12px; border: 0; background: var(--surface); color: var(--muted); font-size: 12.5px; cursor: pointer; }
.view-toggle button.active { background: var(--ink); color: var(--bg); }

.cards-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
.cards-list { display: flex; flex-direction: column; gap: 14px; }

.article-card { overflow: hidden; display: flex; flex-direction: column; }
.card-cover-link { display: block; aspect-ratio: 16 / 9; overflow: hidden; background: var(--surface-soft); }
.card-cover { width: 100%; height: 100%; object-fit: cover; transition: transform .45s var(--ease); }
.article-card:hover .card-cover { transform: scale(1.03); }
.card-body { padding: 20px 22px 20px; display: flex; flex-direction: column; flex: 1; }
.card-title { margin-top: 10px; font-size: 18px; font-weight: 700; line-height: 1.5; letter-spacing: -.01em; }
.card-title a:hover { color: var(--accent); }
.card-ex { margin-top: 10px; font-size: 14px; color: var(--muted); line-height: 1.75; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.tag-row { margin-top: auto; padding-top: 14px; display: flex; flex-wrap: wrap; gap: 10px; }
.tag-link { font-size: 12px; color: var(--muted); }
.tag-link:hover, .cat-link:hover { color: var(--accent) !important; }

.cards-list .article-card { flex-direction: row; }
.cards-list .card-cover-link { flex: 0 0 220px; aspect-ratio: auto; }
.cards-list .card-body { flex: 1; }

.end-tip { text-align: center; color: var(--muted); font-size: 12.5px; margin-top: 22px; }

@media (max-width: 1024px) { .cards-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 680px) {
  .cards-grid { grid-template-columns: 1fr; }
  .cards-list .article-card { flex-direction: column; }
  .cards-list .card-cover-link { flex: none; aspect-ratio: 16 / 9; }
  .articles-toolbar { flex-wrap: wrap; }
  .kw-input-wrap { flex-basis: 100%; }
}
</style>
