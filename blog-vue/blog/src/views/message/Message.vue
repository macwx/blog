<template>
  <div>
    <section class="page-hero">
      <div class="wrap page-hero-inner">
        <p class="kicker">MESSAGE BOARD</p>
        <h1 class="page-title">留言板</h1>
        <p class="page-desc">留下一句话，让它在屏幕上飘过去。当前身份：{{ currentNickname }}。</p>
      </div>
    </section>

    <div class="wrap page-body">
      <div class="composer surface-card">
        <div class="composer-left">
          <img class="composer-avatar" :src="currentAvatar" alt="" />
          <input
            v-model="messageContent"
            class="text-input composer-input"
            type="text"
            maxlength="80"
            placeholder="说点什么吧…（回车发送）"
            aria-label="留言内容"
            @keyup.enter="addToList"
          />
        </div>
        <button type="button" class="btn btn-primary" :disabled="sending" @click="addToList">
          {{ sending ? '发送中…' : '发送弹幕' }}
        </button>
      </div>

      <div class="barrage-stage" aria-label="留言弹幕区">
        <div v-if="!barrageList.length" class="barrage-empty">还没有留言，来发第一条吧</div>
        <div
          v-for="(item, index) in stageItems"
          :key="index"
          class="barrage-items"
          :style="barrageStyle(index, item)"
        >
          <img :src="item.avatar" class="barrage-avatar" alt="" />
          <span class="barrage-nick">{{ item.nickname }}：</span>
          <span class="barrage-text">{{ item.messageContent }}</span>
        </div>
      </div>

      <section class="msg-list-section">
        <div class="section-head">
          <h2 class="section-title">全部留言</h2>
          <span class="section-count">{{ barrageList.length }} 条</span>
        </div>
        <div v-if="barrageList.length" class="msg-list surface-card">
          <div v-for="(item, index) in reversedMessages" :key="index" class="msg-row">
            <img class="msg-avatar" :src="item.avatar" alt="" />
            <div class="msg-body">
              <div class="msg-nick">{{ item.nickname }}</div>
              <div class="msg-text">{{ item.messageContent }}</div>
            </div>
            <span class="msg-index">#{{ barrageList.length - index }}</span>
          </div>
        </div>
        <div v-else class="empty-state">暂无留言</div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import axios from "axios";
import { useBlogStore } from "@/store";
import { useToast } from "@/components/toast/useToast";

const store = useBlogStore();
const toast = useToast();

const messageContent = ref("");
const barrageList = ref([]);
const sending = ref(false);

const websiteConfig = computed(() => store.blogInfo?.websiteConfig || {});
const currentAvatar = computed(() => store.avatar || websiteConfig.value.touristAvatar || "");
const currentNickname = computed(() => store.nickname || "游客");
const reversedMessages = computed(() => [...barrageList.value].reverse());

function addToList() {
  const text = messageContent.value.trim();
  if (!text) {
    toast({ type: "error", message: "留言不能为空" });
    return;
  }
  if (sending.value) return;
  const message = {
    avatar: currentAvatar.value,
    nickname: currentNickname.value,
    messageContent: text,
    time: Math.floor(Math.random() * (10 - 7)) + 7
  };
  sending.value = true;
  axios
    .post("/api/messages", message)
    .then(({ data }) => {
      if (data.flag) {
        barrageList.value.push(message);
        messageContent.value = "";
        toast({ type: "success", message: "留言成功" });
      } else {
        toast({ type: "error", message: data.message || "留言失败" });
      }
    })
    .catch(() => {
      toast({ type: "error", message: "网络异常，请稍后重试" });
    })
    .finally(() => {
      sending.value = false;
    });
}

function listMessage() {
  axios.get("/api/messages").then(({ data }) => {
    if (data.flag) barrageList.value = data.data || [];
  });
}

const stageItems = computed(() => barrageList.value.slice(-30));

function pseudoRandom(seed) {
  const x = Math.sin(seed * 999) * 10000;
  return x - Math.floor(x);
}

// 匀速线性飞行（14s 一周期，无屏外停留段）。每泳道 3 条，同泳道相邻条目的负延迟
// 相差 14/3 秒（约 1/3 屏宽），速度相同永不追及重叠；负延迟让首屏立即均匀分布满屏。
function barrageStyle(index, item) {
  const lane = index % 10;
  const slot = Math.floor(index / 10);
  const top = 3 + lane * 9.4 + pseudoRandom(index + 1) * 2;
  const flySec = 14;
  const delaySec = -(slot * (flySec / 3) + lane * 0.45);
  return {
    top: top + "%",
    animationDuration: flySec + "s",
    animationDelay: delaySec + "s"
  };
}

onMounted(() => {
  listMessage();
});
</script>

<style scoped>
.composer { padding: 16px 20px; display: flex; align-items: center; gap: 16px; }
.composer-left { flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; }
.composer-avatar { width: 36px; height: 36px; border-radius: 50%; object-fit: cover; border: 1px solid var(--line); flex-shrink: 0; }
.composer-input { width: 100%; }

.barrage-stage { position: relative; margin-top: 22px; height: 420px; border-radius: var(--radius); background: var(--band-bg); border: 1px solid var(--line); overflow: hidden; }
.barrage-stage::before { content: ""; position: absolute; inset: 0; background-image: linear-gradient(to right, rgba(255,255,255,.04) 1px, transparent 1px); background-size: 90px 100%; pointer-events: none; }
.barrage-empty { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: var(--band-muted); font-size: 14px; z-index: 2; }
.barrage-items { position: absolute; left: 100%; max-width: 26em; white-space: nowrap; background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255,255,255,0.14); border-radius: 100px; color: #F5F4EF; padding: 5px 12px 5px 5px; align-items: center; display: flex; font-size: 13px; animation-name: barrage-move; animation-timing-function: linear; animation-iteration-count: infinite; will-change: transform; z-index: 1; }
.barrage-avatar { width: 28px; height: 28px; border-radius: 50%; object-fit: cover; margin-right: 6px; flex-shrink: 0; }
.barrage-nick { color: #FF8A5B; }
.barrage-text { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.msg-list-section { margin-top: 36px; }
.section-head { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 16px; }
.section-title { font-size: 22px; font-weight: 700; color: var(--ink); }
.section-count { font-family: var(--font-mono); font-size: 13px; color: var(--muted); }
.msg-list { padding: 6px 24px; }
.msg-row { display: flex; align-items: flex-start; gap: 14px; padding: 16px 0; border-bottom: 1px solid var(--line); }
.msg-row:last-child { border-bottom: 0; }
.msg-avatar { width: 38px; height: 38px; border-radius: 50%; object-fit: cover; border: 1px solid var(--line); flex-shrink: 0; }
.msg-body { flex: 1; min-width: 0; }
.msg-nick { font-size: 13.5px; font-weight: 600; color: var(--ink); }
.msg-text { margin-top: 4px; font-size: 14.5px; color: var(--ink-soft); line-height: 1.65; word-break: break-word; }
.msg-index { font-family: var(--font-mono); font-size: 12px; color: var(--muted); }

@keyframes barrage-move {
  0% { transform: translateX(0); }
  100% { transform: translateX(calc(-100vw - 100%)); }
}

@media (prefers-reduced-motion: reduce) {
  .barrage-items { animation: none; position: static; margin: 6px 12px; display: inline-flex; }
  .barrage-stage { height: auto; min-height: 200px; padding: 20px 0; }
}

@media (max-width: 640px) {
  .composer { flex-direction: column; align-items: stretch; }
  .barrage-stage { height: 340px; }
}
</style>
