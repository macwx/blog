<template>
  <!-- 模块 3：技术雷达最新一期。全站唯一每天由流水线自动变化的内容 -->
  <v-card v-if="items.length > 0" class="hs-card animated zoomIn mt-4">
    <div class="hs-head">
      技术雷达
      <span v-if="dateLabel" class="hs-sub">最新一期 {{ dateLabel }}</span>
      <router-link :to="'/articles/' + articleId" class="hs-more">
        查看本期全部 →
      </router-link>
    </div>
    <div v-for="(item, index) in items" :key="item.url" class="hs-radar-item">
      <span class="hs-idx">{{ index + 1 }}</span>
      <span class="hs-rr">
        <a class="hs-tt" :href="item.url" target="_blank" rel="noopener noreferrer">
          {{ item.title }}
        </a>
        <div v-if="item.desc" class="hs-ds">{{ item.desc }}</div>
      </span>
    </div>
  </v-card>
</template>

<script setup>
import { onMounted, ref } from "vue";
import axios from "axios";

// 技术雷达分类 ID（后台「分类管理」里可查）。分类被改名或删除时，本模块自动不渲染
const RADAR_CATEGORY_ID = 217;
const PREVIEW_COUNT = 4;

const items = ref([]);
const articleId = ref(null);
const dateLabel = ref("");

// 正文形如：1. **[标题](链接)** — 中文描述 · `语言`
const ITEM_RE = /^\d+\.\s+\*\*\[(.+?)\]\((.+?)\)\*\*\s*(.*)$/gm;

function parseItems(content) {
  const out = [];
  let match;
  ITEM_RE.lastIndex = 0;
  while ((match = ITEM_RE.exec(String(content || ""))) !== null) {
    const title = match[1].trim();
    const url = match[2].trim();
    const desc = match[3]
      .replace(/^[\s—–-]+/, "")
      // 去掉结尾的 · `语言` / · `来源` 标记
      .replace(/\s*·\s*`[^`]*`\s*$/, "")
      .replace(/`/g, "")
      .trim();
    if (!title || !url) continue;
    out.push({ title: title, url: url, desc: desc });
    if (out.length >= PREVIEW_COUNT) break;
  }
  return out;
}

onMounted(async () => {
  try {
    const { data: listRes } = await axios.get("/api/articles/condition", {
      params: { categoryId: RADAR_CATEGORY_ID, current: 1, size: 20 }
    });
    const list =
      (listRes && listRes.data && listRes.data.articlePreviewDTOList) || [];
    if (!list.length) return;

    // 取 id 最大的一篇作为最新一期，不依赖接口返回顺序
    const latest = list.reduce((a, b) => (Number(b.id) > Number(a.id) ? b : a));
    const title = String(latest.articleTitle || "");
    const dateMatch = title.match(/\d{4}-\d{2}-\d{2}/);

    const { data: detailRes } = await axios.get("/api/articles/" + latest.id);
    const parsed = parseItems(detailRes && detailRes.data && detailRes.data.articleContent);
    if (!parsed.length) return;

    articleId.value = latest.id;
    dateLabel.value = dateMatch ? dateMatch[0] : "";
    items.value = parsed;
  } catch (e) {
    // 接口异常或分类为空：整块不渲染，不留空壳
  }
});
</script>
