<template>
  <div>
    <section class="page-hero">
      <div class="wrap page-hero-inner">
        <p class="kicker">USER PROFILE</p>
        <h1 class="page-title">个人中心</h1>
        <p class="page-desc">管理你的头像、昵称、个人网站与邮箱绑定信息。</p>
      </div>
    </section>

    <div class="wrap page-body page-narrow">
      <div v-if="!store.userId" class="login-prompt surface-card">
        <p class="kicker">SIGN IN REQUIRED</p>
        <h2 class="prompt-title">登录后管理个人资料</h2>
        <p class="prompt-desc">当前尚未登录。登录后可以修改昵称、头像、个人网站并绑定邮箱，在评论区显示你的专属身份。</p>
        <div class="prompt-actions">
          <button type="button" class="btn btn-primary" @click="store.loginFlag = true">立即登录</button>
          <button type="button" class="btn btn-ghost" @click="store.registerFlag = true">注册账号</button>
        </div>
      </div>

      <div v-else class="profile-form surface-card">
        <h2 class="form-section-title">基本信息</h2>
        <div class="form-layout">
          <div class="avatar-col">
            <button type="button" class="avatar-btn" title="点击更换头像" @click="triggerFileInput">
              <img :src="store.avatar" alt="头像" />
              <span class="avatar-mask">{{ uploading ? '上传中…' : '更换头像' }}</span>
            </button>
            <input ref="fileInput" type="file" accept="image/*" style="display: none" @change="uploadAvatar" />
            <p class="avatar-hint">点击头像上传新图片</p>
          </div>

          <div class="fields-col">
            <div class="field-group">
              <label class="field-label" for="u-nick">昵称</label>
              <input id="u-nick" v-model="userInfo.nickname" class="text-input" type="text" placeholder="请输入您的昵称" />
            </div>
            <div class="field-group">
              <label class="field-label" for="u-site">个人网站</label>
              <input id="u-site" v-model="userInfo.webSite" class="text-input" type="url" placeholder="https://你的网址" />
            </div>
            <div class="field-group">
              <label class="field-label" for="u-intro">简介</label>
              <input id="u-intro" v-model="userInfo.intro" class="text-input" type="text" placeholder="介绍下自己吧" />
            </div>
            <div v-if="loginType != 0" class="field-group">
              <label class="field-label" for="u-email">邮箱</label>
              <div class="email-row">
                <input id="u-email" class="text-input" type="text" :value="email || '请绑定邮箱'" disabled />
                <button type="button" class="btn btn-ghost btn-sm" @click="openEmailModel">
                  {{ email ? '修改绑定' : '绑定邮箱' }}
                </button>
              </div>
            </div>
            <div class="submit-row">
              <button type="button" class="btn btn-primary" :disabled="saving" @click="updataUserInfo">
                {{ saving ? '保存中…' : '保存修改' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import axios from "axios";
import { useBlogStore } from "@/store";
import { useToast } from "@/components/toast/useToast";

const store = useBlogStore();
const toast = useToast();

const fileInput = ref(null);
const uploading = ref(false);
const saving = ref(false);

const userInfo = ref({
  nickname: store.nickname || "",
  intro: store.intro || "",
  webSite: store.webSite || "",
  loginType: store.loginType
});

watch(
  () => store.userId,
  (uid) => {
    if (uid) {
      userInfo.value = {
        nickname: store.nickname || "",
        intro: store.intro || "",
        webSite: store.webSite || "",
        loginType: store.loginType
      };
    }
  }
);

function updataUserInfo() {
  if (saving.value) return;
  saving.value = true;
  axios
    .put("/api/users/info", userInfo.value)
    .then(({ data }) => {
      if (data.flag) {
        store.updateUserInfo(userInfo.value);
        toast({ type: "success", message: "修改成功" });
      } else {
        toast({ type: "error", message: data.message || "修改失败" });
      }
    })
    .catch(() => {
      toast({ type: "error", message: "网络异常，请稍后重试" });
    })
    .finally(() => {
      saving.value = false;
    });
}

function triggerFileInput() {
  if (fileInput.value) fileInput.value.click();
}

function uploadAvatar(event) {
  const file = event.target.files && event.target.files[0];
  if (!file) return;
  const formData = new FormData();
  formData.append("file", file);
  uploading.value = true;
  axios
    .post("/api/users/avatar", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    })
    .then(({ data }) => {
      if (data.flag) {
        store.updateAvatar(data.data);
        toast({ type: "success", message: "上传成功" });
      } else {
        toast({ type: "error", message: data.message || "上传失败" });
      }
    })
    .catch(() => {
      toast({ type: "error", message: "上传失败，请稍后重试" });
    })
    .finally(() => {
      uploading.value = false;
      event.target.value = "";
    });
}

function openEmailModel() {
  store.emailFlag = true;
}

const email = computed(() => store.email);
const loginType = computed(() => store.loginType);
</script>

<style scoped>
.login-prompt { padding: 44px 40px; text-align: center; }
.prompt-title { font-size: 24px; font-weight: 800; color: var(--ink); margin-top: 8px; }
.prompt-desc { max-width: 480px; margin: 12px auto 26px; font-size: 14.5px; color: var(--muted); line-height: 1.8; }
.prompt-actions { display: flex; justify-content: center; gap: 14px; }

.profile-form { padding: 32px 36px 36px; }
.form-section-title { font-size: 20px; font-weight: 700; color: var(--ink); margin-bottom: 26px; }
.form-layout { display: grid; grid-template-columns: 180px minmax(0, 1fr); gap: 40px; align-items: start; }
.avatar-col { text-align: center; }
.avatar-btn { position: relative; width: 140px; height: 140px; padding: 0; border: 1px solid var(--line); border-radius: 50%; overflow: hidden; cursor: pointer; background: var(--surface-soft); display: block; margin: 0 auto; }
.avatar-btn img { width: 100%; height: 100%; object-fit: cover; display: block; }
.avatar-mask { position: absolute; inset: auto 0 0 0; background: rgba(17, 17, 16, 0.72); color: #fff; font-size: 12px; padding: 7px 0; transition: background .2s; }
.avatar-btn:hover .avatar-mask { background: var(--accent); }
.avatar-hint { font-size: 12.5px; color: var(--muted); margin-top: 10px; }

.fields-col { display: flex; flex-direction: column; gap: 20px; min-width: 0; }
.field-group { display: flex; flex-direction: column; gap: 8px; }
.field-label { font-size: 13.5px; font-weight: 600; color: var(--ink); }
.email-row { display: flex; gap: 12px; align-items: center; }
.email-row .text-input { flex: 1; min-width: 0; }
.email-row .btn { flex-shrink: 0; }
.submit-row { padding-top: 6px; }

@media (max-width: 720px) {
  .profile-form { padding: 24px 20px 28px; }
  .form-layout { grid-template-columns: 1fr; gap: 26px; }
}
</style>
