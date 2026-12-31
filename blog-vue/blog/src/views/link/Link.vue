<template>
  <div>
    <section class="page-hero">
      <div class="wrap page-hero-inner">
        <p class="kicker">FRIEND LINKS</p>
        <h1 class="page-title">友情链接</h1>
        <p class="page-desc">共 {{ friendLinkList.length }} 位朋友站点，欢迎互相交换友链。</p>
      </div>
    </section>

    <div class="wrap page-body">
      <div v-if="friendLinkList.length" class="link-grid">
        <a
          v-for="item in friendLinkList"
          :key="item.id"
          :href="item.linkAddress"
          target="_blank"
          rel="noopener noreferrer"
          class="link-card surface-card lift-card"
        >
          <img class="link-avatar" :src="item.linkAvatar" :alt="item.linkName" loading="lazy" />
          <div class="link-text">
            <div class="link-name">{{ item.linkName }}</div>
            <p class="link-intro">{{ item.linkIntro || '欢迎访问' }}</p>
            <div class="link-domain">{{ domainOf(item.linkAddress) }} <i class="i-arrow" aria-hidden="true">↗</i></div>
          </div>
        </a>
      </div>
      <div v-else class="empty-state">暂无友链</div>

      <div class="apply-card surface-card">
        <p class="kicker">EXCHANGE</p>
        <h2 class="section-title">添加友链</h2>
        <p class="apply-tip">交换友链前请先添加本站信息。需要交换的可在下方留言，留言格式包含：名称、介绍、链接、头像。</p>
        <div class="site-info-list">
          <div class="site-info-row" v-for="row in siteInfoRows" :key="row.label">
            <span class="info-label">{{ row.label }}</span>
            <span class="info-value">{{ row.value }}</span>
            <button type="button" class="copy-mini" @click="copyText(row.value, row.label)">复制</button>
          </div>
        </div>
        <div class="apply-actions">
          <button type="button" class="btn btn-primary btn-sm" @click="copyAll">一键复制本站信息</button>
        </div>
      </div>

      <div class="comment-section surface-card">
        <Comment :type="commentType" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import axios from "axios";
import { useBlogStore } from "@/store";
import { useToast } from "@/components/toast/useToast";
import Comment from "../../components/Comment.vue";

const store = useBlogStore();
const toast = useToast();

const friendLinkList = ref([]);
const commentType = ref(2);

const siteInfoRows = computed(() => {
  const cfg = store.blogInfo?.websiteConfig || {};
  return [
    { label: "名称", value: cfg.websiteName || "千里博客" },
    { label: "简介", value: cfg.websiteIntro || "" },
    { label: "头像", value: cfg.websiteAvatar || "" },
    { label: "地址", value: cfg.websiteAddress || "https://www.macw.cc/" }
  ];
});

function domainOf(url) {
  try {
    return new URL(url).hostname;
  } catch {
    return url || "";
  }
}

function listFriendLink() {
  axios.get("/api/links").then(({ data }) => {
    friendLinkList.value = data.data || [];
  });
}

async function writeClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const ta = document.createElement("textarea");
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  document.execCommand("copy");
  document.body.removeChild(ta);
}

async function copyText(text, label) {
  if (!text) return;
  try {
    await writeClipboard(text);
    toast({ type: "success", message: "已复制" + label });
  } catch {
    toast({ type: "error", message: "复制失败，请手动选择复制" });
  }
}

async function copyAll() {
  const text = siteInfoRows.value.map((r) => `${r.label}：${r.value}`).join("\n");
  try {
    await writeClipboard(text);
    toast({ type: "success", message: "本站友链信息已复制" });
  } catch {
    toast({ type: "error", message: "复制失败，请手动复制" });
  }
}

onMounted(() => {
  listFriendLink();
});
</script>

<style scoped>
.link-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 18px; }
.link-card { padding: 22px; display: flex; gap: 16px; align-items: flex-start; }
.link-card:hover { border-color: var(--accent); }
.link-avatar { width: 56px; height: 56px; border-radius: 12px; object-fit: cover; border: 1px solid var(--line); flex-shrink: 0; background: var(--surface-soft); }
.link-text { min-width: 0; flex: 1; }
.link-name { font-size: 16.5px; font-weight: 700; color: var(--ink); }
.link-intro { margin: 6px 0 10px; font-size: 13px; color: var(--muted); line-height: 1.6; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; min-height: 2.6em; }
.link-domain { font-family: var(--font-mono); font-size: 12px; color: var(--accent); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.apply-card { margin-top: 36px; padding: 30px 32px; }
.section-title { font-size: 22px; font-weight: 700; margin-top: 6px; }
.apply-tip { margin: 10px 0 20px; font-size: 14px; color: var(--muted); line-height: 1.75; }
.site-info-list { border: 1px solid var(--line); border-radius: 10px; overflow: hidden; }
.site-info-row { display: flex; align-items: center; gap: 14px; padding: 11px 16px; background: var(--surface-soft); border-bottom: 1px solid var(--line); font-size: 13.5px; }
.site-info-row:last-child { border-bottom: 0; }
.info-label { width: 38px; flex-shrink: 0; font-weight: 600; color: var(--ink); }
.info-value { flex: 1; min-width: 0; color: var(--ink-soft); word-break: break-all; font-family: var(--font-mono); font-size: 12.5px; }
.copy-mini { flex-shrink: 0; border: 1px solid var(--line-strong); background: var(--surface); color: var(--ink-soft); border-radius: 6px; font-size: 12px; padding: 3px 10px; cursor: pointer; }
.copy-mini:hover { border-color: var(--accent); color: var(--accent); }
.apply-actions { margin-top: 18px; }

.comment-section { margin-top: 24px; padding: 24px 28px 18px; }

@media (max-width: 960px) { .link-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
@media (max-width: 640px) {
  .link-grid { grid-template-columns: 1fr; }
  .apply-card { padding: 22px 20px; }
  .comment-section { padding: 18px 14px; }
}
</style>
