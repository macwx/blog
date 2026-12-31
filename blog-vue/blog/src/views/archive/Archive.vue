<template>
  <div>
    <section class="page-hero">
      <div class="wrap page-hero-inner">
        <p class="kicker">ARCHIVES</p>
        <h1 class="page-title">文章归档</h1>
        <p class="page-desc">目前共计 {{ count }} 篇文章，按时间线从新到旧记录。</p>
      </div>
    </section>

    <div class="wrap page-body">
      <div class="page-narrow surface-card archive-card" ref="cardRef">
        <div v-if="loading" class="empty-state">正在加载归档…</div>
        <template v-else>
          <div v-for="(group, gi) in groupedByYear" :key="group.year" class="year-group">
            <div class="year-label">{{ group.year }}</div>
            <ul class="timeline-list">
              <template v-for="(item, idx) of group.items" :key="item.id">
                <li class="timeline-item">
                  <span class="time">{{ shortDate(item.createTime) }}</span>
                  <span class="dot" aria-hidden="true"></span>
                  <router-link :to="'/articles/' + item.id" class="item-link">{{ item.articleTitle }}</router-link>
                </li>
                <li v-if="(idx + 1) % 15 === 0" class="timeline-ad-li">
                  <PromoFeedItem layout="strip" :start-index="gi + idx" />
                </li>
              </template>
            </ul>
          </div>
          <div v-if="!archiveList.length" class="empty-state">暂无归档文章</div>
        </template>

        <div v-if="pages > 1" class="pagination-wrap">
          <v-pagination
            v-model="current"
            :length="pages"
            :total-visible="7"
            density="comfortable"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import axios from "axios";
import dayjs from "dayjs";
import PromoFeedItem from "@/components/PromoFeedItem.vue";

const current = ref(1);
const size = ref(30);
const count = ref(0);
const archiveList = ref([]);
const loading = ref(false);
const cardRef = ref(null);

const pages = computed(() => Math.ceil(count.value / size.value) || 1);

const groupedByYear = computed(() => {
  const map = new Map();
  for (const item of archiveList.value) {
    const y = dayjs(item.createTime).year();
    if (!map.has(y)) map.set(y, []);
    map.get(y).push(item);
  }
  return Array.from(map.entries()).sort((a, b) => b[0] - a[0]).map(([year, items]) => ({ year, items }));
});

function shortDate(v) { return v ? dayjs(v).format("MM-DD") : ""; }

function listArchives() {
  loading.value = true;
  axios.get("/api/articles/archives", {
    params: { current: current.value, size: size.value },
  }).then(({ data }) => {
    archiveList.value = data.data.recordList || [];
    count.value = data.data.count || 0;
  }).finally(() => {
    loading.value = false;
  });
}

let firstLoad = true;
watch(current, () => {
  listArchives();
  if (!firstLoad && cardRef.value) {
    const top = cardRef.value.getBoundingClientRect().top + window.scrollY - 88;
    window.scrollTo({ top, behavior: "smooth" });
  }
  firstLoad = false;
});

listArchives();
</script>

<style scoped>
.archive-card { padding: clamp(24px, 3.4vw, 40px); }
.year-group + .year-group { margin-top: 36px; }
.year-label { font-family: var(--font-mono); font-size: 28px; font-weight: 800; color: var(--ink); letter-spacing: -.02em; margin-bottom: 14px; }
.timeline-list { list-style: none; padding: 0; margin: 0; border-left: 1px solid var(--line); margin-left: 6px; }
.timeline-item { display: flex; align-items: center; gap: 14px; padding: 10px 0 10px 18px; position: relative; }
.dot { position: absolute; left: -5px; width: 9px; height: 9px; border-radius: 50%; background: var(--line-strong); transition: background .2s ease; }
.timeline-item:hover .dot { background: var(--accent); }
.time { font-family: var(--font-mono); font-size: 13px; color: var(--muted); flex: none; width: 44px; }
.item-link { font-size: 15px; color: var(--ink-soft); transition: color .2s ease; }
.item-link:hover { color: var(--accent); }
.pagination-wrap { margin-top: 36px; display: flex; justify-content: center; }
</style>

<style scoped>
.timeline-ad-li { list-style: none !important; margin: 18px 0 26px 0; padding: 0; }
</style>
