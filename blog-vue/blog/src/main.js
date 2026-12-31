import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import { createPinia } from "pinia";
import piniaPluginPersistedstate from "pinia-plugin-persistedstate";
import vuetify from "./plugins/vuetify";
import axios from "axios";
import dayjs from "dayjs";
import NProgress from "nprogress";
import "nprogress/nprogress.css";
import "./assets/css/animate-lite.css";
import "./assets/css/index.css";
import "./assets/css/iconfont.css";
import "./assets/css/markdown.css";
import "./assets/css/vue-social-share/client.css";
import "highlight.js/styles/atom-one-dark.min.css";
import "./assets/css/theme-overrides.css";

const app = createApp(App);

const pinia = createPinia();
pinia.use(piniaPluginPersistedstate);
app.use(pinia);
app.use(router);
app.use(vuetify);

app.config.globalProperties.$axios = axios;
app.config.globalProperties.$dayjs = dayjs;
app.config.globalProperties.$filters = {
  date(value) {
    return value ? dayjs(value).format("YYYY-MM-DD") : "";
  },
  year(value) {
    return value ? dayjs(value).format("YYYY") : new Date().getFullYear();
  },
  hour(value) {
    return value ? dayjs(value).format("HH:mm:ss") : "";
  },
  time(value) {
    return value ? dayjs(value).format("YYYY-MM-DD HH:mm:ss") : "";
  },
  num(value) {
    const n = Number(value) || 0;
    if (n >= 10000) return (n / 10000).toFixed(1) + "w";
    if (n >= 1000) return (n / 1000).toFixed(1) + "k";
    return String(n);
  },
};

import Toast from "./components/toast/index";
app.use(Toast);

router.beforeEach((to, from, next) => {
  NProgress.start();
  next();
});

router.afterEach((to) => {
  if (to.meta.title) {
    document.title = to.meta.title === "首页"
      ? "千里博客 · 把复杂的技术，讲成明白话"
      : `${to.meta.title} - 千里博客`;
  } else if (!to.meta.keepTitle) {
    document.title = "千里博客";
  }
  NProgress.done();
});

axios.interceptors.response.use(
  (response) => {
    switch (response.data.code) {
      case 50000:
        app.config.globalProperties.$toast({ type: "error", message: "系统异常" });
    }
    return response;
  },
  (error) => Promise.reject(error)
);

app.mount("#app");
