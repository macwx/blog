<template>
  <!-- 模块 1：数据概览条。数据全部来自已加载的 blogInfo，接口为空时整块不渲染 -->
  <v-card v-if="ready" class="hs-card animated zoomIn mt-5">
    <div class="hs-stats">
      <template v-for="item in items" :key="item.label">
        <router-link v-if="item.to" :to="item.to" class="hs-stat">
          <b>{{ item.value }}</b>
          <span>{{ item.label }}</span>
        </router-link>
        <div v-else class="hs-stat">
          <b>{{ item.value }}</b>
          <span>{{ item.label }}</span>
        </div>
      </template>
    </div>
  </v-card>
</template>

<script setup>
import { computed } from "vue";
import { useBlogStore } from "@/store";

const store = useBlogStore();

const info = computed(() => store.blogInfo || {});
const cfg = computed(() => info.value.websiteConfig || {});

// 运行天数：建站时间缺失或非法时该项整体不出现，避免显示 NaN
const days = computed(() => {
  const raw = cfg.value.websiteCreateTime;
  if (!raw) return null;
  const start = new Date(String(raw).replace(" ", "T")).getTime();
  if (Number.isNaN(start)) return null;
  return Math.floor((Date.now() - start) / 86400000);
});

// 文章数为 0（配置接口未返回或失败）时不渲染，不留空壳
const ready = computed(() => Number(info.value.articleCount) > 0);

const items = computed(() => {
  const list = [
    { label: "文章", value: info.value.articleCount, to: "/archives" },
    { label: "分类", value: info.value.categoryCount, to: "/categories" },
    { label: "标签", value: info.value.tagCount, to: "/tags" },
    { label: "总访问", value: info.value.viewsCount, to: "" }
  ];
  if (days.value !== null) {
    list.push({ label: "运行天数", value: days.value, to: "" });
  }
  return list.map(item => ({
    ...item,
    value: item.value === null || item.value === undefined ? "-" : item.value
  }));
});
</script>
