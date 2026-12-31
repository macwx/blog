<template>
  <div>
    <section class="page-hero">
      <div class="wrap page-hero-inner">
        <nav class="page-breadcrumb" aria-label="面包屑导航">
          <router-link to="/">首页</router-link>
          <span>/</span>
          <router-link to="/albums">相册</router-link>
          <span>/</span>
          <span>{{ photoAlbumName || '照片' }}</span>
        </nav>
        <p class="kicker">ALBUM PHOTOS</p>
        <h1 class="page-title">{{ photoAlbumName || '相册照片' }}</h1>
        <p class="page-desc">已加载 {{ photoList.length }} 张照片，点击任意照片可放大浏览。</p>
      </div>
    </section>

    <div class="wrap page-body">
      <div v-if="photoList.length" class="photo-grid">
        <button
          v-for="(item, index) in photoList"
          :key="index"
          type="button"
          class="photo-item"
          @click="preview(index)"
        >
          <img :src="item" loading="lazy" :alt="photoAlbumName + ' ' + (index + 1)" />
        </button>
      </div>
      <div v-else-if="!loading" class="empty-state">该相册暂无照片</div>

      <div ref="scrollSentinel" class="sentinel" aria-hidden="true"></div>
      <div class="load-more-bar" v-if="loading">
        <span class="loading-text">正在加载照片…</span>
      </div>
      <div class="load-more-bar" v-else-if="!hasMore && photoList.length">
        <span class="loading-text">已加载全部照片</span>
      </div>
      <div class="back-bar">
        <router-link to="/albums" class="btn btn-ghost btn-sm">← 返回相册列表</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import { useRoute } from "vue-router";
import axios from "axios";
import { useImagePreview } from "@/composables/useImagePreview";

const route = useRoute();
const lightbox = useImagePreview();

const photoAlbumName = ref("");
const photoList = ref([]);
const current = ref(1);
const size = ref(12);
const hasMore = ref(true);
const loading = ref(false);
const scrollSentinel = ref(null);
let observer = null;

function preview(index) {
  lightbox.open(photoList.value, index);
}

function loadPhotos() {
  if (loading.value || !hasMore.value) return;
  loading.value = true;
  axios
    .get("/api/albums/" + route.params.albumId + "/photos", {
      params: { current: current.value, size: size.value }
    })
    .then(({ data }) => {
      const d = data.data || {};
      photoAlbumName.value = d.photoAlbumName || "";
      if (d.photoAlbumName) document.title = d.photoAlbumName + " - 千里博客";
      const list = d.photoList || [];
      if (list.length) {
        photoList.value.push(...list);
        current.value++;
        if (list.length < size.value) hasMore.value = false;
      } else {
        hasMore.value = false;
      }
    })
    .catch(() => {
      hasMore.value = false;
    })
    .finally(() => {
      loading.value = false;
    });
}

onMounted(() => {
  loadPhotos();
  observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting && hasMore.value && !loading.value) loadPhotos();
    },
    { rootMargin: "240px 0px" }
  );
  if (scrollSentinel.value) observer.observe(scrollSentinel.value);
});

onUnmounted(() => {
  if (observer) observer.disconnect();
});
</script>

<style scoped>
.photo-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.photo-item { padding: 0; border: 1px solid var(--line); border-radius: 10px; overflow: hidden; background: var(--surface-soft); aspect-ratio: 4 / 3; cursor: zoom-in; display: block; }
.photo-item img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .45s var(--ease); }
.photo-item:hover img { transform: scale(1.04); }
.sentinel { height: 1px; }
.loading-text { font-size: 13px; color: var(--muted); font-family: var(--font-mono); }
.back-bar { margin-top: 24px; display: flex; justify-content: center; }

@media (max-width: 900px) { .photo-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 520px) { .photo-grid { gap: 10px; } }
</style>
