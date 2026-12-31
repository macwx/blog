<template>
  <v-dialog v-model="searchFlag" max-width="680" scrollable class="search-dialog">
    <v-card class="search-card" elevation="0">
      <div class="search-head">
        <div>
          <p class="kicker">SEARCH</p>
          <h2 class="search-title">搜索文章</h2>
        </div>
        <button type="button" class="search-close" aria-label="关闭搜索" @click="searchFlag = false">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </div>

      <div class="search-input-box">
        <svg class="s-icon" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4.5 4.5"/></svg>
        <input
          ref="inputRef"
          v-model="keywords"
          type="search"
          class="search-input"
          placeholder="输入标题或正文关键词，回车打开第一条结果"
          aria-label="搜索关键词"
          @keydown.enter.prevent="goFirst"
        />
        <button v-if="keywords" type="button" class="search-clear" aria-label="清空关键词" @click="keywords = ''">清空</button>
      </div>

      <div class="search-results">
        <div v-if="loading" class="search-tip">正在搜索「{{ lastQuery }}」…</div>
        <div v-else-if="!keywords.trim()" class="search-tip">输入关键词即可检索全站文章，支持标题与正文匹配。</div>
        <div v-else-if="flag && articleList.length === 0" class="search-tip">没有找到与「{{ keywords }}」相关的文章</div>

        <ul v-if="!loading && articleList.length" class="result-list">
          <li v-for="item in articleList.slice(0, 20)" :key="item.id" class="result-item">
            <a href="javascript:;" @click.prevent="goTo(item.id)">
              <span class="result-title" v-html="highlightText(item.articleTitle)"></span>
              <p class="result-snippet" v-html="buildSnippet(item)"></p>
            </a>
          </li>
        </ul>
      </div>

      <div class="search-foot">
        <span class="result-count" v-if="articleList.length">共找到 {{ articleList.length }} 篇相关文章{{ articleList.length > 20 ? '（展示前 20 条）' : '' }}</span>
        <span class="result-count" v-else>按 Esc 关闭</span>
        <a
          v-if="keywords.trim()"
          href="javascript:;"
          class="view-all-link"
          @click.prevent="goAllResults"
        >在文章页查看全部结果 →</a>
      </div>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, computed, watch, nextTick, onUnmounted } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import { useBlogStore } from "@/store";

const store = useBlogStore();
const router = useRouter();

const keywords = ref("");
const lastQuery = ref("");
const articleList = ref([]);
const flag = ref(false);
const loading = ref(false);
const inputRef = ref(null);

let debounceTimer = null;
let abortController = null;
let reqSeq = 0;

const searchFlag = computed({
  get: () => store.searchFlag,
  set: (value) => { store.searchFlag = value; },
});

function escapeHtml(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function stripHtml(s) {
  return String(s ?? "")
    .replace(/<span[^>]*>([\s\S]*?)<\/span>/gi, "$1")
    .replace(/<[^>]+>/g, "")
    .replace(/[#>*`[\]!|]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeReg(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function highlightText(title) {
  const kw = keywords.value.trim();
  const safeTitle = escapeHtml(title);
  if (!kw) return safeTitle;
  return safeTitle.replace(new RegExp(escapeReg(escapeHtml(kw)), "gi"), (m) => `<mark>${m}</mark>`);
}

function buildSnippet(item) {
  const kw = keywords.value.trim();
  const raw = String(item.articleContent || "");
  // 后端高亮格式：<span style='color:#f47466'>关键词</span>
  const hlRe = /<span[^>]*>([\s\S]*?)<\/span>/i;
  const m = raw.match(hlRe);
  let plain = stripHtml(raw);
  let pos = m ? plain.toLowerCase().indexOf(stripHtml(m[1]).toLowerCase()) : -1;
  if (pos < 0 && kw) pos = plain.toLowerCase().indexOf(kw.toLowerCase());
  if (pos >= 0) {
    const start = Math.max(0, pos - 48);
    const end = Math.min(plain.length, pos + kw.length + 84);
    const slice = plain.slice(start, end);
    let out = (start > 0 ? "…" : "") + escapeHtml(slice) + (end < plain.length ? "…" : "");
    if (kw) out = out.replace(new RegExp(escapeReg(escapeHtml(kw)), "gi"), (t) => `<mark>${t}</mark>`);
    return out;
  }
  return escapeHtml(plain.slice(0, 140)) + (plain.length > 140 ? "…" : "");
}

function runSearch(val) {
  const kw = (val || "").trim();
  flag.value = false;
  if (!kw) {
    if (abortController) abortController.abort();
    articleList.value = [];
    loading.value = false;
    return;
  }
  loading.value = true;
  lastQuery.value = kw;
  const seq = ++reqSeq;
  if (abortController) abortController.abort();
  abortController = new AbortController();
  axios.get("/api/articles/search", {
    params: { current: 1, keywords: kw },
    signal: abortController.signal,
  }).then(({ data }) => {
    if (seq !== reqSeq) return;
    articleList.value = Array.isArray(data.data) ? data.data : [];
    flag.value = true;
    loading.value = false;
  }).catch(() => {
    if (seq !== reqSeq) return;
    loading.value = false;
  });
}

watch(keywords, (val) => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(() => runSearch(val), 280);
});

watch(searchFlag, (open) => {
  if (open) {
    nextTick(() => {
      setTimeout(() => {
        const el = inputRef.value;
        const realInput = el && el.$el ? el.$el.querySelector("input") : el;
        if (realInput) realInput.focus();
      }, 80);
    });
  } else {
    clearTimeout(debounceTimer);
    if (abortController) abortController.abort();
  }
});

function goTo(id) {
  searchFlag.value = false;
  router.push({ path: "/articles/" + id });
}

function goFirst() {
  if (articleList.value.length) goTo(articleList.value[0].id);
  else goAllResults();
}

function goAllResults() {
  const kw = keywords.value.trim();
  searchFlag.value = false;
  router.push({ path: "/articles", query: kw ? { keyword: kw } : {} });
}

onUnmounted(() => {
  clearTimeout(debounceTimer);
  if (abortController) abortController.abort();
});
</script>

<style scoped>
.search-card {
  padding: 26px 26px 20px;
  border-radius: 16px !important;
  background: var(--surface) !important;
  color: var(--ink);
}
.search-head { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 20px; }
.search-title { margin: 8px 0 0; font-size: 22px; font-weight: 800; }
.search-close {
  width: 38px; height: 38px; border-radius: 10px;
  border: 1px solid var(--line); background: transparent; color: var(--ink-soft);
  display: grid; place-items: center; cursor: pointer;
}
.search-close:hover { background: var(--surface-soft); color: var(--ink); }
.search-input-box {
  display: flex; align-items: center; gap: 10px;
  border: 1px solid var(--line-strong); border-radius: 12px;
  background: var(--surface-soft); padding: 0 14px; height: 50px;
  transition: border-color .2s ease;
}
.search-input-box:focus-within { border-color: var(--accent); }
.s-icon { color: var(--muted); flex: none; }
.search-input {
  flex: 1; min-width: 0; border: 0; outline: 0; background: transparent;
  color: var(--ink); font-size: 15px; height: 100%;
}
.search-input::-webkit-search-cancel-button { display: none; }
.search-clear { border: 0; background: none; color: var(--muted); font-size: 12.5px; cursor: pointer; padding: 6px; }
.search-clear:hover { color: var(--accent); }

.search-results { margin-top: 18px; min-height: 120px; max-height: 54vh; overflow-y: auto; }
.search-tip { padding: 28px 8px; text-align: center; color: var(--muted); font-size: 14px; }
.result-list { list-style: none; padding: 0; margin: 0; }
.result-item + .result-item { border-top: 1px solid var(--line); }
.result-item a { display: block; padding: 14px 6px; transition: background .2s ease; border-radius: 8px; }
.result-item a:hover { background: var(--surface-soft); }
.result-title { font-size: 15px; font-weight: 650; color: var(--ink); line-height: 1.5; display: block; }
.result-snippet { margin: 6px 0 0 !important; font-size: 13px; color: var(--muted); line-height: 1.7; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

.search-foot {
  margin-top: 16px; padding-top: 14px; border-top: 1px solid var(--line);
  display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;
  font-size: 12.5px; color: var(--muted);
}
.view-all-link { color: var(--accent) !important; font-weight: 600; font-size: 13px; }
</style>
