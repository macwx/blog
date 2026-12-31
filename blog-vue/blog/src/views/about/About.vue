<template>
  <div>
    <section class="page-hero">
      <div class="wrap page-hero-inner">
        <p class="kicker">ABOUT ME</p>
        <h1 class="page-title">关于我</h1>
        <p class="page-desc">{{ websiteConfig.websiteIntro || '种一棵树最好的时间是十年前，或者现在！' }}</p>
      </div>
    </section>

    <div class="wrap page-body page-narrow">
      <div class="profile-card surface-card">
        <img class="profile-avatar" :src="websiteConfig.websiteAvatar || websiteConfig.userAvatar" alt="博主头像" />
        <div class="profile-info">
          <h2 class="profile-name">{{ websiteConfig.websiteAuthor || websiteConfig.websiteName || '清如许' }}</h2>
          <p class="profile-sign">{{ websiteConfig.websiteIntro }}</p>
          <div class="profile-links">
            <a v-if="websiteConfig.github && isShowSocial('github')" :href="websiteConfig.github" target="_blank" rel="noopener noreferrer" class="social-link">GitHub ↗</a>
            <a v-if="websiteConfig.gitee && isShowSocial('gitee')" :href="websiteConfig.gitee" target="_blank" rel="noopener noreferrer" class="social-link">Gitee ↗</a>
            <router-link to="/message" class="social-link">给我留言 →</router-link>
          </div>
        </div>
      </div>

      <div class="about-card surface-card">
        <div ref="aboutRef" class="about-content markdown-body" v-html="aboutContent"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from "vue";
import Clipboard from "clipboard";
import axios from "axios";
import markdownToHtml from "../../utils/markdown";
import { useBlogStore } from "@/store";
import { useToast } from "@/components/toast/useToast";
import { useImagePreview } from "@/composables/useImagePreview";

const store = useBlogStore();
const toast = useToast();
const preview = useImagePreview();

const aboutRef = ref(null);
const aboutContent = ref("");
let clipboard = null;

const websiteConfig = computed(() => store.blogInfo?.websiteConfig || {});

function isShowSocial(name) {
  const list = websiteConfig.value.socialUrlList;
  return Array.isArray(list) ? list.includes(name) : true;
}

function onContentClick(e) {
  if (e.target && e.target.tagName === "IMG" && aboutRef.value) {
    e.preventDefault();
    const nodes = Array.from(aboutRef.value.querySelectorAll("img"));
    const imgs = nodes.map((img) => img.currentSrc || img.src);
    const idx = nodes.indexOf(e.target);
    preview.open(imgs, Math.max(0, idx));
  }
}

function getAboutContent() {
  axios.get("/api/about").then(({ data }) => {
    aboutContent.value = markdownToHtml(data.data || "");
    nextTick(() => {
      if (!aboutRef.value) return;
      clipboard = new Clipboard(".copy-btn");
      clipboard.on("success", (e) => {
        if (aboutRef.value.contains(e.trigger)) {
          toast({ type: "success", message: "代码复制成功" });
        }
      });
      aboutRef.value.addEventListener("click", onContentClick);
    });
  });
}

onMounted(() => {
  getAboutContent();
});

onUnmounted(() => {
  if (clipboard) clipboard.destroy();
  if (aboutRef.value) aboutRef.value.removeEventListener("click", onContentClick);
});
</script>

<style scoped>
.profile-card { padding: 28px 32px; display: flex; align-items: center; gap: 26px; margin-bottom: 22px; }
.profile-avatar { width: 92px; height: 92px; border-radius: 50%; object-fit: cover; border: 1px solid var(--line); flex-shrink: 0; }
.profile-name { font-size: 24px; font-weight: 800; letter-spacing: -0.02em; color: var(--ink); }
.profile-sign { margin: 8px 0 12px; color: var(--muted); font-size: 14px; line-height: 1.7; }
.profile-links { display: flex; flex-wrap: wrap; gap: 18px; }
.social-link { font-size: 13.5px; font-weight: 600; color: var(--accent); text-decoration: none; }
.social-link:hover { text-decoration: underline; }
.about-card { padding: 32px 38px 36px; }
.about-content { word-break: break-word; line-height: 1.85; }
.about-content :deep(img) { cursor: zoom-in; border-radius: 8px; }

@media (max-width: 640px) {
  .profile-card { flex-direction: column; align-items: flex-start; padding: 24px 20px; }
  .about-card { padding: 22px 20px 28px; }
}
</style>
