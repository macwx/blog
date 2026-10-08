<template>
  <!-- 模块 4：写作轨迹。按年统计文章数；比起周级热力图，年度视图不受近期停更影响 -->
  <v-card v-if="years.length > 1" class="hs-card animated zoomIn mt-4">
    <div class="hs-head">
      写作轨迹
      <span class="hs-sub">每年发布的文章数</span>
    </div>
    <div class="hs-years">
      <div
        v-for="item in years"
        :key="item.year"
        class="hs-year"
        :class="{ 'is-now': item.year === currentYear }"
        :title="item.year + ' 年 · ' + item.count + ' 篇'"
      >
        <span class="hs-n">{{ item.count || "" }}</span>
        <div class="hs-bar" :style="{ height: barHeight(item.count) }" />
        <span class="hs-y">{{ String(item.year).slice(2) }}</span>
      </div>
    </div>
    <div class="hs-cap">{{ caption }}</div>
  </v-card>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import axios from "axios";

const MAX_BAR = 88;

const years = ref([]);
const total = ref(0);
const currentYear = new Date().getFullYear();

const maxCount = computed(() =>
  years.value.reduce((max, item) => Math.max(max, item.count), 1)
);

function barHeight(count) {
  return Math.max(3, Math.round((count / maxCount.value) * MAX_BAR)) + "px";
}

const caption = computed(() => {
  if (!years.value.length) return "";
  const best = years.value.reduce((a, b) => (b.count > a.count ? b : a));
  const thisYear = years.value.find(item => item.year === currentYear);
  const parts = [
    "累计 " + total.value + " 篇",
    "最高产 " + best.year + " 年（" + best.count + " 篇）"
  ];
  if (thisYear) {
    parts.push(currentYear + " 年已记 " + thisYear.count + " 篇");
  }
  return parts.join(" · ");
});

onMounted(() => {
  axios
    .get("/api/articles/archives", { params: { current: 1, size: 1000 } })
    .then(({ data }) => {
      const payload = (data && data.data) || {};
      const list = payload.recordList || [];
      if (!list.length) return;

      const map = {};
      list.forEach(item => {
        const year = String(item.createTime || "").slice(0, 4);
        if (!/^\d{4}$/.test(year)) return;
        map[year] = (map[year] || 0) + 1;
      });

      const keys = Object.keys(map).map(Number).filter(n => !Number.isNaN(n));
      if (!keys.length) return;

      const from = Math.min(...keys);
      const to = Math.max(currentYear, ...keys);

      const out = [];
      for (let year = from; year <= to; year++) {
        out.push({ year: year, count: map[String(year)] || 0 });
      }
      // 至少两年才值得画柱状图，否则整块不渲染
      if (out.length < 2) return;

      years.value = out;
      total.value =
        payload.count !== undefined && payload.count !== null
          ? payload.count
          : list.length;
    })
    .catch(() => {
      // 接口异常时整块不渲染
    });
});
</script>
