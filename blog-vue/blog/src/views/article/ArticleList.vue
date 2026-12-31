<template>
  <div>
    <section class="page-hero">
      <div class="wrap page-hero-inner">
        <p class="kicker">{{ isCategory ? 'CATEGORY' : 'TAG' }}</p>
        <h1 class="page-title">{{ name || (isCategory ? '分类文章' : '标签文章') }}</h1>
        <p class="page-desc">{{ totalCount !== null ? `共 ${totalCount} 篇相关文章` : '按发布时间从新到旧排列' }}</p>
        <div class="page-breadcrumb">
          <router-link to="/">{{ isCategory ? '全部文章' : '返回文章页' }}</router-link>
          <span>/</span>
          <router-link :to="isCategory ? '/categories' : '/tags'">{{ isCategory ? '分类列表' : '标签列表' }}</router-link>
        </div>
      </div>
    </section>

    <div class="wrap page-body">
      <div v-if="articleList.length" class="cards-grid">
        <template v-for="(item, idx) of articleList" :key="item.id">
          <article class="article-card surface-card lift-card">
            <router-link :to="'/articles/' + item.id" class="card-cover-link">
              <img v-if="item.articleCover" class="card-cover" :src="item.articleCover" :alt="item.articleTitle" loading="lazy" @error="$event.target.style.opacity = 0" />
            </router-link>
            <div class="card-body">
              <div class="meta-line">
                <span>{{ $filters.date(item.createTime) }}</span>
                <template v-if="item.categoryName">
                  <i></i><router-link :to="'/categories/' + item.categoryId" class="cat-link">{{ item.categoryName }}</router-link>
                </template>
              </div>
              <h2 class="card-title">
                <router-link :to="'/articles/' + item.id">{{ item.articleTitle }}</router-link>
              </h2>
              <div v-if="item.tagDTOList && item.tagDTOList.length" class="tag-row">
                <router-link v-for="tag of item.tagDTOList.slice(0, 4)" :key="tag.id" :to="'/tags/' + tag.id" class="tag-link"># {{ tag.tagName }}</router-link>
              </div>
            </div>
          </article>
          <PromoFeedItem v-if="(idx + 1) % 6 === 0" layout="card" :start-index="Math.floor((idx + 1) / 6)" />
        </template>
      </div>
      <div v-else-if="loading" class="empty-state">正在加载文章…</div>
      <div v-else class="empty-state">该{{ isCategory ? '分类' : '标签' }}下暂无文章。</div>

      <div v-if="hasMore" class="load-more-bar">
        <button type="button" class="btn btn-ghost" :disabled="loading" @click="loadMore">
          {{ loading ? '加载中…' : '加载更多' }}
        </button>
      </div>
      <p v-if="!hasMore && articleList.length" class="end-tip">已显示全部 {{ articleList.length }} 篇文章</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { useRoute } from "vue-router";
import axios from "axios";
import PromoFeedItem from "@/components/PromoFeedItem.vue";

const route = useRoute();

const current = ref(1);
const articleList = ref([]);
const name = ref("");
const isCategory = ref(true);
const hasMore = ref(true);
const loading = ref(false);
const totalCount = ref(null);

const pageSize = ref(10);

function loadMore() {
  if (loading.value) return;
  loading.value = true;
  axios.get("/api/articles/condition", {
    params: {
      categoryId: route.params.categoryId,
      tagId: route.params.tagId,
      current: current.value,
    },
  }).then(({ data }) => {
    const d = data.data || {};
    if (d.name) {
      name.value = d.name;
      document.title = `${name.value} - ${isCategory.value ? '分类' : '标签'} - 千里博客`;
    }
    const list = d.articlePreviewDTOList || [];
    const exist = new Set(articleList.value.map((x) => x.id));
    articleList.value.push(...list.filter((x) => !exist.has(x.id)));
    current.value += 1;
    if (totalCount.value !== null) {
      hasMore.value = articleList.value.length < totalCount.value;
    } else {
      hasMore.value = list.length >= pageSize.value && list.length > 0;
    }
  }).finally(() => {
    loading.value = false;
  });
}

onMounted(() => {
  const path = route.path;
  isCategory.value = path.indexOf("/categories") !== -1;
  // 预取分类/标签文章总数，实现精确分页终止
  axios.get(isCategory.value ? "/api/categories" : "/api/tags").then(({ data }) => {
    const list = data.data?.recordList || [];
    const key = isCategory.value ? "id" : "id";
    const paramId = Number(isCategory.value ? route.params.categoryId : route.params.tagId);
    const hit = list.find((x) => Number(x[key]) === paramId);
    if (hit && typeof hit.articleCount === "number") totalCount.value = hit.articleCount;
    if (hit && hit.categoryName && !name.value) name.value = hit.categoryName;
    if (hit && hit.tagName && !name.value) name.value = hit.tagName;
    if (totalCount.value !== null) hasMore.value = articleList.value.length < totalCount.value;
  }).catch(() => {});
  loadMore();
});
</script>

<style scoped>
.cards-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
.article-card { overflow: hidden; display: flex; flex-direction: column; }
.card-cover-link { display: block; aspect-ratio: 16 / 9; overflow: hidden; background: var(--surface-soft); }
.card-cover { width: 100%; height: 100%; object-fit: cover; transition: transform .45s var(--ease); }
.article-card:hover .card-cover { transform: scale(1.03); }
.card-body { padding: 20px 22px; display: flex; flex-direction: column; flex: 1; }
.card-title { margin-top: 10px; font-size: 17.5px; font-weight: 700; line-height: 1.5; }
.card-title a:hover { color: var(--accent); }
.tag-row { margin-top: auto; padding-top: 14px; display: flex; flex-wrap: wrap; gap: 10px; }
.tag-link { font-size: 12px; color: var(--muted); }
.tag-link:hover, .cat-link:hover { color: var(--accent) !important; }
.end-tip { text-align: center; color: var(--muted); font-size: 12.5px; margin-top: 22px; }

@media (max-width: 1024px) { .cards-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 640px) { .cards-grid { grid-template-columns: 1fr; } }
</style>
