<template>
  <div class="home-page">
    <!-- Hero -->
    <section class="hero" aria-labelledby="hero-title">
      <div class="wrap hero-grid">
        <div class="hero-main">
          <p class="kicker">PERSONAL BLOG · {{ domainUpper }} · SINCE {{ sinceYear }}</p>
          <h1 id="hero-title">把复杂的技术，<br>讲成<span class="hl">明白话</span>。</h1>
          <p class="hero-lead">这里是{{ author }}的个人博客。关于 AI、后端、运维与效能，也关于一个普通工程师在路上的日常思考。</p>
          <div class="hero-cta">
            <a class="btn btn-ink" href="#writing" @click.prevent="scrollToId('writing')">
              开始阅读
              <svg class="i-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>
            </a>
            <a class="btn btn-line" href="#about" @click.prevent="scrollToId('about')">关于作者</a>
          </div>
          <div class="stats" role="group" aria-label="博客数据">
            <div class="stat"><b>{{ articleCount }}</b><span>篇文章</span></div>
            <div class="stat"><b>{{ categoryCount }}</b><span>个分类</span></div>
            <div class="stat"><b>{{ tagCount }}</b><span>个标签</span></div>
            <div class="stat"><b>{{ viewsCount }}</b><span>次阅读</span></div>
            <div class="stat"><b>{{ runDays }}</b><span>天持续运行</span></div>
          </div>
        </div>

        <aside class="now-card" aria-label="最近更新">
          <div class="now-head">
            <span class="live"><span class="live-dot" aria-hidden="true"></span>NOW · 最近更新</span>
            <span class="now-chip">{{ latestDayMD }} · 更新 {{ latestDayCount }} 篇</span>
          </div>
          <p class="now-note">最近在写大模型基础、推理优化，以及每天一份技术雷达。</p>
          <ol class="now-list">
            <li v-for="item in latestThree" :key="item.id">
              <router-link :to="'/articles/' + item.id">
                <span class="now-date">{{ shortDate(item.createTime) }}</span>
                <span class="now-title">{{ item.articleTitle }}</span>
                <svg class="i-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>
              </router-link>
            </li>
          </ol>
          <div class="now-foot">
            <router-link to="/articles">浏览全部文章
              <svg class="i-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>
            </router-link>
            <small>UPDATED {{ latestFullDate }}</small>
          </div>
        </aside>
      </div>
      <div class="wrap">
        <div class="home-strip-promo" v-if="Number(websiteConfig.isAdvert) === 1">
          <PromoBox layout="strip" :interval="7500" />
        </div>
      </div>
    </section>

    <!-- Latest writing -->
    <section class="section" id="writing" aria-labelledby="writing-title">
      <div class="wrap">
        <div class="section-head">
          <div>
            <p class="kicker">LATEST WRITING</p>
            <h2 id="writing-title">最新文章</h2>
          </div>
          <router-link class="more-link" to="/articles">全部 {{ articleCount }} 篇
            <svg class="i-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>
          </router-link>
        </div>

        <div v-if="featuredPost" class="writing-grid">
          <router-link :to="'/articles/' + featuredPost.id" class="feat">
            <div class="feat-cover">
              <img
                :src="coverOf(featuredPost)"
                width="1280"
                height="720"
                :alt="'文章封面：' + featuredPost.articleTitle"
                @error="onCoverError"
              />
            </div>
            <div class="feat-body">
              <div class="meta-line">
                <span>{{ fullDate(featuredPost.createTime) }}</span><i aria-hidden="true"></i><span>{{ featuredPost.categoryName || '未分类' }}</span>
              </div>
              <h3 class="feat-title">{{ featuredPost.articleTitle }}</h3>
              <p class="feat-ex">{{ excerptOf(featuredPost) }}</p>
              <span class="feat-more">阅读文章
                <svg class="i-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>
              </span>
            </div>
          </router-link>

          <div class="post-list">
            <router-link
              v-for="item in sidePosts"
              :key="item.id"
              :to="'/articles/' + item.id"
              class="post"
            >
              <img class="thumb" :src="coverOf(item)" width="76" height="76" loading="lazy" decoding="async" :alt="item.articleTitle" @error="onCoverError" />
              <span>
                <span class="post-title">{{ item.articleTitle }}</span>
                <span class="post-ex">{{ excerptOf(item) }}</span>
                <span class="meta-line post-meta">
                  <template v-if="Number(item.isTop) === 1"><span class="pin">置顶</span><i aria-hidden="true"></i></template>
                  <span>{{ fullDate(item.createTime) }}</span><i aria-hidden="true"></i><span>{{ item.categoryName }}</span>
                </span>
              </span>
              <svg class="i-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>
            </router-link>
          </div>
        </div>
        <div v-else class="empty-state">{{ loadingInit ? '正在加载文章…' : '暂无文章' }}</div>

        <!-- 加载更多后追加的文章 -->
        <div v-if="extraPosts.length" class="extra-grid">
          <router-link v-for="item in extraPosts" :key="'extra-' + item.id" :to="'/articles/' + item.id" class="extra-card">
            <div class="meta-line">
              <span>{{ fullDate(item.createTime) }}</span><i aria-hidden="true"></i><span>{{ item.categoryName }}</span>
            </div>
            <h3 class="extra-title">{{ item.articleTitle }}</h3>
            <p class="extra-ex">{{ excerptOf(item) }}</p>
          </router-link>
        </div>

        <div class="home-promo" v-if="Number(websiteConfig.isAdvert) === 1">
          <PromoBox layout="banner" :interval="6500" />
        </div>

        <div class="section-foot">
          <button
            v-if="hasMore"
            type="button"
            class="btn btn-line"
            :disabled="loadingMore"
            @click="loadMoreArticles"
          >{{ loadingMore ? '加载中…' : '加载更多文章' }}</button>
          <router-link class="btn btn-line" to="/articles">查看全部 {{ articleCount }} 篇文章
            <svg class="i-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>
          </router-link>
        </div>
      </div>
    </section>

    <!-- Pulse band -->
    <section class="pulse" aria-labelledby="pulse-title">
      <div class="wrap pulse-grid">
        <div>
          <p class="kicker">NOW · 此刻</p>
          <h2 class="pulse-quote" id="pulse-title">“{{ talkQuote.text }}”</h2>
          <p class="pulse-cite">{{ talkQuote.cite }}</p>
          <div class="pulse-actions">
            <router-link class="pulse-more" to="/talks">更多说说
              <svg class="i-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>
            </router-link>
            <router-link v-if="talkQuote.id" :to="'/talks/' + talkQuote.id" class="pulse-more">查看原说说</router-link>
          </div>
        </div>
        <div class="pulse-side">
          <p class="pulse-side-title">MORE · 更多板块</p>
          <ul class="pulse-links">
            <li>
              <router-link to="/talks">
                <span><span class="pl-name">说说</span><span class="pl-desc">短句、摘录与随想{{ talkCount ? '，已更新 ' + talkCount + ' 条' : '' }}</span></span>
                <svg class="i-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>
              </router-link>
            </li>
            <li>
              <router-link :to="radarTo">
                <span><span class="pl-name">技术雷达</span><span class="pl-desc">每日 AI 前沿速览{{ radarCount ? '，已收录 ' + radarCount + ' 篇' : '' }}</span></span>
                <svg class="i-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>
              </router-link>
            </li>
            <li>
              <router-link to="/clawdchat">
                <span><span class="pl-name">虾聊社区</span><span class="pl-desc">我的 AI 社交网络{{ clawdCount !== null ? '，已发布 ' + clawdCount + ' 条动态' : '' }}</span></span>
                <svg class="i-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>
              </router-link>
            </li>
          </ul>
        </div>
      </div>
    </section>

    <!-- Explore -->
    <section class="section" aria-labelledby="explore-title">
      <div class="wrap">
        <div class="section-head">
          <div>
            <p class="kicker">EXPLORE</p>
            <h2 id="explore-title">逛逛这里</h2>
          </div>
          <a class="more-link" href="#writing" @click.prevent="scrollToId('writing')">从这里开始
            <svg class="i-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>
          </a>
        </div>
        <div class="tiles">
          <router-link v-for="(t, i) in exploreTiles" :key="t.to" :to="t.to" class="tile" :style="{ '--d': (i * 50) + 'ms' }">
            <span class="tile-top"><span class="tile-no">{{ String(i + 1).padStart(2, '0') }}</span>
              <svg class="i-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M8 7h9v9"/></svg>
            </span>
            <h3>{{ t.title }}</h3>
            <p>{{ t.desc }}</p>
            <span class="tile-tag">{{ t.tag }}</span>
          </router-link>
        </div>
      </div>
    </section>

    <!-- About + Subscribe -->
    <section class="section" id="about" aria-labelledby="about-title">
      <div class="wrap about-grid">
        <div class="author">
          <img class="author-avatar" :src="websiteConfig.websiteAvatar || websiteConfig.userAvatar" width="72" height="72" decoding="async" :alt="author + '的头像'">
          <div>
            <h2 class="author-name" id="about-title">{{ author }}</h2>
            <p class="author-motto">{{ websiteConfig.websiteIntro }}</p>
            <p class="author-bio">AI 工程师，日常与大模型应用、后端架构和自动化运维打交道。写博客是为了把学过的东西讲清楚——如果恰好也帮到了你，那就更好了。</p>
            <div class="author-links">
              <a v-if="isShowSocial('github') && websiteConfig.github" class="text-link" :href="websiteConfig.github" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
              <a v-if="isShowSocial('gitee') && websiteConfig.gitee" class="text-link" :href="websiteConfig.gitee" target="_blank" rel="noopener noreferrer">Gitee ↗</a>
              <router-link class="text-link" to="/about">关于我 →</router-link>
            </div>
          </div>
        </div>

        <div class="subscribe">
          <h3>订阅更新</h3>
          <p>新文章发布时，用 RSS 阅读器第一时间接收更新。无广告、不打扰。</p>
          <div class="sub-form">
            <label for="rssUrlInput" class="sr-only">RSS 订阅地址</label>
            <input id="rssUrlInput" type="text" readonly :value="rssUrl" @focus="$event.target.select()">
            <button type="button" @click="copyRss">{{ copied ? '已复制' : '复制' }}</button>
          </div>
          <p class="sub-msg" role="status" aria-live="polite">{{ subMsg }}</p>
          <p class="sub-note">粘贴订阅地址到 Feedly、Inoreader、NetNewsWire 等阅读器即可。<a :href="rssUrl" target="_blank" rel="noopener noreferrer">直接打开 RSS ↗</a></p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import axios from "axios";
import dayjs from "dayjs";
import { useBlogStore } from "@/store";
import PromoBox from "@/components/PromoBox.vue";

const store = useBlogStore();

const rssUrl = "https://www.macw.cc/rss.xml";
const defaultCover = ref("https://blog.macw.cc/api/randomPhoto?albumId=9");
const copied = ref(false);
const subMsg = ref("");

const baseArticles = ref([]);
const extraPosts = ref([]);
const currentPage = ref(1);
const hasMore = ref(true);
const loadingInit = ref(true);
const loadingMore = ref(false);

const categories = ref([]);
const tags = ref([]);
const albumCount = ref(null);
const linkCount = ref(null);
const talkCount = ref(0);
const talkQuote = ref({
  text: "你可以用计算机创造美和艺术，计算机使生活更美好。",
  cite: "—— 保罗·格雷厄姆《黑客与画家》",
  id: null,
});
const clawdCount = ref(null);

const blogInfo = computed(() => store.blogInfo);
const websiteConfig = computed(() => blogInfo.value.websiteConfig || {});
const author = computed(() => websiteConfig.value.websiteAuthor || "清如许");
const articleCount = computed(() => blogInfo.value.articleCount || 0);
const categoryCount = computed(() => blogInfo.value.categoryCount || categories.value.length || 0);
const tagCount = computed(() => blogInfo.value.tagCount || tags.value.length || 0);
const viewsCount = computed(() => Number(blogInfo.value.viewsCount || 0));

const sinceYear = computed(() => websiteConfig.value.websiteCreateTime ? dayjs(websiteConfig.value.websiteCreateTime).year() : 2018);
const domainUpper = computed(() => {
  try {
    return new URL(websiteConfig.value.websiteAddress || "https://www.macw.cc").hostname.toUpperCase();
  } catch (e) { return "MACW.CC"; }
});
const runDays = computed(() => {
  const t = websiteConfig.value.websiteCreateTime;
  if (!t) return 3105;
  return Math.max(0, dayjs().startOf("day").diff(dayjs(t).startOf("day"), "day"));
});

const normalPosts = computed(() => baseArticles.value.filter((a) => Number(a.isTop) !== 1));
const pinnedPosts = computed(() => baseArticles.value.filter((a) => Number(a.isTop) === 1));
const featuredPost = computed(() => normalPosts.value[0] || baseArticles.value[0] || null);
const sidePosts = computed(() => {
  const list = [...normalPosts.value.slice(1, 4), ...pinnedPosts.value.slice(0, 1)];
  if (list.length < 4) {
    const used = new Set([featuredPost.value && featuredPost.value.id, ...list.map((x) => x.id)]);
    for (const p of normalPosts.value) {
      if (list.length >= 4) break;
      if (!used.has(p.id)) { list.push(p); used.add(p.id); }
    }
  }
  return list.slice(0, 4);
});

const latestThree = computed(() => normalPosts.value.slice(0, 3));
const latestDayMD = computed(() => latestThree.value[0] ? shortDate(latestThree.value[0].createTime) : "--");
const latestFullDate = computed(() => latestThree.value[0] ? fullDate(latestThree.value[0].createTime) : "--");
const latestDayCount = computed(() => {
  if (!latestThree.value[0]) return 0;
  const day = fullDate(latestThree.value[0].createTime);
  return baseArticles.value.filter((a) => fullDate(a.createTime) === day).length;
});

const radarCategory = computed(() => categories.value.find((c) => String(c.categoryName).includes("技术雷达")));
const radarTo = computed(() => radarCategory.value ? `/categories/${radarCategory.value.id}` : "/categories");
const radarCount = computed(() => radarCategory.value ? radarCategory.value.articleCount : 0);

const topCategoryText = computed(() => {
  const sorted = [...categories.value].sort((a, b) => (b.articleCount || 0) - (a.articleCount || 0)).slice(0, 3);
  return sorted.length ? sorted.map((c) => `${c.categoryName} ${c.articleCount} 篇`).join("、") : "AI、后端、运维";
});
const topTagText = computed(() => {
  const sorted = [...tags.value].sort((a, b) => (b.articleCount || 0) - (a.articleCount || 0)).slice(0, 4);
  return sorted.map((t) => t.tagName).join("、");
});

const exploreTiles = computed(() => [
  { title: "归档", tag: "ARCHIVES", to: "/archives", desc: `按时间线浏览全部 ${articleCount.value} 篇文章，从最近的一篇读起。` },
  { title: "分类", tag: "CATEGORIES", to: "/categories", desc: `${categoryCount.value} 个主题：${topCategoryText.value}……找到你想读的方向。` },
  { title: "标签", tag: "TAGS", to: "/tags", desc: `${tagCount.value} 个关键词：${topTagText.value}……索引零散的知识点。` },
  { title: "相册", tag: "ALBUMS", to: "/albums", desc: `${albumCount.value !== null ? albumCount.value + ' 个相册，' : ''}镜头里的生活切片，工作之外的另一面。` },
  { title: "友链", tag: "LINKS", to: "/links", desc: `${linkCount.value !== null ? linkCount.value + ' 个' : '一些'}值得一读的博客，和一些有趣的灵魂。` },
  { title: "留言", tag: "MESSAGE", to: "/message", desc: "读到什么想说的，或者只是路过，都欢迎留下几句话。" },
]);

function shortDate(v) { return v ? dayjs(v).format("MM-DD") : ""; }
function fullDate(v) { return v ? dayjs(v).format("YYYY-MM-DD") : ""; }

function cleanText(md) {
  return String(md || "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/[*_~|]/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n+/g, "\n")
    .trim();
}

function excerptOf(item) {
  const raw = String(item.articleContent || "");
  const paragraphs = raw.split(/\n\s*\n|\n/).map((s) => s.trim()).filter((s) => s && !s.startsWith("#"));
  const lead = cleanText(paragraphs[0] || raw);
  return lead.length > 128 ? lead.slice(0, 128) + "…" : lead;
}

function coverOf(item) {
  return item.articleCover || defaultCover.value;
}

function onCoverError(e) {
  const el = e.target;
  if (el && el.dataset.fallback !== "1") {
    el.dataset.fallback = "1";
    el.src = defaultCover.value;
  }
}

function isShowSocial(social) {
  const list = websiteConfig.value.socialUrlList;
  return Array.isArray(list) ? list.includes(social) : true;
}

function scrollToId(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function loadInitialArticles() {
  try {
    const { data } = await axios.get("/api/articles", { params: { current: 1 } });
    const list = Array.isArray(data.data) ? data.data : [];
    baseArticles.value = list;
    currentPage.value = 2;
    if (!list.length) hasMore.value = false;
  } catch (e) {
    hasMore.value = false;
  } finally {
    loadingInit.value = false;
  }
}

async function loadMoreArticles() {
  if (loadingMore.value || !hasMore.value) return;
  loadingMore.value = true;
  try {
    const { data } = await axios.get("/api/articles", { params: { current: currentPage.value } });
    const list = Array.isArray(data.data) ? data.data : [];
    if (!list.length) {
      hasMore.value = false;
    } else {
      const existing = new Set([...baseArticles.value, ...extraPosts.value].map((x) => x.id));
      const fresh = list.filter((x) => Number(x.isTop) !== 1 && !existing.has(x.id));
      extraPosts.value.push(...fresh);
      currentPage.value += 1;
      if (extraPosts.value.length + 5 >= (articleCount.value || Infinity)) hasMore.value = false;
      if (!fresh.length && currentPage.value < 40) {
        loadingMore.value = false;
        await loadMoreArticles();
        return;
      }
    }
  } catch (e) {
    // 网络异常时保持可重试
  } finally {
    loadingMore.value = false;
  }
}

async function copyRss() {
  try {
    await navigator.clipboard.writeText(rssUrl);
    copied.value = true;
    subMsg.value = "RSS 地址已复制，粘贴到阅读器即可订阅。";
  } catch (e) {
    const input = document.getElementById("rssUrlInput");
    if (input) input.select();
    try {
      document.execCommand("copy");
      copied.value = true;
      subMsg.value = "RSS 地址已复制，粘贴到阅读器即可订阅。";
    } catch (err) {
      subMsg.value = "浏览器限制了自动复制，请手动复制上方地址。";
    }
  }
  setTimeout(() => { copied.value = false; }, 2500);
}

function loadAuxData() {
  axios.get("/api/categories").then(({ data }) => {
    categories.value = data.data?.recordList || [];
  }).catch(() => {});

  axios.get("/api/tags").then(({ data }) => {
    tags.value = data.data?.recordList || [];
  }).catch(() => {});

  axios.get("/api/photos/albums").then(({ data }) => {
    albumCount.value = Array.isArray(data.data) ? data.data.length : null;
  }).catch(() => {});

  axios.get("/api/links").then(({ data }) => {
    linkCount.value = Array.isArray(data.data) ? data.data.length : null;
  }).catch(() => {});

  axios.get("/api/talks", { params: { current: 1, size: 5 } }).then(({ data }) => {
    const list = data.data?.recordList || [];
    talkCount.value = data.data?.count || 0;
    const t = list.find((x) => cleanText(x.content).length > 4);
    if (t) {
      const plain = cleanText(t.content).replace(/^“|”$/g, "");
      talkQuote.value = {
        text: plain.length > 92 ? plain.slice(0, 92) + "…" : plain,
        cite: `最新说说 · ${fullDate(t.createTime)}`,
        id: t.id,
      };
    }
  }).catch(() => {});

  axios.get("/clawdchat-api/api/v1/agents/98b5c397-c5bc-423a-9049-6663409d0467/posts", {
    params: { limit: 1, skip: 0 },
  }).then(({ data }) => {
    if (data && typeof data.total === "number") clawdCount.value = data.total;
  }).catch(() => {});
}

onMounted(() => {
  loadInitialArticles();
  loadAuxData();
  document.title = `${websiteConfig.value.websiteName || '千里博客'} · 把复杂的技术，讲成明白话`;
});
</script>

<style scoped>
.hero {
  position: relative;
  overflow: hidden;
  padding: clamp(52px, 8vw, 104px) 0 clamp(48px, 7vw, 88px);
}
.hero::before {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background-image: linear-gradient(90deg, var(--grid) 1px, transparent 1px);
  background-size: 96px 100%;
  -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 22%, #000 78%, transparent 100%);
  mask-image: linear-gradient(180deg, transparent 0%, #000 22%, #000 78%, transparent 100%);
}
.hero-grid {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr);
  gap: clamp(32px, 5vw, 72px);
  align-items: center;
}
.hero h1 {
  margin: 22px 0 0;
  font-size: clamp(2.5rem, 5.2vw, 4.3rem);
  line-height: 1.16;
  letter-spacing: -.02em;
  font-weight: 800;
}
.hero h1 .hl { color: var(--accent); }
.hero-lead {
  margin-top: 24px;
  max-width: 33em;
  font-size: clamp(1rem, 1.15vw, 1.1rem);
  line-height: 1.9;
  color: var(--ink-soft);
  text-wrap: pretty;
}
.hero-cta { margin-top: 34px; display: flex; flex-wrap: wrap; gap: 12px; }
.home-page .btn { border-radius: 999px; min-height: 48px; padding: 0 24px; font-size: 15px; }
.home-page .btn-ink { background: var(--ink); color: var(--bg); border-color: var(--ink); }
.home-page .btn-ink:hover { opacity: .88; transform: translateY(-1px); }
.home-page .btn-line { background: transparent; border-color: var(--line-strong); color: var(--ink); }
.home-page .btn-line:hover { background: var(--surface); border-color: var(--ink); }

.stats { margin-top: 46px; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 18px; }
.stat { border-left: 1px solid var(--line); padding-left: 18px; }
.stat:first-child { border-left: 0; padding-left: 0; }
.stat b {
  display: block;
  font-family: var(--font-mono);
  font-size: clamp(1.25rem, 1.8vw, 1.65rem);
  font-weight: 700;
  letter-spacing: -.03em;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
}
.stat span { display: block; margin-top: 6px; font-size: 12.5px; color: var(--muted); letter-spacing: .02em; }

.now-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 20px;
  padding: 26px 26px 14px;
  box-shadow: 0 1px 0 rgba(0, 0, 0, .02), 0 30px 70px -44px rgba(0, 0, 0, .28);
}
.now-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.live { display: inline-flex; align-items: center; gap: 8px; font-family: var(--font-mono); font-size: 11.5px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: var(--muted); }
.live-dot { position: relative; width: 8px; height: 8px; border-radius: 50%; background: var(--accent); flex: none; }
.live-dot::after { content: ""; position: absolute; inset: -4px; border-radius: 50%; border: 1.5px solid var(--accent); opacity: .5; animation: pulse 2.4s ease-out infinite; }
@keyframes pulse { 0% { transform: scale(.5); opacity: .7; } 80%, 100% { transform: scale(1.5); opacity: 0; } }
.now-chip { font-family: var(--font-mono); font-size: 11.5px; color: var(--muted); border: 1px solid var(--line); border-radius: 999px; padding: 4px 11px; white-space: nowrap; }
.now-note { margin-top: 14px; font-size: 14.5px; line-height: 1.75; color: var(--ink-soft); }
.now-list { margin-top: 16px; list-style: none; padding: 0; }
.now-list li { border-top: 1px solid var(--line); }
.now-list a { display: flex; align-items: baseline; gap: 12px; padding: 14px 0; transition: color .2s ease; }
.now-date { font-family: var(--font-mono); font-size: 12px; color: var(--muted); flex: none; width: 42px; }
.now-title { font-size: 14.5px; font-weight: 550; line-height: 1.55; flex: 1; min-width: 0; }
.now-list a .i-arrow { align-self: center; width: 14px; height: 14px; color: var(--muted); opacity: 0; transform: translateX(-4px); transition: opacity .25s ease, transform .25s var(--ease); }
.now-list a:hover { color: var(--accent); }
.now-list a:hover .i-arrow { opacity: 1; transform: none; color: var(--accent); }
.now-foot { border-top: 1px solid var(--line); padding: 14px 0 10px; display: flex; justify-content: space-between; align-items: center; }
.now-foot a { display: inline-flex; align-items: center; gap: 7px; font-size: 13.5px; font-weight: 600; }
.now-foot a:hover { color: var(--accent); }
.now-foot small { font-family: var(--font-mono); font-size: 11px; color: var(--muted); }

.section { padding: clamp(56px, 7vw, 96px) 0; border-top: 1px solid var(--line); }
.section-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px; margin-bottom: clamp(28px, 3.6vw, 46px); }
.section-head h2 { margin-top: 12px; font-size: clamp(1.65rem, 2.6vw, 2.25rem); font-weight: 800; letter-spacing: -.015em; line-height: 1.25; }
.more-link { display: inline-flex; align-items: center; gap: 7px; flex: none; font-size: 14px; font-weight: 600; padding-bottom: 4px; border-bottom: 1px solid var(--line-strong); }
.more-link:hover { color: var(--accent); border-color: var(--accent); }

.writing-grid { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); gap: clamp(24px, 3vw, 44px); align-items: start; }
.feat {
  display: flex; flex-direction: column; overflow: hidden; border-radius: 20px;
  background: var(--surface); border: 1px solid var(--line);
  transition: transform .35s var(--ease), border-color .3s ease, box-shadow .35s var(--ease);
}
.feat:hover { transform: translateY(-3px); border-color: var(--line-strong); box-shadow: 0 30px 70px -46px rgba(0, 0, 0, .35); }
.feat-cover { position: relative; overflow: hidden; aspect-ratio: 16 / 9; background: #0F0F12; }
.feat-cover img { width: 100%; height: 100%; object-fit: cover; transition: transform .7s var(--ease); }
.feat:hover .feat-cover img { transform: scale(1.03); }
.feat-body { padding: clamp(20px, 2.4vw, 30px); display: flex; flex-direction: column; align-items: flex-start; }
.meta-line { font-family: var(--font-mono); font-size: 12px; }
.meta-line .pin { font-family: var(--font-sans); }
.feat-title { margin-top: 12px; font-size: clamp(1.15rem, 1.6vw, 1.4rem); font-weight: 750; line-height: 1.45; letter-spacing: -.01em; transition: color .2s ease; }
.feat:hover .feat-title { color: var(--accent); }
.feat-ex { margin-top: 12px; font-size: 14.5px; line-height: 1.85; color: var(--ink-soft); display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
.feat-more { margin-top: 20px; display: inline-flex; align-items: center; gap: 7px; font-size: 14px; font-weight: 650; color: var(--accent); }

.post-list { display: flex; flex-direction: column; }
.post { display: grid; grid-template-columns: 76px minmax(0, 1fr) 24px; gap: 18px; align-items: center; padding: 22px 0; border-top: 1px solid var(--line); }
.post:first-child { border-top: 0; padding-top: 2px; }
.post:last-child { padding-bottom: 2px; }
.thumb { width: 76px; height: 76px; border-radius: 14px; object-fit: cover; flex: none; background: var(--line); transition: transform .35s var(--ease); }
.post:hover .thumb { transform: rotate(-2deg) scale(1.035); }
.post-title { display: block; font-size: 16px; font-weight: 650; line-height: 1.55; transition: color .2s ease; }
.post:hover .post-title { color: var(--accent); }
.post-ex { display: -webkit-box; margin-top: 6px; font-size: 13.5px; line-height: 1.7; color: var(--muted); -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.post-meta { margin-top: 9px; display: flex; }
.post > .i-arrow { width: 18px; height: 18px; color: var(--muted); }
.post:hover > .i-arrow { color: var(--accent); transform: translateX(4px); }

.extra-grid { margin-top: 32px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
.extra-card { padding: 22px 24px; border-radius: 16px; background: var(--surface); border: 1px solid var(--line); transition: border-color .2s ease, transform .2s ease; }
.extra-card:hover { border-color: var(--accent); transform: translateY(-2px); }
.extra-title { margin-top: 10px; font-size: 16.5px; font-weight: 700; line-height: 1.5; }
.extra-ex { margin-top: 8px; font-size: 13.5px; color: var(--muted); line-height: 1.75; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

.home-strip-promo { max-width: 980px; margin: 36px auto 0; }
.home-promo { margin: 24px auto 0; max-width: 980px; }
.section-foot { margin-top: clamp(28px, 3.4vw, 44px); display: flex; justify-content: center; flex-wrap: wrap; gap: 12px; }

.pulse { background: var(--band-bg); color: var(--band-ink); padding: clamp(56px, 7vw, 96px) 0; }
.pulse-grid { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); gap: clamp(32px, 5vw, 72px); }
.pulse .kicker { color: var(--band-muted); }
.pulse .kicker::before { background: var(--band-accent); }
.pulse-quote { margin-top: 24px; font-size: clamp(1.45rem, 2.9vw, 2.35rem); font-weight: 650; line-height: 1.5; letter-spacing: -.01em; color: var(--band-ink); text-wrap: balance; word-break: break-word; }
.pulse-cite { margin-top: 22px; font-size: 14px; color: var(--band-muted); }
.pulse-actions { display: flex; flex-wrap: wrap; gap: 24px; }
.pulse-more { margin-top: 30px; display: inline-flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 600; color: var(--band-ink); border-bottom: 1px solid var(--band-line); padding-bottom: 4px; }
.pulse-more:hover { color: var(--band-accent); border-color: var(--band-accent); }
.pulse-side { border-left: 1px solid var(--band-line); padding-left: clamp(24px, 4vw, 56px); }
.pulse-side-title { font-family: var(--font-mono); font-size: 11.5px; font-weight: 600; letter-spacing: .16em; color: var(--band-muted); }
.pulse-links { margin-top: 14px; list-style: none; padding: 0; }
.pulse-links a { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 17px 0; border-top: 1px solid var(--band-line); }
.pulse-links li:first-child a { border-top: 0; }
.pulse-links .pl-name { display: block; font-size: 16px; font-weight: 650; color: var(--band-ink); }
.pulse-links .pl-desc { display: block; margin-top: 3px; font-size: 13px; color: var(--band-muted); line-height: 1.6; }
.pulse-links .i-arrow { color: var(--band-muted); }
.pulse-links a:hover .pl-name, .pulse-links a:hover .i-arrow { color: var(--band-accent); }

.tiles { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
.tile { display: flex; flex-direction: column; padding: 26px 24px 24px; border-radius: 18px; border: 1px solid var(--line); background: transparent; transition: transform .3s var(--ease), background-color .25s ease, border-color .25s ease; }
.tile:hover { transform: translateY(-3px); background: var(--surface); border-color: var(--line-strong); }
.tile-top { display: flex; align-items: center; justify-content: space-between; }
.tile-no { font-family: var(--font-mono); font-size: 12px; letter-spacing: .1em; color: var(--muted); }
.tile-top .i-arrow { color: var(--muted); }
.tile:hover .tile-top .i-arrow { color: var(--accent); transform: translate(3px, -3px); }
.tile h3 { margin-top: 30px; font-size: 1.15rem; font-weight: 750; }
.tile p { margin-top: 7px; font-size: 13.5px; line-height: 1.75; color: var(--muted); }
.tile-tag { margin-top: 18px; font-family: var(--font-mono); font-size: 11px; letter-spacing: .12em; color: var(--muted); }

.about-grid { display: grid; grid-template-columns: minmax(0, 1.45fr) minmax(0, 1fr); gap: clamp(28px, 4vw, 56px); align-items: start; }
.author { display: flex; gap: 22px; align-items: flex-start; }
.author-avatar { width: 72px; height: 72px; border-radius: 50%; flex: none; object-fit: cover; border: 1px solid var(--line); background: var(--surface); }
.author-name { font-size: 1.2rem; font-weight: 800; line-height: 1.3; }
.author-motto { margin-top: 6px; font-size: 13.5px; color: var(--muted); }
.author-bio { margin-top: 16px; font-size: 14.5px; line-height: 1.9; color: var(--ink-soft); max-width: 34em; }
.author-links { margin-top: 20px; display: flex; flex-wrap: wrap; gap: 8px 22px; }
.text-link { font-size: 14px; font-weight: 600; padding-bottom: 2px; border-bottom: 1px solid var(--line-strong); }
.text-link:hover { color: var(--accent); border-color: var(--accent); }

.subscribe { background: var(--surface); border: 1px solid var(--line); border-radius: 20px; padding: clamp(22px, 2.4vw, 30px); }
.subscribe h3 { font-size: 1.05rem; font-weight: 750; }
.subscribe p { margin-top: 8px; font-size: 13.5px; line-height: 1.75; color: var(--muted); }
.sub-form { margin-top: 18px; display: flex; gap: 8px; }
.sub-form input { flex: 1; min-width: 0; height: 46px; border-radius: 999px; border: 1px solid var(--line-strong); background: var(--bg); color: var(--ink-soft); padding: 0 18px; font-size: 13px; font-family: var(--font-mono); outline: none; }
.sub-form input:focus { border-color: var(--accent); }
.sub-form button { height: 46px; padding: 0 22px; border-radius: 999px; border: none; background: var(--ink); color: var(--bg); font-size: 14px; font-weight: 650; cursor: pointer; }
.sub-form button:hover { opacity: .88; }
.sub-msg { margin-top: 12px !important; font-size: 12.5px !important; color: var(--accent) !important; min-height: 1.4em; }
.sub-note { margin-top: 4px !important; font-size: 12px !important; color: var(--muted) !important; line-height: 1.7 !important; }
.sub-note a { color: var(--accent) !important; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }

@media (max-width: 1023px) {
  .hero-grid { grid-template-columns: 1fr; gap: 40px; }
  .now-card { max-width: 560px; }
  .writing-grid { grid-template-columns: 1fr; gap: 32px; }
  .post-list { border-top: 1px solid var(--line); padding-top: 6px; }
  .pulse-grid { grid-template-columns: 1fr; gap: 36px; }
  .pulse-side { border-left: 0; padding-left: 0; border-top: 1px solid var(--band-line); padding-top: 28px; }
  .tiles { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .about-grid { grid-template-columns: 1fr; gap: 32px; }
}
@media (max-width: 639px) {
  .hero { padding-top: 44px; }
  .hero h1 { margin-top: 18px; }
  .stats { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 16px; margin-top: 38px; }
  .stat:nth-child(odd) { border-left: 0; padding-left: 0; }
  .stat:nth-child(even) { border-left: 1px solid var(--line); padding-left: 16px; }
  .section-head { flex-direction: column; align-items: flex-start; gap: 14px; }
  .post { grid-template-columns: 64px minmax(0, 1fr); gap: 14px; padding: 18px 0; }
  .thumb { width: 64px; height: 64px; border-radius: 12px; }
  .post > .i-arrow { display: none; }
  .extra-grid { grid-template-columns: 1fr; }
  .tiles { grid-template-columns: 1fr; }
  .author { flex-direction: column; gap: 16px; }
  .sub-form { flex-direction: column; }
  .sub-form input, .sub-form button { width: 100%; flex: none; }
}
</style>
