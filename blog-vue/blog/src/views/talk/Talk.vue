<template>
  <div>
    <section class="page-hero">
      <div class="wrap page-hero-inner">
        <p class="kicker">MOMENTS</p>
        <h1 class="page-title">说说</h1>
        <p class="page-desc">共 {{ count }} 条日常碎片与技术随想，记录当下正在折腾的事。</p>
      </div>
    </section>

    <div class="wrap page-body">
      <div class="talk-layout">
        <div class="talk-main">
          <template v-for="(item, idx) in talkList" :key="item.id">
          <article class="talk-card surface-card">
            <div class="talk-head">
              <img class="talk-avatar" :src="item.avatar" alt="" />
              <div class="talk-head-meta">
                <div class="talk-nick">
                  <span>{{ item.nickname }}</span>
                  <svg class="verified-icon" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
                    <path fill="currentColor" d="M12 2l2.4 2.1 3.1-.4.9 3 2.8 1.5-1.2 2.9 1.2 2.9-2.8 1.5-.9 3-3.1-.4L12 22l-2.4-2.1-3.1.4-.9-3-2.8-1.5L4 12 2.8 9.1l2.8-1.5.9-3 3.1.4L12 2zm-1 13.6l4.6-4.6-1.4-1.4-3.2 3.2-1.6-1.6-1.4 1.4 3 3z" />
                  </svg>
                </div>
                <div class="talk-time">
                  {{ formatTime(item.createTime) }}
                  <span v-if="item.isTop === 1" class="pin">置顶</span>
                </div>
              </div>
            </div>

            <router-link :to="'/talks/' + item.id" class="talk-body-link">
              <div class="talk-content" v-html="item.content"></div>
            </router-link>

            <div v-if="item.imgList && item.imgList.length" class="talk-images" :class="{ single: item.imgList.length === 1 }">
              <button
                v-for="(img, index) in item.imgList"
                :key="index"
                type="button"
                class="talk-img-btn"
                @click="previewImg(item.imgList, index)"
              >
                <img :src="img" loading="lazy" alt="" />
              </button>
            </div>

            <div class="talk-footer">
              <button type="button" class="op-btn" :class="{ active: isLiked(item.id) }" @click="like(item)">
                <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
                  <path fill="currentColor" d="M9 21h6a2 2 0 0 0 2-2v-7.6l2.4-3.6A2 2 0 0 0 17.7 5H14V2.5A1.5 1.5 0 0 0 12.5 1 1.5 1.5 0 0 0 11 2.5V5L7.5 9.6A2 2 0 0 0 7 10.8V19a2 2 0 0 0 2 2zm-6-2h3V10H3v9z" />
                </svg>
                <span>{{ item.likeCount || 0 }}</span>
              </button>
              <router-link :to="'/talks/' + item.id" class="op-btn">
                <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
                  <path fill="currentColor" d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2z" />
                </svg>
                <span>{{ item.commentCount || 0 }}</span>
              </router-link>
              <router-link :to="'/talks/' + item.id" class="detail-link">详情 <i class="i-arrow" aria-hidden="true">→</i></router-link>
            </div>
          </article>
          <PromoFeedItem v-if="(idx + 1) % 6 === 0" layout="banner" :start-index="Math.floor((idx + 1) / 6)" />
          </template>

          <div v-if="!loading && talkList.length === 0" class="empty-state">暂无说说</div>
          <div class="load-more-bar" v-if="talkList.length < count || loading">
            <button type="button" class="btn btn-ghost" :disabled="loading" @click="listTalks">
              {{ loading ? '加载中…' : '加载更多说说' }}
            </button>
          </div>
        </div>

        <aside class="talk-aside">
          <div class="surface-card aside-card">
            <p class="kicker">ABOUT</p>
            <h2 class="aside-title">关于说说</h2>
            <p class="aside-desc">这里收录未写成长文的片段：新工具、新想法与日常记录。评论与点赞需要登录后参与。</p>
            <div class="aside-stat">
              <span>累计说说</span>
              <strong>{{ count }}</strong>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import axios from "axios";
import dayjs from "dayjs";
import { useBlogStore } from "@/store";
import { useImagePreview } from "@/composables/useImagePreview";
import PromoFeedItem from "@/components/PromoFeedItem.vue";

const store = useBlogStore();
const preview = useImagePreview();

const current = ref(1);
const size = ref(10);
const talkList = ref([]);
const count = ref(0);
const loading = ref(false);

function formatTime(time) {
  return time ? dayjs(time).format("YYYY-MM-DD HH:mm") : "";
}

function isLiked(talkId) {
  return store.talkLikeSet.indexOf(talkId) !== -1;
}

function listTalks() {
  if (loading.value) return;
  loading.value = true;
  axios
    .get("/api/talks", { params: { current: current.value, size: size.value } })
    .then(({ data }) => {
      const list = data.data?.recordList || [];
      if (current.value === 1) talkList.value = list;
      else talkList.value.push(...list);
      current.value++;
      count.value = data.data?.count || 0;
    })
    .finally(() => {
      loading.value = false;
    });
}

function previewImg(images, index) {
  preview.open(images, index);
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
  listTalks();
});
</script>

<style scoped>
.talk-layout { display: grid; grid-template-columns: minmax(0, 1fr) 280px; gap: 28px; align-items: start; }
.talk-main { display: flex; flex-direction: column; gap: 18px; min-width: 0; }
.talk-card { padding: 24px 26px 18px; }
.talk-head { display: flex; align-items: center; gap: 12px; }
.talk-avatar { width: 42px; height: 42px; border-radius: 50%; object-fit: cover; border: 1px solid var(--line); flex-shrink: 0; }
.talk-nick { display: flex; align-items: center; gap: 5px; font-weight: 700; font-size: 15px; color: var(--ink); }
.verified-icon { color: var(--accent); flex-shrink: 0; }
.talk-time { font-size: 12.5px; color: var(--muted); margin-top: 2px; display: flex; align-items: center; gap: 8px; font-family: var(--font-mono); }
.talk-body-link { display: block; color: inherit; text-decoration: none; }
.talk-content { margin-top: 16px; font-size: 15px; line-height: 1.8; color: var(--ink-soft); word-wrap: break-word; }
.talk-content :deep(p) { margin: 0 0 8px; }
.talk-content :deep(p:last-child) { margin-bottom: 0; }
.talk-images { margin-top: 14px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.talk-images.single { grid-template-columns: minmax(0, 320px); }
.talk-img-btn { padding: 0; border: 1px solid var(--line); border-radius: 8px; overflow: hidden; background: var(--surface-soft); aspect-ratio: 1; cursor: zoom-in; display: block; }
.talk-images.single .talk-img-btn { aspect-ratio: 16 / 10; }
.talk-img-btn img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform .35s var(--ease); }
.talk-img-btn:hover img { transform: scale(1.04); }
.talk-footer { margin-top: 18px; padding-top: 14px; border-top: 1px solid var(--line); display: flex; align-items: center; gap: 20px; }
.op-btn { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; color: var(--muted); text-decoration: none; padding: 2px 0; background: none; border: 0; cursor: pointer; transition: color .2s; }
.op-btn:hover, .op-btn.active { color: var(--accent); }
.detail-link { margin-left: auto; font-size: 13px; color: var(--ink-soft); text-decoration: none; }
.detail-link:hover { color: var(--accent); }
.talk-aside { position: sticky; top: 92px; }
.aside-card { padding: 22px; }
.aside-title { font-size: 18px; font-weight: 700; margin-top: 6px; }
.aside-desc { font-size: 13.5px; line-height: 1.75; color: var(--muted); margin: 10px 0 18px; }
.aside-stat { display: flex; justify-content: space-between; align-items: baseline; padding-top: 14px; border-top: 1px solid var(--line); font-size: 13px; color: var(--muted); }
.aside-stat strong { font-family: var(--font-mono); font-size: 22px; color: var(--ink); }

@media (max-width: 960px) { .talk-layout { grid-template-columns: 1fr; } .talk-aside { position: static; } }
@media (max-width: 600px) { .talk-card { padding: 20px 18px 14px; } .talk-images { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>
