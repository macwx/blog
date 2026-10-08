<template>
  <div id="floating-image" v-if="advertImg && !dismissed">
    <a
      v-if="advertUrl"
      :href="advertUrl"
      target="_blank"
      rel="noopener noreferrer"
    >
      <img :src="advertImg" alt="广告" id="floating-img" />
    </a>
    <img v-else :src="advertImg" alt="广告" id="floating-img" />
    <span id="close-btn" @click="closeImage">❌</span>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { useBlogStore } from "@/store";

const store = useBlogStore();

const config = computed(() => store.blogInfo.websiteConfig || {});
const advertImg = computed(() => config.value.advertImg);
const advertUrl = computed(() => config.value.advertUrl || "");
// 同一会话内关闭后不再弹出；广告图片更换后视为新广告重新展示
const dismissed = ref(
  sessionStorage.getItem(`advertDismissed:${advertImg.value}`) === "1"
);

function closeImage() {
  dismissed.value = true;
  sessionStorage.setItem(`advertDismissed:${advertImg.value}`, "1");
}
</script>

<style scoped>
/* 悬浮图片的样式 */
#floating-image {
  position: fixed;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 9999;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: slide-up-down 3s ease-in-out infinite; /* 缓慢上下滑动效果 */
}

/* 图片样式 */
#floating-img {
  width: 250px;
  height: auto;
  border-radius: 5px;
}

/* 关闭按钮样式 */
#close-btn {
  position: absolute;
  top: 0;
  right: 0;
  font-size: 20px;
  background-color: rgba(255, 255, 255, 0.6);
  border-radius: 50%;
  cursor: pointer;
  padding: 5px;
}

/* 定义上下滑动的动画 */
@keyframes slide-up-down {
  0% {
    transform: translateY(-50%) translateY(0);
  }
  50% {
    transform: translateY(-50%) translateY(-10px); /* 向上滑动 */
  }
  100% {
    transform: translateY(-50%) translateY(0); /* 恢复原位 */
  }
}
</style>
