<template>
  <!-- 模块 2：说说引语卡 ×3 + 复用原有的滚动条。说说无配图，故为纯文字卡 -->
  <v-card v-if="quotes.length > 0" class="hs-card animated zoomIn mt-4">
    <div class="hs-head">
      说说
      <span class="hs-sub">随手记下的片段</span>
      <router-link to="/talks" class="hs-more">全部 →</router-link>
    </div>
    <div class="hs-talks">
      <div
        v-for="(talk, index) in quotes"
        :key="talk.id"
        class="hs-talk"
        :class="{ 'is-lead': index === 0 }"
      >
        <div class="hs-qm">“</div>
        <div class="hs-txt">{{ talk.text }}</div>
        <div class="hs-ft">
          <span>{{ talk.day }}</span>
          <router-link to="/talks">说说 →</router-link>
        </div>
      </div>
    </div>
    <div v-if="rollList && rollList.length" class="hs-roll">
      <Swiper :list="rollList" />
    </div>
  </v-card>
</template>

<script setup>
import { onMounted, ref } from "vue";
import axios from "axios";
import Swiper from "@/components/Swiper.vue";

defineProps({
  // 来自 /api/home/talks 的纯文本列表，交给原有滚动条组件展示
  rollList: {
    type: Array,
    default: () => []
  }
});

const quotes = ref([]);

// 说说正文里混有 <div>/<br> 等标签，这里剥成纯文本再以插值渲染（不用 v-html）
function plain(html) {
  return String(html || "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/div>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/\n{2,}/g, "\n")
    .trim();
}

onMounted(() => {
  axios
    .get("/api/talks", { params: { current: 1, size: 3 } })
    .then(({ data }) => {
      const list = (data && data.data && data.data.recordList) || [];
      quotes.value = list
        .map(item => ({
          id: item.id,
          text: plain(item.content),
          day: String(item.createTime || "").slice(5, 10)
        }))
        .filter(item => item.text.length > 4);
    })
    .catch(() => {
      // 接口异常时整块不渲染，不影响首页其它模块
    });
});
</script>
