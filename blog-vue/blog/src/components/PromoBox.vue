<template>
  <div
    class="promo-box"
    :class="[`promo-box--${layout}`, { 'promo-box--compact': compact }]"
    @mouseenter="paused = true"
    @mouseleave="paused = false"
  >
    <!-- 纯官方素材位（strip / square）：图片不压标，上方独立细眉标行 -->
    <div v-if="layout === 'strip' || layout === 'square'" class="promo-topline">
      <span class="promo-tag">广告</span>
      <div v-if="list.length > 1 && !single" class="promo-dots" role="tablist" aria-label="切换推广">
        <span
          v-for="(item, i) in list"
          :key="item.key"
          class="promo-dot"
          :class="{ active: i === activeIndex }"
          role="tab"
          :aria-selected="i === activeIndex"
          :aria-label="`第 ${i + 1} 条推广`"
          @click="go(i)"
        />
      </div>
    </div>

    <!-- 超窄官方横幅 -->
    <template v-if="layout === 'strip'">
      <a
        class="promo-strip-link"
        :href="current.url"
        target="_blank"
        rel="noopener noreferrer nofollow sponsored"
        :title="current.title"
      >
        <img class="promo-strip-img" :src="current.stripImage || current.image" :alt="current.title" loading="lazy" />
        <span class="promo-strip-mobile">
          <img class="promo-strip-thumb" :src="current.image" alt="" loading="lazy" />
          <span class="promo-strip-mtext">
            <strong>{{ current.title }}</strong>
            <small>{{ current.desc }}</small>
          </span>
          <span class="promo-strip-mbtn">{{ current.cta }}</span>
        </span>
      </a>
    </template>

    <!-- 官方 345x200 小横幅卡 -->
    <a
      v-else-if="layout === 'square'"
      class="promo-square-link"
      :href="current.url"
      target="_blank"
      rel="noopener noreferrer nofollow sponsored"
      :title="current.title"
    >
      <img :src="current.squareImage || current.image" :alt="current.title" loading="lazy" />
    </a>

    <!-- 常规卡片（card 竖卡 / banner 横卡）：新站细线简约风 -->
    <template v-else>
      <a
        class="promo-media"
        :href="current.url"
        target="_blank"
        rel="noopener noreferrer nofollow sponsored"
        tabindex="-1"
      >
        <img :src="tall ? current.tallImage || current.image : current.image" :alt="current.title" loading="lazy" />
      </a>
      <div class="promo-body">
        <div class="promo-body-head">
          <span class="promo-tag">广告</span>
          <div v-if="list.length > 1 && !single" class="promo-dots" role="tablist" aria-label="切换推广">
            <span
              v-for="(item, i) in list"
              :key="item.key"
              class="promo-dot"
              :class="{ active: i === activeIndex }"
              role="tab"
              :aria-selected="i === activeIndex"
              :aria-label="`第 ${i + 1} 条推广`"
              @click="go(i)"
            />
          </div>
        </div>
        <a
          class="promo-title"
          :href="current.url"
          target="_blank"
          rel="noopener noreferrer nofollow sponsored"
          :title="current.title"
        >{{ current.title }}</a>
        <p v-if="!compact" class="promo-desc">{{ current.desc }}</p>
        <div class="promo-foot">
          <a
            class="promo-btn"
            :href="current.url"
            target="_blank"
            rel="noopener noreferrer nofollow sponsored"
          >{{ current.cta }} →</a>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from "vue";
import { promos, stripPromos, squarePromos } from "@/assets/promo/promos";

const props = defineProps({
  // banner: 横向卡片；card: 网格竖卡；strip: 官方超窄横幅；square: 侧栏官方小横幅
  layout: { type: String, default: "card" },
  interval: { type: Number, default: 6500 },
  startIndex: { type: Number, default: 0 },
  single: { type: Boolean, default: false },
  productIndex: { type: Number, default: 0 },
  tall: { type: Boolean, default: false },
  // compact: 隐藏简介的极简模式（左下缩小悬浮位用）
  compact: { type: Boolean, default: false },
});

const list = computed(() => {
  if (props.layout === "strip") return stripPromos;
  if (props.layout === "square") return squarePromos;
  return promos;
});

const index = ref(props.startIndex);
const paused = ref(false);

const activeIndex = computed(() => {
  const n = list.value.length || 1;
  return ((index.value % n) + n) % n;
});

const current = computed(() => {
  const arr = list.value;
  if (!arr.length) return promos[0];
  if (props.single) {
    return arr[((props.productIndex % arr.length) + arr.length) % arr.length];
  }
  return arr[activeIndex.value];
});

let timer = null;

function go(i) {
  index.value = i;
  restart();
}

function restart() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
  if (props.single) return;
  timer = setInterval(() => {
    if (!paused.value) index.value += 1;
  }, props.interval);
}

onMounted(restart);
onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
});
</script>

<style scoped>
.promo-box {
  position: relative;
  min-width: 0;
  text-align: left;
  font-family: inherit;
}

/* 细眉标行：小「广告」字 + 右侧细圆点 */
.promo-topline {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 22px;
  margin-bottom: 6px;
}
.promo-tag {
  font-family: var(--font-mono, monospace);
  font-size: 10px;
  letter-spacing: 0.08em;
  color: var(--muted);
  line-height: 1;
}
.promo-dots {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.promo-dot {
  display: inline-block;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--line-strong);
  cursor: pointer;
  transition: width 0.2s ease, background 0.2s ease;
}
.promo-dot.active {
  width: 14px;
  border-radius: 3px;
  background: var(--accent);
}

/* strip：官方超窄横幅 */
.promo-strip-link {
  display: block;
  border: 1px solid var(--line);
  border-radius: 10px;
  overflow: hidden;
  background: #ffffff;
  transition: border-color 0.2s ease;
}
.promo-strip-link:hover {
  border-color: var(--accent);
}
.promo-strip-img {
  display: block;
  width: 100%;
  height: auto;
  margin: 0;
}
.promo-strip-mobile {
  display: none;
}

/* square：侧栏官方小横幅 */
.promo-square-link {
  display: block;
  border: 1px solid var(--line);
  border-radius: 10px;
  overflow: hidden;
  background: #ffffff;
  transition: border-color 0.2s ease;
}
.promo-square-link:hover {
  border-color: var(--accent);
}
.promo-square-link img {
  display: block;
  width: 100%;
  height: auto;
  margin: 0;
}

/* card / banner：纸白/深灰细线卡 */
.promo-box--card,
.promo-box--banner {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 12px;
  overflow: hidden;
  transition: border-color 0.2s ease, transform 0.2s ease;
}
.promo-box--card:hover,
.promo-box--banner:hover {
  border-color: var(--accent);
}
.promo-media {
  display: block;
  overflow: hidden;
  line-height: 0;
  background: var(--surface-soft);
}
.promo-media img {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  margin: 0;
  transition: transform 0.35s ease;
}
.promo-box--card:hover .promo-media img {
  transform: scale(1.02);
}
.promo-body {
  padding: 14px 16px 16px;
}
.promo-body-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}
.promo-title {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: 14.5px;
  font-weight: 650;
  color: var(--ink);
  line-height: 1.45;
  text-decoration: none;
}
.promo-title:hover {
  color: var(--accent);
}
.promo-desc {
  margin: 6px 0 12px;
  font-size: 12.5px;
  color: var(--muted);
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.promo-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 2px;
}
.promo-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 30px;
  padding: 0 13px;
  border-radius: 6px;
  background: var(--accent);
  color: var(--on-accent) !important;
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  text-decoration: none !important;
  white-space: nowrap;
  transition: opacity 0.2s ease;
}
.promo-btn:hover {
  opacity: 0.88;
}

/* banner 横卡 */
.promo-box--banner {
  display: flex;
  align-items: stretch;
}
.promo-box--banner .promo-media {
  flex: 0 0 34%;
  max-width: 270px;
}
.promo-box--banner .promo-media img {
  height: 100%;
  aspect-ratio: auto;
  min-height: 132px;
}
.promo-box--banner .promo-body {
  flex: 1;
  min-width: 0;
  padding: 14px 20px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.promo-box--banner .promo-title {
  font-size: 15.5px;
}
.promo-box--banner .promo-desc {
  -webkit-line-clamp: 1;
  margin: 5px 0 10px;
  font-size: 13px;
}

/* compact 极简（左下悬浮缩小版）：隐藏 desc，收紧留白 */
.promo-box--compact .promo-body {
  padding: 9px 11px 11px;
}
.promo-box--compact .promo-body-head {
  margin-bottom: 4px;
}
.promo-box--compact .promo-title {
  font-size: 12.5px;
}
.promo-box--compact .promo-btn {
  height: 25px;
  padding: 0 10px;
  font-size: 11px;
  border-radius: 5px;
}

@media (max-width: 640px) {
  .promo-strip-img {
    display: none;
  }
  .promo-strip-mobile {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 12px;
    background: var(--surface);
  }
  .promo-strip-thumb {
    flex: none;
    width: 76px;
    height: 46px;
    object-fit: cover;
    border-radius: 6px;
    margin: 0;
  }
  .promo-strip-mtext {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .promo-strip-mtext strong {
    font-size: 12.5px;
    color: var(--ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .promo-strip-mtext small {
    font-size: 11px;
    color: var(--muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .promo-strip-mbtn {
    flex: none;
    font-size: 11px;
    font-weight: 600;
    color: var(--accent);
  }
  .promo-box--banner {
    flex-direction: column;
  }
  .promo-box--banner .promo-media {
    flex: none;
    max-width: none;
  }
  .promo-box--banner .promo-media img {
    height: auto;
    aspect-ratio: 16 / 9;
    min-height: 0;
  }
  .promo-box--banner .promo-body {
    padding: 12px 14px 14px;
  }
}
</style>
