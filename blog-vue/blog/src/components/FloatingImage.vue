<template>
  <aside
    v-if="!dismissed"
    class="promo-float"
    aria-label="推荐内容"
    @mouseenter="paused = true"
    @mouseleave="paused = false"
  >
    <div class="promo-card">
      <button class="promo-close" type="button" aria-label="关闭" @click="close">
        ×
      </button>
      <div class="promo-inner">
        <a
          class="promo-media"
          :href="current.url"
          target="_blank"
          rel="noopener noreferrer nofollow sponsored"
        >
          <img :src="current.image" :alt="current.title" loading="lazy" />
        </a>
        <div class="promo-body">
          <a
            class="promo-title"
            :href="current.url"
            target="_blank"
            rel="noopener noreferrer nofollow sponsored"
            :title="current.title"
          >
            {{ current.title }}
          </a>
          <p class="promo-desc">{{ current.desc }}</p>
          <div class="promo-foot">
            <a
              class="promo-btn"
              :href="current.url"
              target="_blank"
              rel="noopener noreferrer nofollow sponsored"
            >
              {{ current.cta }}
            </a>
            <div class="promo-dots" role="tablist" aria-label="切换内容">
              <span
                v-for="(item, i) in promos"
                :key="item.key"
                class="promo-dot"
                :class="{ active: i === index }"
                role="tab"
                :aria-selected="i === index"
                :aria-label="`第 ${i + 1} 条`"
                @click="go(i)"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { promos } from "@/assets/promo/promos";

const DISMISS_KEY = "promoAdDismissed:v1";
const dismissed = ref(sessionStorage.getItem(DISMISS_KEY) === "1");
const index = ref(0);
const paused = ref(false);
const current = computed(() => promos[index.value]);

let timer = null;

function go(i) {
  index.value = i;
  restart();
}

function next() {
  index.value = (index.value + 1) % promos.length;
}

function restart() {
  if (timer) clearInterval(timer);
  timer = setInterval(() => {
    if (!paused.value && !dismissed.value) next();
  }, 5000);
}

function close() {
  dismissed.value = true;
  sessionStorage.setItem(DISMISS_KEY, "1");
}

onMounted(() => {
  if (!dismissed.value) restart();
});

onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
});
</script>

<style scoped>
.promo-float {
  position: fixed;
  left: 16px;
  bottom: 24px;
  z-index: 1500;
  width: 272px;
}

.promo-card {
  position: relative;
  background: #ffffff;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 10px 30px rgba(15, 35, 70, 0.22),
    0 2px 8px rgba(15, 35, 70, 0.12);
}

.promo-close {
  position: absolute;
  top: 6px;
  right: 8px;
  z-index: 2;
  width: 24px;
  height: 24px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.82);
  color: #4a5a72;
  font-size: 18px;
  line-height: 22px;
  cursor: pointer;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.18);
}

.promo-close:hover {
  background: #fff;
  color: #111;
}

.promo-media {
  display: block;
  line-height: 0;
}

.promo-media img {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
}

.promo-body {
  padding: 10px 12px 12px;
  text-align: left;
}

.promo-title {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: #1c2b45;
  text-decoration: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.promo-title:hover {
  color: #006eff;
}

.promo-desc {
  margin: 5px 0 10px;
  font-size: 12px;
  line-height: 1.5;
  color: #5c6f8c;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: 36px;
}

.promo-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.promo-btn {
  display: inline-block;
  padding: 4px 14px;
  border-radius: 15px;
  background: linear-gradient(90deg, #006eff, #3b8dff);
  color: #fff;
  font-size: 12px;
  text-decoration: none;
  line-height: 20px;
}

.promo-btn:hover {
  opacity: 0.9;
}

.promo-dots {
  display: flex;
  align-items: center;
  gap: 4px;
}

.promo-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #c5d0e2;
  cursor: pointer;
  transition: all 0.2s;
}

.promo-dot.active {
  width: 14px;
  border-radius: 3px;
  background: #006eff;
}

@media (max-width: 1180px) {
  .promo-float {
    display: none;
  }
}
</style>
