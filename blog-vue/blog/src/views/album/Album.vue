<template>
  <div>
    <section class="page-hero">
      <div class="wrap page-hero-inner">
        <p class="kicker">PHOTO ALBUMS</p>
        <h1 class="page-title">相册</h1>
        <p class="page-desc">共 {{ photoAlbumList.length }} 个相册，用照片记录去过的地方与生活切片。</p>
      </div>
    </section>

    <div class="wrap page-body">
      <div v-if="photoAlbumList.length" class="album-grid">
        <router-link
          v-for="item in photoAlbumList"
          :key="item.id"
          :to="'/albums/' + item.id"
          class="album-card surface-card lift-card"
        >
          <div class="album-cover-wrap">
            <img class="album-cover" :src="item.albumCover" :alt="item.albumName" loading="lazy" />
          </div>
          <div class="album-info">
            <div class="album-name">{{ item.albumName }}</div>
            <p class="album-desc">{{ item.albumDesc || '点击进入查看相册照片' }}</p>
            <span class="album-more">查看相册 <i class="i-arrow" aria-hidden="true">→</i></span>
          </div>
        </router-link>
      </div>
      <div v-else class="empty-state">{{ loading ? '正在加载相册…' : '暂无相册' }}</div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";

const photoAlbumList = ref([]);
const loading = ref(true);

onMounted(() => {
  axios
    .get("/api/photos/albums")
    .then(({ data }) => {
      photoAlbumList.value = data.data || [];
    })
    .finally(() => {
      loading.value = false;
    });
});
</script>

<style scoped>
.album-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
.album-card { overflow: hidden; display: flex; flex-direction: column; }
.album-card:hover { border-color: var(--accent); }
.album-cover-wrap { aspect-ratio: 16 / 10; overflow: hidden; background: var(--surface-soft); }
.album-cover { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .5s var(--ease); }
.album-card:hover .album-cover { transform: scale(1.05); }
.album-info { padding: 20px 22px 22px; display: flex; flex-direction: column; flex: 1; }
.album-name { font-size: 18px; font-weight: 700; color: var(--ink); }
.album-desc { margin: 8px 0 16px; font-size: 13.5px; color: var(--muted); line-height: 1.6; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.album-more { margin-top: auto; font-size: 13px; font-weight: 600; color: var(--accent); }

@media (max-width: 960px) { .album-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 600px) { .album-grid { grid-template-columns: 1fr; } }
</style>
