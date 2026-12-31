<template>
  <Teleport to="body">
    <Transition name="drawer-fade">
      <div
        v-if="drawer"
        class="drawer-backdrop"
        @click="closeDrawer"
        aria-hidden="true"
      ></div>
    </Transition>
    <Transition name="drawer-slide">
      <aside v-if="drawer" class="mobile-drawer" role="dialog" aria-modal="true" aria-label="移动端导航菜单">
        <div class="drawer-head">
          <div class="drawer-brand">
            <span class="drawer-mark">{{ brandMark }}</span>
            <div>
              <div class="drawer-title">{{ websiteName }}</div>
              <div class="drawer-sub">{{ websiteAuthor }}</div>
            </div>
          </div>
          <button type="button" class="drawer-close" aria-label="关闭菜单" @click="closeDrawer">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
          </button>
        </div>

        <div class="drawer-stats">
          <router-link to="/archives" class="drawer-stat" @click="closeDrawer">
            <b>{{ blogInfo.articleCount || 0 }}</b><span>文章</span>
          </router-link>
          <router-link to="/categories" class="drawer-stat" @click="closeDrawer">
            <b>{{ blogInfo.categoryCount || 0 }}</b><span>分类</span>
          </router-link>
          <router-link to="/tags" class="drawer-stat" @click="closeDrawer">
            <b>{{ blogInfo.tagCount || 0 }}</b><span>标签</span>
          </router-link>
        </div>

        <nav class="drawer-nav" aria-label="移动端导航">
          <router-link
            v-for="item in allLinks"
            :key="item.to"
            :to="item.to"
            class="drawer-link"
            :class="{ active: route.path === item.to || (item.to !== '/' && route.path.startsWith(item.to + '/')) }"
            @click="closeDrawer"
          >{{ item.label }}</router-link>
        </nav>

        <div class="drawer-section-label">外部服务</div>
        <div class="drawer-nav">
          <a href="https://yun.macw.cc/" target="_blank" rel="noopener noreferrer" class="drawer-link">File 网盘 ↗</a>
          <a href="https://www.macw.cc/rss.xml" target="_blank" rel="noopener noreferrer" class="drawer-link">RSS 订阅 ↗</a>
        </div>

        <div class="drawer-foot">
          <button type="button" class="btn btn-ghost btn-sm" @click="toggleTheme">
            {{ isDark ? "切换浅色模式" : "切换深色模式" }}
          </button>
          <button v-if="!store.userId" type="button" class="btn btn-primary btn-sm" @click="openLogin">登录</button>
          <template v-else>
            <router-link to="/user" class="btn btn-ghost btn-sm" @click="closeDrawer">个人中心</router-link>
            <button type="button" class="btn btn-ghost btn-sm" @click="logout">退出</button>
          </template>
        </div>
      </aside>
    </Transition>
  </Teleport>
</template>

<script setup>
import { computed, watch, onUnmounted } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useBlogStore } from "@/store";
import { useThemeMode } from "@/composables/useThemeMode";
import { useToast } from "@/components/toast/useToast";
import axios from "axios";

const store = useBlogStore();
const router = useRouter();
const route = useRoute();
const toast = useToast();
const { isDark, toggle: toggleTheme } = useThemeMode();

const drawer = computed(() => store.drawer);
const blogInfo = computed(() => store.blogInfo);
const websiteConfig = computed(() => blogInfo.value.websiteConfig || {});
const websiteName = computed(() => websiteConfig.value.websiteName || "千里博客");
const websiteAuthor = computed(() => websiteConfig.value.websiteAuthor || "");
const brandMark = computed(() => websiteName.value.slice(0, 1));

const allLinks = [
  { label: "首页", to: "/" },
  { label: "文章", to: "/articles" },
  { label: "归档", to: "/archives" },
  { label: "分类", to: "/categories" },
  { label: "标签", to: "/tags" },
  { label: "说说", to: "/talks" },
  { label: "相册", to: "/albums" },
  { label: "友链", to: "/links" },
  { label: "关于", to: "/about" },
  { label: "留言板", to: "/message" },
  { label: "虾聊社区", to: "/clawdchat" },
];

function closeDrawer() {
  store.drawer = false;
}

function openLogin() {
  closeDrawer();
  store.loginFlag = true;
}

function logout() {
  closeDrawer();
  axios.get("/api/logout").then(({ data }) => {
    if (data.flag) {
      store.logout();
      toast({ type: "success", message: "注销成功" });
      if (route.path === "/user") router.push("/");
    }
  });
}

function onKeydown(e) {
  if (e.key === "Escape") closeDrawer();
}

watch(drawer, (open) => {
  document.body.style.overflow = open ? "hidden" : "";
  if (open) window.addEventListener("keydown", onKeydown);
  else window.removeEventListener("keydown", onKeydown);
});

watch(() => route.fullPath, () => closeDrawer());

onUnmounted(() => {
  document.body.style.overflow = "";
  window.removeEventListener("keydown", onKeydown);
});
</script>

<style scoped>
.drawer-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(12, 12, 14, 0.48);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  z-index: 1200;
}
.mobile-drawer {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: min(320px, 88vw);
  background: var(--bg);
  color: var(--ink);
  border-left: 1px solid var(--line);
  z-index: 1201;
  overflow-y: auto;
  padding: 20px 20px 28px;
  display: flex;
  flex-direction: column;
}
.drawer-head { display: flex; align-items: center; justify-content: space-between; }
.drawer-brand { display: flex; align-items: center; gap: 12px; }
.drawer-mark {
  width: 36px;
  height: 36px;
  border-radius: 9px;
  background: var(--ink);
  color: var(--bg);
  display: grid;
  place-items: center;
  font-weight: 800;
}
.drawer-title { font-weight: 800; font-size: 16px; }
.drawer-sub { font-size: 12px; color: var(--muted); }
.drawer-close {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink);
  display: grid;
  place-items: center;
  cursor: pointer;
}
.drawer-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin: 22px 0 18px;
}
.drawer-stat {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 10px 6px;
  text-align: center;
}
.drawer-stat b { display: block; font-size: 17px; font-weight: 800; }
.drawer-stat span { font-size: 12px; color: var(--muted); }

.drawer-nav { display: grid; grid-template-columns: repeat(2, 1fr); gap: 6px; margin-bottom: 18px; }
.drawer-link {
  padding: 10px 12px;
  border-radius: 9px;
  font-size: 14px;
  color: var(--ink-soft);
  background: var(--surface);
  border: 1px solid var(--line);
  transition: all .2s ease;
}
.drawer-link:hover, .drawer-link.active { color: var(--accent); border-color: var(--accent); background: var(--accent-soft); }
.drawer-section-label { font-size: 12px; color: var(--muted); margin-bottom: 8px; letter-spacing: .06em; }
.drawer-foot {
  margin-top: auto;
  padding-top: 16px;
  border-top: 1px solid var(--line);
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.drawer-foot .btn { flex: 1; }

.drawer-fade-enter-active, .drawer-fade-leave-active { transition: opacity .25s ease; }
.drawer-fade-enter-from, .drawer-fade-leave-to { opacity: 0; }
.drawer-slide-enter-active, .drawer-slide-leave-active { transition: transform .28s cubic-bezier(.22, .7, .2, 1); }
.drawer-slide-enter-from, .drawer-slide-leave-to { transform: translateX(100%); }
</style>
