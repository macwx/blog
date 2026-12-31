<template>
  <footer class="site-footer">
    <div class="wrap">
      <div class="foot-top">
        <div class="foot-brand">
          <router-link to="/" class="brand-mini">
            <span class="brand-mark" aria-hidden="true">{{ brandMark }}</span>
            <span>{{ websiteName }}</span>
          </router-link>
          <p class="foot-tagline">{{ motto }}</p>
        </div>
        <nav class="foot-nav" aria-label="页脚导航">
          <router-link to="/articles">文章</router-link>
          <router-link to="/archives">归档</router-link>
          <router-link to="/categories">分类</router-link>
          <router-link to="/tags">标签</router-link>
          <router-link to="/talks">说说</router-link>
          <router-link to="/albums">相册</router-link>
          <router-link to="/links">友链</router-link>
          <router-link to="/message">留言</router-link>
          <router-link to="/clawdchat">社区</router-link>
          <router-link to="/about">关于</router-link>
          <a href="https://www.macw.cc/rss.xml" target="_blank" rel="noopener noreferrer">RSS</a>
        </nav>
      </div>
      <div class="foot-bottom">
        <div class="foot-meta">
          <span>© {{ startYear }} - {{ currentYear }} By {{ author }}</span>
          <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer">{{ websiteRecordNo }}</a>
        </div>
        <div class="foot-meta mono">BUILT WITH VUE 3 · SPRING BOOT</div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { computed } from "vue";
import { useBlogStore } from "@/store";
import dayjs from "dayjs";

const store = useBlogStore();
const websiteConfig = computed(() => store.blogInfo.websiteConfig || {});
const websiteName = computed(() => websiteConfig.value.websiteName || "千里博客");
const brandMark = computed(() => websiteName.value.slice(0, 1));
const author = computed(() => websiteConfig.value.websiteAuthor || "清如许");
const motto = computed(() => websiteConfig.value.websiteIntro || "种一棵树最好的时间是十年前，或者现在！");
const websiteRecordNo = computed(() => websiteConfig.value.websiteRecordNo || "豫ICP备16024132号");
const startYear = computed(() => websiteConfig.value.websiteCreateTime ? dayjs(websiteConfig.value.websiteCreateTime).year() : 2018);
const currentYear = new Date().getFullYear();
</script>

<style scoped>
.site-footer {
  border-top: 1px solid var(--line);
  background: var(--bg);
  padding: 38px 0 26px;
  transition: background-color .3s ease, border-color .3s ease;
}
.foot-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 28px;
  flex-wrap: wrap;
  padding-bottom: 28px;
}
.foot-brand { display: flex; flex-direction: column; gap: 10px; }
.brand-mini { display: inline-flex; align-items: center; gap: 10px; font-weight: 800; font-size: 15.5px; }
.brand-mark {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: var(--ink);
  color: var(--bg);
  display: grid;
  place-items: center;
  font-weight: 800;
  font-size: 13px;
}
.foot-tagline { margin: 0; font-size: 13px; color: var(--muted); }
.foot-nav { display: flex; flex-wrap: wrap; gap: 10px 22px; max-width: 640px; justify-content: flex-end; }
.foot-nav a { font-size: 13.5px; color: var(--ink-soft); transition: color .2s ease; }
.foot-nav a:hover { color: var(--accent); }
.foot-bottom {
  padding-top: 20px;
  border-top: 1px solid var(--line);
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 12.5px;
  color: var(--muted);
}
.foot-meta { display: flex; flex-wrap: wrap; align-items: center; gap: 16px; }
.foot-meta a { color: var(--muted); }
.foot-meta a:hover { color: var(--accent); }
.mono { font-family: var(--font-mono); font-size: 11.5px; letter-spacing: .06em; }

@media (max-width: 720px) {
  .foot-nav { justify-content: flex-start; }
}
</style>
