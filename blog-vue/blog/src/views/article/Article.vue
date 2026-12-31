<template>
  <div>
    <section class="page-hero art-hero">
      <div class="wrap page-hero-inner">
        <div class="crumb">
          <router-link to="/">首页</router-link>
          <span>/</span>
          <router-link v-if="article.categoryId" :to="'/categories/' + article.categoryId">{{ article.categoryName || '文章' }}</router-link>
          <span v-else>文章详情</span>
        </div>
        <h1 class="art-title">{{ article.articleTitle || '加载中…' }}</h1>
        <div class="art-meta" v-if="article.createTime">
          <span>发布于 {{ $filters.date(article.createTime) }}</span>
          <template v-if="article.updateTime && $filters.date(article.updateTime) !== $filters.date(article.createTime)">
            <i></i><span>更新于 {{ $filters.date(article.updateTime) }}</span>
          </template>
          <i></i><span>{{ wordNum }} 字</span>
          <i></i><span>约 {{ readTime }} 读完</span>
          <i></i><span>{{ article.viewsCount || 0 }} 次阅读</span>
          <i></i><span>{{ commentCount || 0 }} 条评论</span>
        </div>
      </div>
    </section>

    <div class="wrap page-body article-page-body">
      <!-- 移动端可折叠目录 -->
      <details v-if="headings.length" class="mobile-toc surface-card">
        <summary>本文目录（{{ headings.length }} 个章节）</summary>
        <ol class="toc-plain">
          <li v-for="h in headings" :key="'m-' + h.id" :style="{ paddingLeft: ((h.level - 1) * 14) + 'px' }">
            <a :href="'#' + h.id" @click.prevent="scrollToHeading(h.id)">{{ h.text }}</a>
          </li>
        </ol>
      </details>

      <div class="article-layout">
        <div class="article-main surface-card">
          <div v-if="article.articleCover" class="art-cover-wrap">
            <img :src="article.articleCover" class="art-cover" :alt="article.articleTitle" @click="openSingleCover" />
          </div>

          <article
            id="write"
            ref="articleRef"
            class="article-content markdown-body"
            v-html="article.articleContent"
          />

          <!-- 附件：仅有数据时显示 -->
          <div v-if="article.fileVoAttachList && article.fileVoAttachList.length" class="attach-box">
            <div class="attach-label">文章附件</div>
            <a
              v-for="(item, idx) in article.fileVoAttachList"
              :key="idx"
              :href="item.url"
              target="_blank"
              rel="noopener noreferrer"
              class="attach-link"
            >{{ item.name }} ↗</a>
          </div>

          <!-- 标签与分享 -->
          <div class="art-bottom-bar">
            <div class="tag-container">
              <router-link
                v-for="item in (article.tagDTOList || [])"
                :key="item.id"
                :to="'/tags/' + item.id"
                class="tag-pill"
              ># {{ item.tagName }}</router-link>
            </div>
            <button type="button" class="copy-link-btn" @click="copyArticleLink">复制链接</button>
          </div>

          <!-- 版权 -->
          <div class="aritcle-copyright">
            <div><span>文章作者：</span>{{ store.blogInfo.websiteConfig.websiteAuthor || '清如许' }}</div>
            <div class="link-line"><span>文章链接：</span><a :href="articleHref" target="_blank" rel="noopener noreferrer">{{ articleHref }}</a></div>
            <div><span>版权声明：</span>除特别声明外，均采用 <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-NC-SA 4.0</a> 许可协议，转载请注明文章出处。</div>
          </div>

          <!-- 点赞与打赏 -->
          <div class="article-reward">
            <button type="button" :class="['like-action', { liked: isLiked }]" @click="like">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10v11H4V10h3zm3 11h8.5a2 2 0 0 0 1.96-1.57l1.4-6.5A2 2 0 0 0 19.9 10.5H14V5.5A2.5 2.5 0 0 0 11.5 3L10 10"/></svg>
              点赞
              <span v-if="article.likeCount > 0">{{ article.likeCount }}</span>
            </button>
            <div v-if="Number(store.blogInfo.websiteConfig.isReward) === 1" class="reward-wrap" ref="rewardRef">
              <button type="button" class="reward-action" @click="rewardOpen = !rewardOpen">打赏支持</button>
              <Transition name="dd-fade">
                <div v-show="rewardOpen" class="reward-panel">
                  <div class="reward-item">
                    <img class="reward-img" :src="store.blogInfo.websiteConfig.weiXinQRCode" alt="微信收款码" loading="lazy" />
                    <div class="reward-desc">微信</div>
                  </div>
                  <div class="reward-item">
                    <img class="reward-img" :src="store.blogInfo.websiteConfig.alipayQRCode" alt="支付宝收款码" loading="lazy" />
                    <div class="reward-desc">支付宝</div>
                  </div>
                </div>
              </Transition>
            </div>
          </div>

          <!-- 上一篇 / 下一篇 -->
          <div class="pagination-post">
            <router-link
              v-if="article.lastArticle && article.lastArticle.id"
              :to="'/articles/' + article.lastArticle.id"
              class="nav-post"
            >
              <span class="label">← 上一篇</span>
              <span class="post-title">{{ article.lastArticle.articleTitle }}</span>
            </router-link>
            <router-link
              v-if="article.nextArticle && article.nextArticle.id"
              :to="'/articles/' + article.nextArticle.id"
              class="nav-post next"
            >
              <span class="label">下一篇 →</span>
              <span class="post-title">{{ article.nextArticle.articleTitle }}</span>
            </router-link>
          </div>

          <!-- 相关推荐 -->
          <div v-if="article.recommendArticleList && article.recommendArticleList.length" class="recommend-container">
            <h3 class="block-subtitle">相关推荐</h3>
            <div class="recommend-grid">
              <router-link v-for="item in article.recommendArticleList" :key="item.id" :to="'/articles/' + item.id" class="recommend-card">
                <div class="recommend-cover-box" v-if="item.articleCover">
                  <img class="recommend-cover" :src="item.articleCover" :alt="item.articleTitle" loading="lazy" />
                </div>
                <div class="recommend-info">
                  <div class="recommend-date">{{ $filters.date(item.createTime) }}</div>
                  <div class="recommend-title">{{ item.articleTitle }}</div>
                </div>
              </router-link>
            </div>
          </div>

          <div v-if="adEnabled" class="art-before-comment-ad">
            <PromoBox layout="strip" :interval="8000" />
          </div>

          <hr class="sep-hr" />

          <!-- 评论 -->
          <Comment :type="commentType" @getCommentCount="getCommentCount" />
        </div>

        <!-- 右侧边栏 -->
        <aside class="article-aside">
          <div class="aside-sticky">
            <div v-if="headings.length" class="aside-card surface-card">
              <div class="aside-title">目录</div>
              <ol class="toc-plain">
                <li
                  v-for="h in headings"
                  :key="h.id"
                  :style="{ paddingLeft: ((h.level - 1) * 12) + 'px' }"
                  :class="{ active: activeHeading === h.id }"
                >
                  <a :href="'#' + h.id" @click.prevent="scrollToHeading(h.id)">{{ h.text }}</a>
                </li>
              </ol>
            </div>
            <div v-if="adEnabled" class="aside-promo-box">
              <PromoBox layout="square" :interval="8500" :start-index="1" />
            </div>
            <div v-if="article.newestArticleList && article.newestArticleList.length" class="aside-card surface-card">
              <div class="aside-title">最新文章</div>
              <div class="aside-posts">
                <router-link v-for="item in article.newestArticleList" :key="item.id" :to="'/articles/' + item.id" class="aside-post">
                  <img v-if="item.articleCover" :src="item.articleCover" class="aside-thumb" :alt="item.articleTitle" loading="lazy" />
                  <div class="aside-post-text">
                    <div class="aside-post-title">{{ item.articleTitle }}</div>
                    <div class="aside-post-date">{{ $filters.date(item.createTime) }}</div>
                  </div>
                </router-link>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from "vue";
import { useRoute } from "vue-router";
import axios from "axios";
import { useBlogStore } from "@/store";
import { useToast } from "@/components/toast/useToast";
import { useImagePreview } from "@/composables/useImagePreview";
import Clipboard from "clipboard";
import markdownToHtml from "../../utils/markdown";
import Comment from "../../components/Comment.vue";
import PromoBox from "@/components/PromoBox.vue";
import { useAdEnabled } from "@/composables/useAdEnabled";
import { promos } from "@/assets/promo/promos";

const { adEnabled } = useAdEnabled();

const store = useBlogStore();
const route = useRoute();
const toast = useToast();
const { open: openPreview } = useImagePreview();

const articleRef = ref(null);
const rewardRef = ref(null);
const article = ref({
  nextArticle: { id: 0, articleCover: "" },
  lastArticle: { id: 0, articleCover: "" },
  fileVoAttachList: [],
  recommendArticleList: [],
  newestArticleList: [],
});
const wordNum = ref(0);
const readTime = ref("1 分钟");
const commentType = ref(1);
const articleHref = ref(window.location.href.split("#")[0]);
const commentCount = ref(0);
const headings = ref([]);
const activeHeading = ref("");
const rewardOpen = ref(false);

let clipboardInstance = null;
let scrollListener = null;

const isLiked = computed(() => store.articleLikeSet.indexOf(article.value.id) !== -1);

function deleteHTMLTag(content) {
  return String(content || "")
    .replace(/<\/?[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ");
}

function buildPromoInline(id, offset = 0) {
  const p = promos[(Math.abs(Number(id) || 0) + offset) % promos.length];
  const esc = (s) =>
      String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return (
      `<a class="wp-promo-inline" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer nofollow sponsored">` +
      `<span class="wp-promo-tag">广告</span>` +
      `<img src="${esc(p.image)}" alt="${esc(p.title)}" loading="lazy" />` +
      `<span class="wp-promo-text">` +
      `<span class="wp-promo-title">${esc(p.title)}</span>` +
      `<span class="wp-promo-desc">${esc(p.desc)}</span>` +
      `</span>` +
      `<span class="wp-promo-cta">${esc(p.cta)}</span>` +
      `</a>`
  );
}

// 正文内插推广：长文（>=3 个 H2 或 >=14 个段落）插 2 处（1/3 与 2/3），其余插 1 处
function injectPromoInline(html, id) {
  if (!promos || !promos.length) return html;
  if (Number(store.blogInfo.websiteConfig && store.blogInfo.websiteConfig.isAdvert) !== 1) return html;

  const parts = html.split(/(?=<h2[\s>])/i);
  if (parts.length >= 4) {
    const i1 = Math.max(1, Math.floor(parts.length / 3));
    const i2 = Math.min(parts.length - 1, Math.floor((parts.length * 2) / 3));
    parts[i1] = buildPromoInline(id, 0) + parts[i1];
    if (i2 > i1) parts[i2] = buildPromoInline(id, 2) + parts[i2];
    return parts.join("");
  }
  if (parts.length >= 3) {
    parts[1] = buildPromoInline(id, 0) + parts[1];
    return parts.join("");
  }

  // 无足够小标题：按段落切分，在长段落流中最多插 2 处
  const pParts = html.split(/(?<=<\/p>)/i).filter(Boolean);
  if (pParts.length < 2) return buildPromoInline(id, 0) + html;
  if (pParts.length >= 14) {
    const a = Math.floor(pParts.length / 3);
    const b = Math.floor((pParts.length * 2) / 3);
    pParts[b] = buildPromoInline(id, 2) + pParts[b];
    pParts[a] = buildPromoInline(id, 0) + pParts[a];
    return pParts.join("");
  }
  const pos = Math.min(pParts.length - 1, Math.max(1, Math.floor(pParts.length / 3)));
  pParts[pos] = buildPromoInline(id, 0) + pParts[pos];
  return pParts.join("");
}

function getCommentCount(count) {
  commentCount.value = Number(count) || 0;
}

function scrollToHeading(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - 88;
  window.scrollTo({ top, behavior: "smooth" });
}

function updateActiveHeading() {
  if (!headings.value.length) return;
  const offset = window.scrollY + 110;
  let current = headings.value[0].id;
  for (const h of headings.value) {
    const el = document.getElementById(h.id);
    if (el && el.offsetTop <= offset) current = h.id;
  }
  activeHeading.value = current;
}

function openSingleCover() {
  if (article.value.articleCover) openPreview([article.value.articleCover], 0);
}

function copyArticleLink() {
  const url = articleHref.value;
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(
      () => toast({ type: "success", message: "文章链接已复制" }),
      () => toast({ type: "error", message: "复制失败，请手动复制" })
    );
  } else {
    toast({ type: "info", message: url });
  }
}

function bindContentInteractions() {
  if (!articleRef.value) return;
  // 为 H1-H4 分配稳定 ID 并生成目录
  const nodes = articleRef.value.querySelectorAll("h1, h2, h3, h4");
  const list = [];
  nodes.forEach((node, idx) => {
    const id = "heading-" + idx;
    node.id = id;
    list.push({ id, text: node.textContent || "", level: Number(node.tagName[1]) });
  });
  headings.value = list;
  nextTick(() => {
    updateActiveHeading();
    scrollListener = () => updateActiveHeading();
    window.addEventListener("scroll", scrollListener, { passive: true });
  });

  if (clipboardInstance) clipboardInstance.destroy();
  clipboardInstance = new Clipboard(".copy-btn");
  clipboardInstance.on("success", () => {
    toast({ type: "success", message: "代码复制成功" });
  });

  // 正文图片接入灯箱预览（事件委托，排除推广横幅图，并阻止外层 <a> 默认跳转）
  const root = articleRef.value;
  root.querySelectorAll("img").forEach((img) => {
    if (!img.closest(".wp-promo-inline")) img.style.cursor = "zoom-in";
  });
  root.removeEventListener("click", onContentImgClick);
  root.addEventListener("click", onContentImgClick);
}

function onContentImgClick(e) {
  const img = e.target && e.target.tagName === "IMG" ? e.target : null;
  if (!img || !articleRef.value || !articleRef.value.contains(img)) return;
  if (img.closest(".wp-promo-inline")) return;
  e.preventDefault();
  e.stopPropagation();
  const imgs = Array.from(articleRef.value.querySelectorAll("img")).filter(
    (el) => !el.closest(".wp-promo-inline")
  );
  const urls = imgs.map((el) => el.currentSrc || el.src);
  openPreview(urls, Math.max(0, imgs.indexOf(img)));
}

function getArticle() {
  axios.get("/api" + route.path).then(({ data }) => {
    const raw = data.data || {};
    document.title = (raw.articleTitle || "文章详情") + " - 千里博客";
    const rendered = markdownToHtml(raw.articleContent || "");
    wordNum.value = deleteHTMLTag(rendered).length;
    readTime.value = Math.max(1, Math.round(wordNum.value / 400)) + " 分钟";

    article.value = {
      ...article.value,
      ...raw,
      fileVoAttachList: raw.fileVoAttachList || [],
      recommendArticleList: raw.recommendArticleList || [],
      newestArticleList: raw.newestArticleList || [],
      articleContent: injectPromoInline(rendered, raw.id),
    };
    articleHref.value = window.location.href.split("#")[0];
    nextTick(() => bindContentInteractions());
  }).catch(() => {
    toast({ type: "error", message: "文章加载失败，可能已被删除" });
  });
}

function like() {
  axios.post("/api/articles/" + article.value.id + "/like").then(({ data }) => {
    if (data.flag) {
      if (store.articleLikeSet.indexOf(article.value.id) !== -1) {
        article.value.likeCount = (article.value.likeCount || 1) - 1;
      } else {
        article.value.likeCount = (article.value.likeCount || 0) + 1;
      }
      store.articleLike(article.value.id);
    }
  });
}

function onDocClick(e) {
  if (rewardRef.value && !rewardRef.value.contains(e.target)) rewardOpen.value = false;
}

onMounted(() => {
  getArticle();
  document.addEventListener("click", onDocClick);
});

onUnmounted(() => {
  if (articleRef.value) articleRef.value.removeEventListener("click", onContentImgClick);
  if (clipboardInstance) clipboardInstance.destroy();
  if (scrollListener) window.removeEventListener("scroll", scrollListener);
  document.removeEventListener("click", onDocClick);
});
</script>

<style scoped>
.art-hero { padding-bottom: 36px; }
.crumb { display: flex; align-items: center; gap: 10px; font-size: 13px; color: var(--muted); margin-bottom: 16px; }
.crumb a:hover { color: var(--accent); }
.art-title {
  margin: 0;
  font-size: clamp(24px, 3.4vw, 38px);
  font-weight: 800;
  line-height: 1.35;
  letter-spacing: -.015em;
  max-width: 960px;
  text-wrap: balance;
}
.art-meta { margin-top: 18px; display: flex; flex-wrap: wrap; align-items: center; gap: 10px; font-size: 13px; color: var(--muted); }
.art-meta i { width: 3px; height: 3px; border-radius: 50%; background: var(--line-strong); }

.article-page-body { padding-top: 32px; }
.article-layout { display: grid; grid-template-columns: minmax(0, 1fr) 300px; gap: 28px; align-items: start; }
.article-main { padding: clamp(22px, 3.4vw, 44px); overflow: hidden; }
.art-cover-wrap { margin: -8px 0 28px; border-radius: 12px; overflow: hidden; border: 1px solid var(--line); }
.art-cover { width: 100%; max-height: 380px; object-fit: cover; cursor: zoom-in; }
.article-content { min-height: 200px; }

.attach-box { margin-top: 32px; padding: 16px 20px; border: 1px solid var(--line); border-left: 3px solid var(--accent); border-radius: 8px; background: var(--surface-soft); display: flex; flex-wrap: wrap; align-items: center; gap: 10px 20px; }
.attach-label { font-weight: 700; font-size: 14px; }
.attach-link { font-size: 14px; color: var(--accent); }

.art-bottom-bar { margin-top: 32px; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
.tag-container { display: flex; flex-wrap: wrap; gap: 8px; }
.tag-pill { padding: 5px 12px; border: 1px solid var(--line); border-radius: 999px; font-size: 12.5px; color: var(--ink-soft); }
.tag-pill:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-soft); }
.copy-link-btn { padding: 6px 14px; border: 1px solid var(--line); background: transparent; color: var(--muted); border-radius: 8px; font-size: 12.5px; cursor: pointer; }
.copy-link-btn:hover { color: var(--accent); border-color: var(--accent); }

.aritcle-copyright { margin-top: 24px; padding: 16px 20px; border-radius: 10px; background: var(--surface-soft); font-size: 13px; line-height: 1.9; color: var(--ink-soft); }
.aritcle-copyright span { color: var(--muted); font-weight: 600; }
.aritcle-copyright a { color: var(--accent); word-break: break-all; }
.link-line { display: flex; flex-wrap: wrap; }

.article-reward { margin-top: 32px; display: flex; justify-content: center; align-items: center; gap: 16px; }
.like-action, .reward-action {
  display: inline-flex; align-items: center; gap: 7px;
  min-height: 42px; padding: 0 24px; border-radius: 999px;
  font-size: 14px; font-weight: 600; cursor: pointer; transition: all .2s ease;
}
.like-action { background: var(--surface); border: 1px solid var(--line-strong); color: var(--ink); }
.like-action:hover, .like-action.liked { border-color: var(--accent); color: var(--accent); background: var(--accent-soft); }
.like-action.liked { background: var(--accent); color: var(--on-accent); }
.reward-action { background: var(--accent); border: 1px solid var(--accent); color: var(--on-accent); }
.reward-wrap { position: relative; }
.reward-panel {
  position: absolute; bottom: 54px; left: 50%; transform: translateX(-50%);
  width: 316px; padding: 18px 14px; border-radius: 14px;
  background: var(--surface); border: 1px solid var(--line-strong);
  box-shadow: 0 16px 40px rgba(0, 0, 0, .16);
  display: flex; justify-content: space-around; z-index: 20;
}
.reward-img { width: 126px; height: 126px; border-radius: 6px; object-fit: contain; background: #fff; }
.reward-desc { text-align: center; font-size: 12.5px; color: var(--muted); margin-top: 8px; }

.pagination-post { margin-top: 36px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.nav-post { display: flex; flex-direction: column; gap: 6px; padding: 16px 20px; border: 1px solid var(--line); border-radius: 12px; background: var(--surface); transition: border-color .2s ease; }
.nav-post:only-child { grid-column: 1 / -1; }
.nav-post:hover { border-color: var(--accent); }
.nav-post.next { text-align: right; align-items: flex-end; }
.label { font-size: 12.5px; color: var(--muted); }
.post-title { font-size: 14.5px; font-weight: 600; line-height: 1.5; }

.block-subtitle { font-size: 18px; font-weight: 700; }
.recommend-container { margin-top: 40px; }
.recommend-grid { margin-top: 14px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 14px; }
.recommend-card { border: 1px solid var(--line); border-radius: 12px; overflow: hidden; background: var(--surface); transition: border-color .2s ease; }
.recommend-card:hover { border-color: var(--accent); }
.recommend-cover-box { aspect-ratio: 16 / 10; overflow: hidden; background: var(--surface-soft); }
.recommend-cover { width: 100%; height: 100%; object-fit: cover; }
.recommend-info { padding: 12px 14px; }
.recommend-date { font-size: 12px; color: var(--muted); font-family: var(--font-mono); }
.recommend-title { margin-top: 4px; font-size: 13.5px; font-weight: 600; line-height: 1.5; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

.sep-hr { margin: 36px 0 28px; border: 0; border-top: 1px solid var(--line); }

.mobile-toc { display: none; margin-bottom: 20px; padding: 14px 18px; }
.mobile-toc summary { cursor: pointer; font-weight: 600; font-size: 14px; }

.aside-sticky { position: sticky; top: calc(var(--header-h) + 20px); display: flex; flex-direction: column; gap: 18px; }
.aside-card { padding: 20px; max-height: calc(100vh - 190px); overflow-y: auto; }
.aside-title { font-size: 14.5px; font-weight: 700; margin-bottom: 12px; padding-bottom: 10px; border-bottom: 1px solid var(--line); }
.toc-plain { list-style: none; padding: 0; margin: 0; }
.toc-plain li a { display: block; padding: 5px 8px; border-radius: 6px; font-size: 13px; color: var(--muted); line-height: 1.5; transition: color .15s ease, background .15s ease; }
.toc-plain li a:hover { color: var(--ink); background: var(--surface-soft); }
.toc-plain li.active a { color: var(--accent); background: var(--accent-soft); font-weight: 600; }
.toc-plain li a { text-decoration: none; }

.aside-posts { display: flex; flex-direction: column; gap: 12px; }
.aside-post { display: flex; gap: 10px; align-items: center; }
.aside-thumb { width: 52px; height: 52px; border-radius: 8px; object-fit: cover; flex: none; }
.aside-post-text { min-width: 0; flex: 1; }
.aside-post-title { font-size: 13px; font-weight: 550; line-height: 1.45; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.aside-post:hover .aside-post-title { color: var(--accent); }
.aside-post-date { margin-top: 3px; font-size: 11.5px; color: var(--muted); font-family: var(--font-mono); }

.dd-fade-enter-active, .dd-fade-leave-active { transition: opacity .18s ease; }
.dd-fade-enter-from, .dd-fade-leave-to { opacity: 0; }

@media (max-width: 1023px) {
  .article-layout { grid-template-columns: 1fr; }
  .article-aside { display: none; }
  .mobile-toc { display: block; }
}
@media (max-width: 680px) {
  .pagination-post { grid-template-columns: 1fr; }
  .nav-post.next { text-align: left; align-items: flex-start; }
  .recommend-grid { grid-template-columns: 1fr; }
}
</style>

<style lang="scss">
pre.hljs {
  padding: 14px 16px 14px 48px !important;
  border-radius: 10px !important;
  position: relative;
  font-size: 13.5px !important;
  line-height: 1.65 !important;
  overflow: hidden !important;
  code {
    display: block !important;
    margin: 0 !important;
    overflow-x: auto !important;
  }
  .line-numbers-rows {
    position: absolute;
    pointer-events: none;
    top: 14px;
    left: 0;
    width: 38px;
    text-align: center;
    border-right: 1px solid rgba(255, 255, 255, 0.1);
    user-select: none;
    counter-reset: linenumber;
    span {
      display: block;
      counter-increment: linenumber;
      &:before { content: counter(linenumber); color: #7d8590; font-size: 12px; }
    }
  }
  b.name { position: absolute; top: 8px; right: 52px; color: #8b949e; pointer-events: none; }
  .copy-btn { position: absolute; top: 8px; right: 8px; z-index: 1; color: #d0d7de; background-color: #30363d; border-radius: 6px; border: 0; width: 32px; height: 26px; }
}
</style>

<style scoped>
.art-before-comment-ad {
  max-width: 100%;
  margin: 26px auto 6px;
}
.aside-promo-box {
  margin-bottom: 18px;
}
</style>
