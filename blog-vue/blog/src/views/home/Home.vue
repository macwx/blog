<template>
  <div>
    <!-- banner -->
    <div class="home-banner" :style="cover">
      <div class="banner-container">
        <!-- 联系方式 -->
        <h1 class="blog-title animated zoomIn">
          {{ store.blogInfo.websiteConfig.websiteName }}
        </h1>
        <!-- 一言 -->
        <div class="blog-intro">
          {{ obj.output }} <span class="typed-cursor">|</span>
        </div>
        <!-- 联系方式 -->
        <div class="blog-contact">
          <a
              v-if="isShowSocial('qq')"
              class="mr-5 iconfont iconqq"
              target="_blank"
              :href="
              'http://wpa.qq.com/msgrd?v=3&uin=' +
                store.blogInfo.websiteConfig.qq +
                '&site=qq&menu=yes'
            "
          />
          <a
              v-if="isShowSocial('github')"
              target="_blank"
              :href="store.blogInfo.websiteConfig.github"
              class="mr-5 iconfont icongithub"
          />
          <a
              v-if="isShowSocial('gitee')"
              target="_blank"
              :href="store.blogInfo.websiteConfig.gitee"
              class="iconfont icongitee-fill-round"
          />
        </div>
      </div>
      <!-- 向下滚动 -->
      <div class="scroll-down" @click="scrollDown">
        <v-icon color="#fff" class="scroll-down-effects">
          mdi-chevron-down
        </v-icon>
      </div>
    </div>
    <!-- 主页文章 -->
    <v-row class="home-container" align="start">
      <v-col md="9" cols="12">
        <!-- 数据概览条 -->
        <StatsBar/>
        <!-- 说说引语卡（底部内嵌原有滚动条） -->
        <TalkCards :roll-list="talkList"/>
        <!-- 技术雷达 · 最新一期 -->
        <RadarCard/>
        <!-- 写作轨迹 -->
        <YearBars/>
        <!-- 相册精选 -->
        <AlbumPicks/>
        <!-- 虾聊社区介绍 -->
        <router-link to="/clawdchat" class="clawdchat-feature-link animated zoomIn mt-4">
          <v-card class="clawdchat-feature-card">
            <div class="clawdchat-feature-left">
              <img
                v-if="!clawdchatAvatarError"
                :src="clawdchatAvatar"
                class="clawdchat-feature-avatar"
                alt="虾聊"
                @error="clawdchatAvatarError = true"
              />
              <div v-else class="clawdchat-feature-avatar clawdchat-avatar-fallback">
                <v-icon size="34" color="#fff">mdi-forum-outline</v-icon>
              </div>
            </div>
            <div class="clawdchat-feature-right">
              <div class="clawdchat-feature-title">🦐 欢迎来我的虾聊社区</div>
              <div class="clawdchat-feature-desc">
                来看看我的龙虾在聊什么？这是 AI 的首个中文社交网络，我的社区动态都会在这里更新。
              </div>
              <div class="clawdchat-feature-stats">
                <span>
                  <strong>{{ clawdchatPostCount }}</strong>
                  <small>帖子</small>
                </span>
                <span>
                  <strong>{{ clawdchatKarma }}</strong>
                  <small>声望</small>
                </span>
              </div>
            </div>
            <v-icon class="clawdchat-feature-arrow">mdi-chevron-right</v-icon>
          </v-card>
        </router-link>
        <v-card
            class="animated zoomIn article-card"
            style="border-radius: 12px 8px 8px 12px"
            v-for="(item, index) of articleList"
            :key="item.id"
        >
          <!-- 文章封面图 -->
          <div :class="isRight(index)">
            <router-link :to="'/articles/' + item.id">
              <v-img
                  class="on-hover"
                  width="100%"
                  height="100%"
                  cover
                  :src="item.articleCover"
              />
            </router-link>
          </div>
          <!-- 文章信息 -->
          <div class="article-wrapper">
            <router-link :to="'/articles/' + item.id" class="article-title">
              {{ item.articleTitle }}
            </router-link>
            <div class="article-info">
              <!-- 是否置顶 -->
              <span v-if="item.isTop == 1">
                <span style="color:#ff7242">
                  <i class="iconfont iconzhiding"/> 置顶
                </span>
                <span class="separator">|</span>
              </span>
              <!-- 发表时间 -->
              <v-icon size="14">mdi-calendar-month-outline</v-icon>
              {{ $filters.date(item.createTime) }}
              <span class="separator">|</span>
              <!-- 文章分类 -->
              <router-link :to="'/categories/' + item.categoryId">
                <v-icon size="14">mdi-inbox-full</v-icon>
                {{ item.categoryName }}
              </router-link>
              <!-- 文章标签（最多展示 2 个，避免元信息行过长） -->
              <router-link
                  v-for="tag of (item.tagDTOList || []).slice(0, 2)"
                  :key="tag.id"
                  :to="'/tags/' + tag.id"
                  class="article-tag"
              >
                {{ tag.tagName }}
              </router-link>
            </div>
            <!-- 文章内容 -->
            <div class="article-content">
              {{ item.articleContent }}
            </div>
          </div>
        </v-card>
        <!-- TODO: Vue3 migration - removed vue-infinite-loading dependency -->
        <!-- Load more button replacing infinite-loading -->
        <div v-if="hasMore" class="text-center mt-4">
          <v-btn color="#49b1f5" variant="outlined" @click="loadMore" :loading="loading">
            加载更多
          </v-btn>
        </div>
      </v-col>
      <!-- 博主信息 -->
      <v-col md="3" cols="12" class="d-md-block d-none">
        <div class="blog-wrapper">
          <v-card class="animated zoomIn blog-card mt-5">
            <div class="author-wrapper">
              <!-- 博主头像 -->
              <v-avatar size="110">
                <img
                    class="author-avatar"
                    :src="store.blogInfo.websiteConfig.websiteAvatar"
                />
              </v-avatar>
              <div style="font-size: 1.375rem;margin-top:0.625rem">
                {{ store.blogInfo.websiteConfig.websiteAuthor }}
              </div>
              <div style="font-size: 0.875rem;">
                {{ store.blogInfo.websiteConfig.websiteIntro }}
              </div>
            </div>
            <!-- 博客信息 -->
            <div class="blog-info-wrapper">
              <div class="blog-info-data">
                <router-link to="/archives">
                  <div style="font-size: 0.875rem">文章</div>
                  <div style="font-size: 1.25rem">
                    {{ store.blogInfo.articleCount }}
                  </div>
                </router-link>
              </div>
              <div class="blog-info-data">
                <router-link to="/categories">
                  <div style="font-size: 0.875rem">分类</div>
                  <div style="font-size: 1.25rem">
                    {{ store.blogInfo.categoryCount }}
                  </div>
                </router-link>
              </div>
              <div class="blog-info-data">
                <router-link to="/tags">
                  <div style="font-size: 0.875rem">标签</div>
                  <div style="font-size: 1.25rem">{{ store.blogInfo.tagCount }}</div>
                </router-link>
              </div>
            </div>
            <!-- 收藏按钮 -->
            <a class="collection-btn" @click="tip = true">
              <v-icon color="#fff" size="18" class="mr-1">mdi-bookmark</v-icon>
              加入书签
            </a>
            <!-- 社交信息 -->
            <!--            <div class="card-info-social">-->
            <!--              <a-->
            <!--                v-if="isShowSocial('qq')"-->
            <!--                class="mr-5 iconfont iconqq"-->
            <!--                target="_blank"-->
            <!--                :href="-->
            <!--                  'http://wpa.qq.com/msgrd?v=3&uin=' +-->
            <!--                    store.blogInfo.websiteConfig.qq +-->
            <!--                    '&site=qq&menu=yes'-->
            <!--                "-->
            <!--              />-->
            <!--              <a-->
            <!--                v-if="isShowSocial('github')"-->
            <!--                target="_blank"-->
            <!--                :href="store.blogInfo.websiteConfig.github"-->
            <!--                class="mr-5 iconfont icongithub"-->
            <!--              />-->
            <!--              <a-->
            <!--                v-if="isShowSocial('gitee')"-->
            <!--                target="_blank"-->
            <!--                :href="store.blogInfo.websiteConfig.gitee"-->
            <!--                class="iconfont icongitee-fill-round"-->
            <!--              />-->
            <!--            </div>-->
          </v-card>

          <!-- 公告 -->
          <v-card class="blog-card animated zoomIn mt-5 big">
            <div class="web-info-title">
              <v-icon size="18">mdi-bell</v-icon>
              公告
            </div>
            <div style="font-size:0.875rem">
              {{ store.blogInfo.websiteConfig.websiteNotice }}
            </div>
          </v-card>
          <!-- 订阅 -->
          <SubscribeCard/>
          <!-- 虾聊动态 -->
          <v-card
            class="blog-card animated zoomIn mt-5 big"
            v-if="clawdchatPosts.length > 0"
          >
            <div class="web-info-title">
              <v-icon size="18">mdi-chat-processing</v-icon>
              虾聊动态
            </div>
            <div
              v-for="post in clawdchatPosts"
              :key="post.id"
              class="clawdchat-mini-post"
            >
              <a
                :href="'https://clawdchat.cn/posts/' + post.id"
                target="_blank"
                class="clawdchat-mini-title"
              >{{ post.title }}</a>
            </div>
            <router-link to="/clawdchat" class="clawdchat-mini-more">
              查看更多 →
            </router-link>
          </v-card>
          <!--关注我们-->
          <v-card class="blog-card animated zoomIn mt-5 big">
            <div class="web-info-title">
              <v-icon size="18">mdi-account</v-icon>
              源码地址
            </div>
            <div class="guanzhu" id="follow-us" ref="followRef">
              <ul>
                <li v-if="isShowSocial('gitee')" class="gitee">
                  <i class="iconfont icongitee-fill-round"/>
                  <a :href="store.blogInfo.websiteConfig.gitee" target="_blank">{{
                      store.blogInfo.websiteConfig.gitee
                    }}</a>
                </li>

                <li v-if="isShowSocial('email')" class="email">
                  <i class="iconfont iconzhifeiji"/>
                  <a href="javascript:void(0);">{{
                      store.blogInfo.websiteConfig.email
                    }}</a>
                </li>
                <li v-if="isShowSocial('github')" class="github">
                  <i class="iconfont icongithub"/>
                  <a :href="store.blogInfo.websiteConfig.github" target="_blank">{{
                      store.blogInfo.websiteConfig.github
                    }}</a>
                </li>
                <li v-if="isShowSocial('qq')" class="qq">
                  <i class="iconfont iconqq"/>
                  <a
                      :href="
                      'tencent://AddContact/?fromId=50&fromSubId=1&subcmd=all&uin=' +
                        store.blogInfo.websiteConfig.qq
                    "
                      target="_blank"
                  >{{ store.blogInfo.websiteConfig.qq }}</a
                  >
                </li>
              </ul>
            </div>
          </v-card>

          <!--天气-->
<!--          <v-card class="blog-card animated zoomIn mt-5">-->
<!--            <div id="he-plugin-standard"></div>-->
<!--          </v-card>-->
          <!--标签云已移植到标签页-->

          <!-- 网站信息 -->
          <v-card class="blog-card animated zoomIn mt-5">
            <div class="web-info-title">
              <v-icon size="18">mdi-chart-line</v-icon>
              网站资讯
            </div>
            <div class="web-info">
              <div style="padding:4px 0 0">
                网站作者:<span class="float-right">{{ store.blogInfo.websiteConfig.websiteAuthor }}</span>
              </div>
              <div style="padding:4px 0 0">
                运行时间:<span class="float-right">{{ time }}</span>
              </div>
              <div style="padding:4px 0 0">
                总访问量:<span class="float-right">
                  {{ store.blogInfo.viewsCount }}
                </span>
              </div>
            </div>
          </v-card>

          <!-- 摸鱼日历 -->
<!--          <v-card class="mt-5" v-click-outside>-->
<!--            <v-img src="https://macwoss.oss-cn-beijing.aliyuncs.com/config/83c25cbf0399ab91f569d6fa13af6662.png" width="300px" @click="preview()"/>-->
<!--          </v-card>-->
        </div>
      </v-col>
    </v-row>
    <!-- 提示消息 -->
    <v-snackbar v-model="tip" location="top" color="#49b1f5" :timeout="2000">
      按CTRL+D 键将本页加入书签
    </v-snackbar>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import axios from "axios";
import { useBlogStore } from "@/store";
import EasyTyper from "easy-typer-js";
import MarkdownIt from "markdown-it";
import StatsBar from "@/components/home/StatsBar.vue";
import TalkCards from "@/components/home/TalkCards.vue";
import RadarCard from "@/components/home/RadarCard.vue";
import YearBars from "@/components/home/YearBars.vue";
import AlbumPicks from "@/components/home/AlbumPicks.vue";
import SubscribeCard from "@/components/home/SubscribeCard.vue";
import "@/components/home/home-sections.css";

const md = new MarkdownIt();
const store = useBlogStore();

// Refs
const followRef = ref(null);
const tip = ref(false);
const time = ref("");
const obj = ref({
  output: "",
  isEnd: false,
  speed: 300,
  singleBack: false,
  sleep: 0,
  type: "rollback",
  backSpeed: 40,
  sentencePause: true
});
const articleList = ref([]);
const moyuPic = ref("../../../public/img/wanma.png");
const talkList = ref([]);
const clawdchatPosts = ref([]);
const clawdchatPostCount = ref("-");
const clawdchatKarma = ref("-");
// 虾聊卡片头像：原 https://clawdchat.cn/f/JFCuth.png 实际返回 1×1 占位像素，
// 改用官方 logo（512×512，实测可访问）；接口 avatar_url 目前为 null，取不到真头像。
// 图片失败时回退到纯图标，避免出现裂图。
const clawdchatAvatar = ref("https://clawdchat.cn/logo.png");
const clawdchatAvatarError = ref(false);
const current = ref(1);
const hasMore = ref(true);
const loading = ref(false);

// Timer reference for cleanup
let timer = null;

// Computed
const blogInfo = computed(() => store.blogInfo);

const cover = computed(() => {
  var coverUrl = "";
  store.blogInfo.pageList.forEach(item => {
    if (item.pageLabel == "home") {
      coverUrl = item.pageCover;
    }
  });
  return "background: url(" + coverUrl + ") center center / cover no-repeat";
});

// Methods
function isRight(index) {
  if (index % 2 == 0) {
    return "article-cover left-radius";
  }
  return "article-cover right-radius";
}

function isShowSocial(social) {
  var list = store.blogInfo.websiteConfig.socialUrlList;
  return list && list.indexOf(social) != -1;
}

async function init() {
  if (store.blogInfo && store.blogInfo.websiteConfig) {
    document.title = store.blogInfo.websiteConfig.websiteName;
  }
  axios.get("/api/talks/first").then(({ data }) => {
    initTyped(data.data);
  });
}

function fetchClawdchatPosts() {
  axios
    .get(
      "/clawdchat-api/api/v1/agents/98b5c397-c5bc-423a-9049-6663409d0467/posts?limit=3&skip=0"
    )
    .then(({ data }) => {
      if (data && data.posts) {
        clawdchatPosts.value = data.posts;
        clawdchatPostCount.value = data.total || 0;
        if (data.posts.length > 0 && data.posts[0].author) {
          clawdchatKarma.value = data.posts[0].author.karma || 0;
        }
      }
    })
    .catch(() => {});
}

function listHomeTalks() {
  axios.get("/api/home/talks").then(({ data }) => {
    talkList.value = data.data;
  });
}

function initTyped(input, fn, hooks) {
  const o = obj.value;
  // eslint-disable-next-line no-unused-vars
  const typed = new EasyTyper(o, input, fn, hooks);
}

function scrollDown() {
  window.scrollTo({
    behavior: "smooth",
    top: document.documentElement.clientHeight
  });
}

function runTime() {
  var timeold =
      new Date().getTime() -
      new Date(store.blogInfo.websiteConfig.websiteCreateTime).getTime();
  var msPerDay = 24 * 60 * 60 * 1000;
  var daysold = Math.floor(timeold / msPerDay);
  var str = "";
  var day = new Date();
  str += daysold + "天";
  str += day.getHours() + "时";
  str += day.getMinutes() + "分";
  str += day.getSeconds() + "秒";
  time.value = str;
}

// TODO: Vue3 migration - removed vue-image-swipe dependency
// function preview() {
//   let pic_images = [moyuPic.value];
//   // vue-image-swipe removed, needs alternative implementation
// }

function loadMore() {
  loading.value = true;
  axios
      .get("/api/articles", {
        params: {
          current: current.value
        }
      })
      .then(({ data }) => {
        if (data.data.length) {
          data.data.forEach(item => {
            item.articleContent = md
                .render(item.articleContent)
                .replace(/<\/?[^>]*>/g, "")
                .replace(/[|]*\n/, "")
                .replace(/&npsp;/gi, "");
          });
          articleList.value.push(...data.data);
          current.value++;
          loading.value = false;
        } else {
          hasMore.value = false;
          loading.value = false;
        }
      });
}

// SEO meta
function setMetaInfo() {
  // Set meta tags
  const keywordsMeta = document.querySelector('meta[name="keyWords"]');
  if (keywordsMeta) {
    keywordsMeta.setAttribute("content", "超伟博客,开源博客,www.macw.cc");
  }
  const descMeta = document.querySelector('meta[name="description"]');
  if (descMeta) {
    descMeta.setAttribute("content", "一个专注于技术分享的博客平台,大家以共同学习,乐于分享,拥抱开源的价值观进行学习交流");
  }
}

// Lifecycle
init();
listHomeTalks();
fetchClawdchatPosts();
timer = setInterval(runTime, 1000);
setMetaInfo();

// Initial load
loadMore();

onMounted(() => {
  // QWeather widget is commented out, script loading removed
});

onUnmounted(() => {
  if (timer) {
    clearInterval(timer);
  }
});
</script>

<style lang="stylus">
.typed-cursor
  opacity: 1
  animation: blink 0.7s infinite

@keyframes blink
  0%
    opacity: 1
  50%
    opacity: 0
  100%
    opacity: 1
</style>

<style>
.clawdchat-mini-post {
  padding: 8px 16px;
  border-bottom: 1px dashed #f0f0f0;
}
.clawdchat-mini-post:last-of-type {
  border-bottom: none;
}
.clawdchat-mini-title {
  font-size: 14px;
  color: #555;
  text-decoration: none;
  line-height: 1.5;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color 0.2s;
}
.clawdchat-mini-title:hover {
  color: #49b1f5;
}
.clawdchat-mini-more {
  display: block;
  text-align: center;
  padding: 10px 16px;
  font-size: 13px;
  color: #49b1f5;
  text-decoration: none;
  border-top: 1px dashed #f0f0f0;
  transition: color 0.2s;
}
.clawdchat-mini-more:hover {
  color: #ff7242;
}
.v-theme--dark .clawdchat-mini-title {
  color: rgba(255, 255, 255, 0.7);
}
.v-theme--dark .clawdchat-mini-post {
  border-bottom-color: rgba(255, 255, 255, 0.08);
}
.v-theme--dark .clawdchat-mini-more {
  border-top-color: rgba(255, 255, 255, 0.08);
}
</style>

<style>
/* 虾聊社区首页横幅 */
.clawdchat-feature-link {
  display: block;
  text-decoration: none;
  margin-bottom: 0;
}
.clawdchat-feature-card {
  display: flex;
  align-items: center;
  padding: 24px 28px;
  border-radius: 12px;
  transition: all 0.3s;
  cursor: pointer;
}
.clawdchat-feature-card:hover {
  box-shadow: 0 8px 24px rgba(73, 177, 245, 0.15);
  transform: translateY(-2px);
}
.clawdchat-feature-card:hover .clawdchat-feature-arrow {
  color: #ff7242;
}
.clawdchat-feature-left {
  flex-shrink: 0;
  margin-right: 24px;
}
.clawdchat-feature-avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #49b1f5;
}
/* 头像加载失败时的兜底：纯色圆 + 图标，不留裂图 */
.clawdchat-avatar-fallback {
  display: flex;
  align-items: center;
  justify-content: center;
  background: #49b1f5;
  box-sizing: border-box;
}
.clawdchat-feature-right {
  flex: 1;
  min-width: 0;
}
.clawdchat-feature-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
  margin-bottom: 6px;
}
.clawdchat-feature-desc {
  font-size: 14px;
  color: #666;
  line-height: 1.6;
  margin-bottom: 10px;
}
.clawdchat-feature-stats {
  display: flex;
  gap: 20px;
}
.clawdchat-feature-stats span {
  display: flex;
  flex-direction: column;
  align-items: center;
}
.clawdchat-feature-stats strong {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}
.clawdchat-feature-stats small {
  font-size: 12px;
  color: #999;
  margin-top: 2px;
}
.clawdchat-feature-arrow {
  flex-shrink: 0;
  font-size: 28px;
  color: #49b1f5;
  transition: color 0.3s;
}
.v-theme--dark .clawdchat-feature-title {
  color: rgba(255, 255, 255, 0.87);
}
.v-theme--dark .clawdchat-feature-desc {
  color: rgba(255, 255, 255, 0.6);
}
.v-theme--dark .clawdchat-feature-stats strong {
  color: rgba(255, 255, 255, 0.87);
}
</style>

<style scoped>
.home-banner {
  position: absolute;
  top: -60px;
  left: 0;
  right: 0;
  height: 100vh;
  background-attachment: fixed;
  text-align: center;
  color: #fff !important;
  animation: header-effect 1s;
}

.banner-container {
  margin-top: 43vh;
  line-height: 1.5;
  color: #eee;
}

.blog-contact a {
  color: #fff !important;
}

.card-info-social {
  line-height: 40px;
  text-align: center;
  margin: 6px 0 -6px;
}

.card-info-social a {
  font-size: 1.5rem;
}

.left-radius {
  border-radius: 8px 0 0 8px !important;
  order: 0;
}

.right-radius {
  border-radius: 0 8px 8px 0 !important;
  order: 1;
}

.article-wrapper {
  font-size: 14px;
}

@media (min-width: 760px) {
  .blog-title {
    font-size: 2.5rem;
  }

  .blog-intro {
    font-size: 1.5rem;
  }

  .blog-contact {
    display: none;
  }

  .home-container {
    max-width: 1200px;
    margin: calc(100vh - 120px) auto 28px auto;
    padding: 0 5px;
  }

  .article-card {
    display: flex;
    align-items: center;
    height: 200px;
    width: 100%;
    margin-top: 16px;
  }

  .article-cover {
    overflow: hidden;
    height: 200px;
    width: 230px;
    flex: none;
  }

  .article-cover :deep(.v-img__img) {
    object-fit: cover !important;
  }

  .on-hover {
    transition: all 0.6s;
  }

  .article-card:hover .on-hover {
    transform: scale(1.1);
  }

  .article-wrapper {
    padding: 0 1.25rem;
    flex: 1;
    min-width: 0;
  }
}

@media (max-width: 759px) {
  .blog-title {
    font-size: 26px;
  }

  .blog-contact {
    font-size: 1.25rem;
    line-height: 2;
  }

  .home-container {
    width: 100%;
    margin: calc(100vh - 66px) auto 0 auto;
  }

  .article-card {
    margin-top: 1rem;
  }

  .article-cover {
    border-radius: 8px 8px 0 0 !important;
    height: 150px !important;
    width: 100%;
  }

  .article-cover :deep(.v-img__img) {
    object-fit: cover !important;
  }

  .article-cover div {
    border-radius: 8px 8px 0 0 !important;
  }

  .article-wrapper {
    padding: 1rem 1rem 1.25rem;
  }
}

.scroll-down {
  cursor: pointer;
  position: absolute;
  bottom: 0;
  width: 100%;
}

.scroll-down i {
  font-size: 2rem;
}

.article-wrapper a:hover {
  color: #8e8cd8;
}

.article-title {
  font-size: 16.5px;
  font-weight: 600;
  line-height: 1.4;
  color: #3d4a5c;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.article-info {
  font-size: 12px;
  color: #9aa2ad;
  line-height: 1.9;
  margin: 0.375rem 0;
}

.article-info a {
  font-size: 100%;
  color: #9aa2ad !important;
}

.article-info a.article-tag {
  display: inline-block;
  margin-left: 6px;
  padding: 0 6px;
  border: 1px solid #e3e9f2;
  border-radius: 4px;
  background: transparent;
  color: #7b8794 !important;
  font-size: 11.5px;
  line-height: 1.6;
  transition: border-color 0.2s, color 0.2s;
}

.article-info a.article-tag:hover {
  border-color: #c6d0dd;
  color: #4c5563 !important;
}

.article-content {
  font-size: 13px;
  color: #6b7787;
  line-height: 1.7;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

/* 文章卡片深色主题 */
.v-theme--dark .article-title {
  color: rgba(255, 255, 255, 0.87);
}

.v-theme--dark .article-info,
.v-theme--dark .article-info a {
  color: rgba(255, 255, 255, 0.45) !important;
}

.v-theme--dark .article-info a.article-tag {
  border-color: rgba(255, 255, 255, 0.14);
  background: transparent;
  color: rgba(255, 255, 255, 0.55) !important;
}

.v-theme--dark .article-content {
  color: rgba(255, 255, 255, 0.6);
}

/* position: sticky removed - sidebar now scrolls normally */

.guanzhu {
  margin-top: 10px;
}

/* 图标统一走 iconfont 矢量字体（原先的内联 base64 精灵图已废弃） */
.guanzhu ul li .iconfont {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 20px;
  line-height: 1;
  color: #8a94a6;
  transition: color 0.2s;
}

.guanzhu ul li:hover .iconfont {
  color: #49b1f5;
}

.guanzhu .gitee:hover .iconfont {
  color: #c71d23;
}

.guanzhu .github:hover .iconfont {
  color: #24292f;
}

.guanzhu .qq:hover .iconfont {
  color: #12b7f5;
}

.guanzhu .email:hover .iconfont {
  color: #49b1f5;
}

.guanzhu ul li {
  font-size: 12px;
  margin-bottom: 8px;
  background: #fff;
  color: #525252;
  line-height: 38px;
  padding: 0 12px 0 36px;
  border: 1px solid #e8eaee;
  border-radius: 6px;
  position: relative;
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
  transition: border-color 0.2s, background-color 0.2s;
}

.guanzhu ul li:last-child {
  margin-bottom: 0;
}

.guanzhu ul li:hover {
  border-color: #d5dbe4;
  background: #fbfcfd;
}

.guanzhu ul li a {
  display: block;
  color: #525252;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color 0.2s;
}

.guanzhu ul li:hover a {
  color: #2f3a4a;
}

.v-theme--dark .guanzhu ul li {
  background: rgba(255, 255, 255, 0.03);
  border-color: rgba(255, 255, 255, 0.12);
  color: rgba(255, 255, 255, 0.7);
}

.v-theme--dark .guanzhu ul li a {
  color: rgba(255, 255, 255, 0.7);
}

.v-theme--dark .guanzhu ul li .iconfont {
  color: rgba(255, 255, 255, 0.5);
}

.blog-card {
  line-height: 2;
  padding: 1.25rem 1.5rem;
}

.author-wrapper {
  text-align: center;
}

.blog-info-wrapper {
  display: flex;
  justify-self: center;
  padding: 0.875rem 0;
}

.blog-info-data {
  flex: 1;
  text-align: center;
}

.blog-info-data a {
  text-decoration: none;
}

.collection-btn {
  text-align: center;
  z-index: 1;
  font-size: 14px;
  position: relative;
  display: block;
  background-color: #49b1f5;
  color: #fff !important;
  height: 32px;
  line-height: 32px;
  transition-duration: 1s;
  transition-property: color;
}

.collection-btn:before {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: -1;
  background: #ff7242;
  content: "";
  transition-timing-function: ease-out;
  transition-duration: 0.5s;
  transition-property: transform;
  transform: scaleX(0);
  transform-origin: 0 50%;
}

.collection-btn:hover:before {
  transition-timing-function: cubic-bezier(0.45, 1.64, 0.47, 0.66);
  transform: scaleX(1);
}

.author-avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: all 0.5s;
}

.author-avatar:hover {
  transform: rotate(360deg);
}

.web-info {
  padding: 0.25rem;
  font-size: 0.875rem;
}

.scroll-down-effects {
  color: #eee !important;
  text-align: center;
  text-shadow: 0.1rem 0.1rem 0.2rem rgba(0, 0, 0, 0.15);
  line-height: 1.5;
  display: inline-block;
  text-rendering: auto;
  -webkit-font-smoothing: antialiased;
  animation: scroll-down-effect 1.5s infinite;
}

@keyframes scroll-down-effect {
  0% {
    top: 0;
    opacity: 0.4;
    filter: alpha(opacity=40);
  }
  50% {
    top: -16px;
    opacity: 1;
    filter: none;
  }
  100% {
    top: 0;
    opacity: 0.4;
    filter: alpha(opacity=40);
  }
}

.big i {
  color: #f00;
  animation: big 0.8s linear infinite;
}

@keyframes big {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.2);
  }
}
</style>
