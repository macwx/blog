<template>
  <!-- 模块 5：相册精选。每个相册取一张随机图，点击进入相册页 -->
  <v-card v-if="picks.length > 0" class="hs-card animated zoomIn mt-4">
    <div class="hs-head">
      相册精选
      <span class="hs-sub">随手拍下的一些画面</span>
      <router-link to="/albums" class="hs-more">进入相册 →</router-link>
    </div>
    <div class="hs-album">
      <router-link v-for="item in picks" :key="item.id" to="/albums">
        <img
          :src="item.src"
          :alt="item.name"
          :title="item.name"
          loading="lazy"
        />
      </router-link>
    </div>
  </v-card>
</template>

<script setup>
import { onMounted, ref } from "vue";
import axios from "axios";

const MAX_PICKS = 6;

const picks = ref([]);

onMounted(() => {
  axios
    .get("/api/photos/albums")
    .then(({ data }) => {
      const list = (data && data.data) || [];
      if (!list.length) return;
      // 随机图接口每次返回不同图片，加时间戳避免浏览器缓存成固定图
      const stamp = Date.now();
      picks.value = list.slice(0, MAX_PICKS).map((album, index) => ({
        id: album.id,
        name: album.albumName || "",
        src:
          "/api/randomPhoto?albumId=" +
          album.id +
          "&time=" +
          (stamp + index)
      }));
    })
    .catch(() => {
      // 接口异常时整块不渲染
    });
});
</script>
