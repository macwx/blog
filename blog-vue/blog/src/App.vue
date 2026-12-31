<template>
  <v-app id="app">
    <a class="skip-link" href="#main-content">跳到正文</a>
    <PromoFloatMid
      v-if="blogInfo.websiteConfig && Number(blogInfo.websiteConfig.isAdvert) === 1"
    />
    <TopNavBar />
    <SideNavBar />
    <v-main id="main-content">
      <router-view :key="$route.fullPath" />
    </v-main>
    <div v-if="adEnabled" class="site-footer-ad">
      <div class="wrap">
        <div class="site-footer-ad-inner">
          <PromoBox layout="strip" :interval="8000" />
        </div>
      </div>
    </div>
    <Footer />
    <BackTop />
    <ImageLightbox />
    <SearchModel />
    <LoginModel />
    <RegisterModel />
    <ForgetModel />
    <EmailModel />
    <Player v-if="blogInfo.websiteConfig && Number(blogInfo.websiteConfig.isMusicPlayer) === 1" />
    <ChatRoom v-if="blogInfo.websiteConfig && Number(blogInfo.websiteConfig.isChatRoom) === 1" />
  </v-app>
</template>

<script setup>
import { computed, onMounted } from "vue";
import axios from "axios";
import { useBlogStore } from "@/store";
import { useThemeMode } from "@/composables/useThemeMode";
import TopNavBar from "./components/layout/TopNavBar.vue";
import SideNavBar from "./components/layout/SideNavBar.vue";
import Footer from "./components/layout/Footer.vue";
import BackTop from "./components/BackTop.vue";
import ImageLightbox from "./components/ImageLightbox.vue";
import SearchModel from "./components/model/SearchModel.vue";
import LoginModel from "./components/model/LoginModel.vue";
import RegisterModel from "./components/model/RegisterModel.vue";
import ForgetModel from "./components/model/ForgetModel.vue";
import EmailModel from "./components/model/EmailModel.vue";
import Player from "./components/zw-player/player.vue";
import ChatRoom from "./components/ChatRoom.vue";
import PromoFloatMid from "./components/PromoFloatMid.vue";
import PromoBox from "./components/PromoBox.vue";
import { useAdEnabled } from "@/composables/useAdEnabled";

const store = useBlogStore();
useThemeMode();
const { adEnabled } = useAdEnabled();

const blogInfo = computed(() => store.blogInfo);

onMounted(() => {
  axios.get("/api/").then(({ data }) => {
    if (data && data.data) store.checkBlogInfo(data.data);
  });
  axios.post("/api/report").catch(() => {});
});
</script>

<style scoped>
.site-footer-ad {
  padding: 8px 0 36px;
}
.site-footer-ad-inner {
  max-width: 980px;
  margin: 0 auto;
}
</style>
