<template>
  <!-- 模块 9：订阅入口（右栏）。rss.xml 由服务端流水线每次运行自动重建 -->
  <v-card class="blog-card animated zoomIn mt-5">
    <div class="web-info-title">
      <v-icon size="18">mdi-rss</v-icon>
      订阅
    </div>
    <a class="hs-rss-url" :href="rssUrl" target="_blank" rel="noopener noreferrer">
      {{ rssUrl }}
    </a>
    <div class="hs-rss-tip">
      用任意 RSS 阅读器订阅，新文章自动推送
    </div>
  </v-card>
</template>

<script setup>
const rssUrl = "https://www.macw.cc/rss.xml";
</script>
