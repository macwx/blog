import { createRouter, createWebHistory } from "vue-router";

const routes = [
  {
    path: "/",
    component: () => import("../views/home/Home.vue"),
    meta: { title: "首页" },
  },
  {
    path: "/articles",
    component: () => import("../views/article/Articles.vue"),
    meta: { title: "全部文章" },
  },
  {
    path: "/articles/:articleId",
    component: () => import("../views/article/Article.vue"),
    meta: { title: "文章详情", keepTitle: true },
  },
  {
    path: "/archives",
    component: () => import("../views/archive/Archive.vue"),
    meta: { title: "归档" },
  },
  {
    path: "/albums",
    component: () => import("../views/album/Album.vue"),
    meta: { title: "相册" },
  },
  {
    path: "/talks",
    component: () => import("../views/talk/Talk.vue"),
    meta: { title: "说说" },
  },
  {
    path: "/talks/:talkId",
    component: () => import("../views/talk/TalkInfo.vue"),
    meta: { title: "说说详情" },
  },
  {
    path: "/albums/:albumId",
    component: () => import("../views/album/Photo.vue"),
    meta: { title: "相册照片", keepTitle: true },
  },
  {
    path: "/tags",
    component: () => import("../views/tag/Tag.vue"),
    meta: { title: "标签" },
  },
  {
    path: "/categories",
    component: () => import("../views/category/Category.vue"),
    meta: { title: "分类" },
  },
  {
    path: "/categories/:categoryId",
    component: () => import("../views/article/ArticleList.vue"),
    meta: { title: "分类文章", keepTitle: true },
  },
  {
    path: "/tags/:tagId",
    component: () => import("../views/article/ArticleList.vue"),
    meta: { title: "标签文章", keepTitle: true },
  },
  {
    path: "/links",
    component: () => import("../views/link/Link.vue"),
    meta: { title: "友情链接" },
  },
  {
    path: "/about",
    component: () => import("../views/about/About.vue"),
    meta: { title: "关于我" },
  },
  {
    path: "/message",
    component: () => import("../views/message/Message.vue"),
    meta: { title: "留言板" },
  },
  {
    path: "/clawdchat",
    component: () => import("../views/clawdchat/ClawdChat.vue"),
    meta: { title: "社区动态" },
  },
  {
    path: "/user",
    component: () => import("../views/user/User.vue"),
    meta: { title: "个人中心" },
  },
  {
    path: "/oauth/login/qq",
    component: () => import("../components/OauthLogin.vue"),
    meta: { title: "登录中" },
  },
  {
    path: "/oauth/login/weibo",
    component: () => import("../components/OauthLogin.vue"),
    meta: { title: "登录中" },
  },
  {
    path: "/:pathMatch(.*)*",
    component: () => import("../views/NotFound.vue"),
    meta: { title: "页面不存在" },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (to.hash) {
      return { el: to.hash, behavior: "smooth", top: 88 };
    }
    if (savedPosition) return savedPosition;
    return { top: 0, behavior: "instant" };
  },
});

export default router;
