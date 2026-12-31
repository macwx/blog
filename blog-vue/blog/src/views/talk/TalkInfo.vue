<template>
  <div>
    <section class="page-hero">
      <div class="wrap page-hero-inner">
        <nav class="page-breadcrumb" aria-label="面包屑导航">
          <router-link to="/">首页</router-link>
          <span>/</span>
          <router-link to="/talks">说说</router-link>
          <span>/</span>
          <span>详情</span>
        </nav>
        <p class="kicker">MOMENT DETAIL</p>
        <h1 class="page-title">说说详情</h1>
      </div>
    </section>

    <div class="wrap page-body page-narrow">
      <article class="talk-card surface-card">
        <template v-if="talkInfo.id">
          <div class="talk-head">
            <img class="talk-avatar" :src="talkInfo.avatar" alt="" />
            <div>
              <div class="talk-nick">{{ talkInfo.nickname }}</div>
              <div class="talk-time">
                {{ formatTime(talkInfo.createTime) }}
                <span v-if="talkInfo.isTop === 1" class="pin">置顶</span>
              </div>
            </div>
          </div>

          <div class="talk-content" v-html="talkInfo.content"></div>

          <div v-if="talkInfo.imgList && talkInfo.imgList.length" class="talk-images">
            <button
              v-for="(img, index) in talkInfo.imgList"
              :key="index"
              type="button"
              class="talk-img-btn"
              @click="previewImg(index)"
            >
              <img :src="img" alt="" />
            </button>
          </div>

          <div class="talk-footer">
            <button type="button" class="op-btn" :class="{ active: isLiked(talkInfo.id) }" @click="like(talkInfo)">
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <path fill="currentColor" d="M9 21h6a2 2 0 0 0 2-2v-7.6l2.4-3.6A2 2 0 0 0 17.7 5H14V2.5A1.5 1.5 0 0 0 12.5 1 1.5 1.5 0 0 0 11 2.5V5L7.5 9.6A2 2 0 0 0 7 10.8V19a2 2 0 0 0 2 2zm-6-2h3V10H3v9z" />
              </svg>
              <span>{{ talkInfo.likeCount || 0 }}</span>
            </button>
            <span class="op-btn">
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <path fill="currentColor" d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2z" />
              </svg>
              <span>{{ commentCount || 0 }} 条评论</span>
            </span>
          </div>
        </template>
        <div v-else class="empty-state">{{ loaded ? '该说说不存在或已被删除' : '正在加载说说…' }}</div>
      </article>

      <div v-if="talkInfo.id" class="surface-card comment-card">
        <Comment :type="commentType" @getCommentCount="getCommentCount" />
      </div>

      <div class="back-bar">
        <router-link to="/talks" class="btn btn-ghost btn-sm">← 返回说说列表</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import axios from "axios";
import dayjs from "dayjs";
import { useBlogStore } from "@/store";
import { useImagePreview } from "@/composables/useImagePreview";
import Comment from "../../components/TalkComment.vue";

const store = useBlogStore();
const route = useRoute();
const preview = useImagePreview();

const commentType = ref(3);
const commentCount = ref(0);
const talkInfo = ref({});
const loaded = ref(false);

function formatTime(time) {
  return time ? dayjs(time).format("YYYY-MM-DD HH:mm") : "";
}

function isLiked(talkId) {
  return store.talkLikeSet.indexOf(talkId) !== -1;
}

function getTalkById() {
  axios
    .get("/api/talks/" + route.params.talkId)
    .then(({ data }) => {
      talkInfo.value = data.data || {};
    })
    .catch(() => {
      talkInfo.value = {};
    })
    .finally(() => {
      loaded.value = true;
    });
}

function getCommentCount(count) {
  commentCount.value = count;
}

function previewImg(index) {
  if (talkInfo.value.imgList) preview.open(talkInfo.value.imgList, index);
}

function like(talk) {
  if (!store.userId) {
    store.loginFlag = true;
    return;
  }
  axios.post("/api/talks/" + talk.id + "/like").then(({ data }) => {
    if (data.flag) {
      if (isLiked(talk.id)) talk.likeCount = (talk.likeCount || 1) - 1;
      else talk.likeCount = (talk.likeCount || 0) + 1;
      store.talkLike(talk.id);
    }
  });
}

onMounted(() => {
  getTalkById();
});
</script>

<style scoped>
.talk-card { padding: 28px 30px 20px; }
.talk-head { display: flex; align-items: center; gap: 12px; }
.talk-avatar { width: 46px; height: 46px; border-radius: 50%; object-fit: cover; border: 1px solid var(--line); }
.talk-nick { font-weight: 700; font-size: 16px; color: var(--ink); }
.talk-time { font-size: 12.5px; color: var(--muted); margin-top: 3px; display: flex; align-items: center; gap: 8px; font-family: var(--font-mono); }
.talk-content { margin-top: 20px; font-size: 15.5px; line-height: 1.85; color: var(--ink-soft); word-break: break-word; }
.talk-content :deep(p) { margin: 0 0 10px; }
.talk-images { margin-top: 16px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
.talk-img-btn { padding: 0; border: 1px solid var(--line); border-radius: 8px; overflow: hidden; background: var(--surface-soft); aspect-ratio: 1; cursor: zoom-in; }
.talk-img-btn img { width: 100%; height: 100%; object-fit: cover; display: block; }
.talk-footer { margin-top: 22px; padding-top: 16px; border-top: 1px solid var(--line); display: flex; align-items: center; gap: 24px; }
.op-btn { display: inline-flex; align-items: center; gap: 6px; font-size: 13.5px; color: var(--muted); background: none; border: 0; padding: 0; cursor: pointer; }
.op-btn.active, .op-btn:hover { color: var(--accent); }
.comment-card { margin-top: 20px; padding: 24px 28px 20px; }
.back-bar { margin-top: 24px; display: flex; justify-content: center; }

@media (max-width: 600px) {
  .talk-card { padding: 22px 18px 16px; }
  .talk-images { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .comment-card { padding: 18px 14px; }
}
</style>
