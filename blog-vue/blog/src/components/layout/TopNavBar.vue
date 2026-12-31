<template>
  <header class="site-header" :class="{ scrolled }">
    <div class="wrap header-inner">
      <router-link to="/" class="brand" aria-label="返回首页">
        <span class="brand-mark" aria-hidden="true">{{ brandMark }}</span>
        <span class="brand-name">{{ websiteName }}</span>
        <span class="brand-domain">{{ domainText }}</span>
      </router-link>

      <nav class="nav-desktop" aria-label="主导航">
        <router-link
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          class="nav-link"
          :class="{ active: isActive(item.to) }"
        >{{ item.label }}</router-link>

        <div
          ref="moreRef"
          class="nav-more"
          @mouseenter="moreOpen = true"
          @mouseleave="moreOpen = false"
        >
          <button
            type="button"
            class="nav-link nav-more-btn"
            :class="{ active: isMoreActive }"
            :aria-expanded="moreOpen"
            aria-haspopup="true"
            @click="moreOpen = !moreOpen"
          >
            更多
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>
          </button>
          <Transition name="dd-fade">
            <div v-show="moreOpen" class="more-dropdown" @click="moreOpen = false">
              <router-link to="/message" class="dd-item">留言板</router-link>
              <router-link to="/clawdchat" class="dd-item">虾聊社区</router-link>
              <div class="dd-sep" role="separator"></div>
              <a href="https://yun.macw.cc/" target="_blank" rel="noopener noreferrer" class="dd-item">File 网盘 <span class="ext">↗</span></a>
            </div>
          </Transition>
        </div>
      </nav>

      <div class="header-actions">
        <button class="icon-btn" type="button" aria-label="搜索文章" title="搜索" @click="openSearch">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4.5 4.5"/></svg>
        </button>
        <button
          class="icon-btn"
          type="button"
          :aria-label="isDark ? '切换为浅色模式' : '切换为深色模式'"
          :title="isDark ? '切换为浅色模式' : '切换为深色模式'"
          @click="toggleTheme"
        >
          <svg v-if="!isDark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>
          <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>
        </button>

        <template v-if="!store.userId">
          <button type="button" class="login-pill" @click="openLogin">登录</button>
        </template>
        <div v-else class="user-menu-wrap" ref="userMenuRef" @mouseenter="userMenuOpen = true" @mouseleave="userMenuOpen = false">
          <button
            type="button"
            class="user-avatar-btn"
            :aria-expanded="userMenuOpen"
            aria-label="用户菜单"
            @click="userMenuOpen = !userMenuOpen"
          >
            <img :src="store.avatar || blogInfo.websiteConfig.websiteAvatar" alt="用户头像" />
          </button>
          <Transition name="dd-fade">
            <div v-show="userMenuOpen" class="more-dropdown user-dropdown" @click="userMenuOpen = false">
              <router-link to="/user" class="dd-item">个人中心</router-link>
              <button type="button" class="dd-item dd-btn" @click.stop="logout">退出登录</button>
            </div>
          </Transition>
        </div>

        <button
          class="icon-btn menu-btn"
          type="button"
          :aria-label="store.drawer ? '关闭菜单' : '打开菜单'"
          :aria-expanded="store.drawer"
          @click="store.drawer = !store.drawer"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
        </button>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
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

const scrolled = ref(false);
const moreOpen = ref(false);
const userMenuOpen = ref(false);
const moreRef = ref(null);
const userMenuRef = ref(null);

const navItems = [
  { label: "首页", to: "/" },
  { label: "文章", to: "/articles" },
  { label: "归档", to: "/archives" },
  { label: "分类", to: "/categories" },
  { label: "标签", to: "/tags" },
  { label: "说说", to: "/talks" },
  { label: "相册", to: "/albums" },
  { label: "友链", to: "/links" },
  { label: "关于", to: "/about" },
];

const blogInfo = computed(() => store.blogInfo);
const websiteConfig = computed(() => blogInfo.value.websiteConfig || {});
const websiteName = computed(() => websiteConfig.value.websiteName || "千里博客");
const brandMark = computed(() => websiteName.value.slice(0, 1) || "千");
const domainText = computed(() => {
  try {
    const u = websiteConfig.value.websiteAddress || "https://www.macw.cc";
    return new URL(u).hostname.replace(/^www\./, "");
  } catch (e) {
    return "macw.cc";
  }
});

const isMoreActive = computed(() => ["/message", "/clawdchat"].includes(route.path));

function isActive(to) {
  if (to === "/") return route.path === "/";
  return route.path === to || route.path.startsWith(to + "/");
}

function openSearch() {
  store.searchFlag = true;
}

function openLogin() {
  store.loginFlag = true;
}

function logout() {
  userMenuOpen.value = false;
  axios.get("/api/logout").then(({ data }) => {
    if (data.flag) {
      store.logout();
      toast({ type: "success", message: "注销成功" });
      if (route.path === "/user") router.push("/");
    } else {
      toast({ type: "error", message: data.message });
    }
  }).catch(() => {
    toast({ type: "error", message: "注销失败，请稍后重试" });
  });
}

function onScroll() {
  scrolled.value = window.scrollY > 8;
}

function onDocClick(e) {
  if (moreRef.value && !moreRef.value.contains(e.target)) moreOpen.value = false;
  if (userMenuRef.value && !userMenuRef.value.contains(e.target)) userMenuOpen.value = false;
}

function onKeydown(e) {
  if (e.key === "Escape") {
    moreOpen.value = false;
    userMenuOpen.value = false;
  }
}

onMounted(() => {
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("click", onDocClick);
  document.addEventListener("keydown", onKeydown);
});

onUnmounted(() => {
  window.removeEventListener("scroll", onScroll);
  document.removeEventListener("click", onDocClick);
  document.removeEventListener("keydown", onKeydown);
});
</script>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 900;
  background: rgba(247, 246, 242, 0.88);
  background: color-mix(in srgb, var(--bg) 86%, transparent);
  -webkit-backdrop-filter: saturate(150%) blur(14px);
  backdrop-filter: saturate(150%) blur(14px);
  border-bottom: 1px solid transparent;
  transition: border-color .3s ease, background-color .3s ease;
}
.site-header.scrolled { border-bottom-color: var(--line); }

.header-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: var(--header-h);
}

.brand { display: inline-flex; align-items: center; gap: 10px; min-width: 0; flex: none; }
.brand-mark {
  width: 34px;
  height: 34px;
  border-radius: 9px;
  background: var(--ink);
  color: var(--bg);
  display: grid;
  place-items: center;
  font-weight: 800;
  font-size: 16px;
  line-height: 1;
  flex: none;
  transition: transform .3s var(--ease);
}
.brand:hover .brand-mark { transform: rotate(-6deg); }
.brand-name { font-weight: 800; font-size: 16.5px; letter-spacing: .01em; white-space: nowrap; }
.brand-domain { font-family: var(--font-mono); font-size: 11.5px; color: var(--muted); letter-spacing: .04em; white-space: nowrap; }

.nav-desktop { display: flex; align-items: center; gap: clamp(14px, 1.7vw, 26px); }
.nav-link {
  position: relative;
  padding: 8px 0;
  font-size: 14.5px;
  color: var(--ink-soft);
  transition: color .2s ease;
  white-space: nowrap;
  background: none;
  border: 0;
  cursor: pointer;
}
.nav-link::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 2px;
  height: 2px;
  background: var(--accent);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform .28s var(--ease);
}
.nav-link:hover, .nav-link.active { color: var(--ink); }
.nav-link:hover::after, .nav-link.active::after { transform: scaleX(1); }
.nav-link.active { font-weight: 600; }
.nav-more-btn { display: inline-flex; align-items: center; gap: 4px; }

.nav-more, .user-menu-wrap { position: relative; }
.more-dropdown {
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  min-width: 168px;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 6px;
  box-shadow: 0 14px 40px rgba(15, 15, 15, 0.10);
  z-index: 1000;
}
.more-dropdown::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: -10px;
  height: 10px;
}
.dd-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 9px 12px;
  border-radius: 8px;
  font-size: 13.5px;
  color: var(--ink-soft);
  text-align: left;
}
.dd-item:hover { background: var(--surface-soft); color: var(--accent); }
.dd-sep { height: 1px; background: var(--line); margin: 5px 8px; }
.ext { color: var(--muted); font-size: 12px; }
.dd-btn { cursor: pointer; border: 0; background: none; }

.header-actions { display: flex; align-items: center; gap: 4px; flex: none; }
.icon-btn {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: var(--ink-soft);
  cursor: pointer;
  transition: background-color .2s ease, color .2s ease;
}
.icon-btn:hover { background: var(--surface); color: var(--ink); }
.icon-btn svg { width: 19px; height: 19px; }

.login-pill {
  margin-left: 4px;
  height: 36px;
  padding: 0 15px;
  border-radius: 999px;
  border: 1px solid var(--line-strong);
  background: var(--surface);
  color: var(--ink);
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all .2s ease;
}
.login-pill:hover { border-color: var(--accent); color: var(--accent); }

.user-avatar-btn {
  margin-left: 4px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  padding: 2px;
  border: 1px solid var(--line-strong);
  background: var(--surface);
  overflow: hidden;
  cursor: pointer;
}
.user-avatar-btn img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; }

.menu-btn { display: none; }

.dd-fade-enter-active, .dd-fade-leave-active { transition: opacity .18s ease, transform .18s ease; }
.dd-fade-enter-from, .dd-fade-leave-to { opacity: 0; transform: translateY(-4px); }

@media (max-width: 1240px) {
  .brand-domain { display: none; }
}

@media (max-width: 1060px) {
  .nav-desktop { display: none; }
  .menu-btn { display: grid; }
  .brand-domain { display: inline; }
}

@media (max-width: 640px) {
  .brand-domain { display: none; }
  .brand-name { font-size: 15.5px; }
  .login-pill { padding: 0 12px; height: 34px; font-size: 13px; }
  .icon-btn { width: 38px; height: 38px; }
}
</style>
