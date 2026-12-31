<template>
  <Teleport to="body">
    <Transition name="lb-fade">
      <div
        v-if="state.visible"
        class="lb-backdrop"
        role="dialog"
        aria-modal="true"
        aria-label="图片预览"
        @click.self="close"
      >
        <button class="lb-btn lb-close" type="button" aria-label="关闭预览" @click="close">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
        <button
          v-if="state.images.length > 1"
          class="lb-btn lb-prev"
          type="button"
          aria-label="上一张"
          @click.stop="prev"
        >
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
        </button>
        <img :src="state.images[state.index]" class="lb-img" alt="预览图片" @click.stop />
        <button
          v-if="state.images.length > 1"
          class="lb-btn lb-next"
          type="button"
          aria-label="下一张"
          @click.stop="next"
        >
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6"/></svg>
        </button>
        <div class="lb-foot">
          <span v-if="state.images.length > 1">{{ state.index + 1 }} / {{ state.images.length }}</span>
          <a :href="state.images[state.index]" target="_blank" rel="noopener noreferrer" @click.stop>查看原图 ↗</a>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { watch, onUnmounted } from "vue";
import { useImagePreview } from "@/composables/useImagePreview";

const { state, close, next, prev } = useImagePreview();

function onKeydown(e) {
  if (!state.visible) return;
  if (e.key === "Escape") close();
  if (e.key === "ArrowRight") next();
  if (e.key === "ArrowLeft") prev();
}

watch(
  () => state.visible,
  (val) => {
    document.body.style.overflow = val ? "hidden" : "";
  }
);

window.addEventListener("keydown", onKeydown);
onUnmounted(() => {
  window.removeEventListener("keydown", onKeydown);
  document.body.style.overflow = "";
});
</script>

<style scoped>
.lb-backdrop {
  position: fixed;
  inset: 0;
  z-index: 4000;
  background: rgba(10, 10, 12, 0.88);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 56px 24px 72px;
}
.lb-img {
  max-width: min(1200px, 92vw);
  max-height: calc(100vh - 140px);
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: 8px;
  box-shadow: 0 24px 80px rgba(0, 0, 0, 0.45);
}
.lb-btn {
  position: fixed;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: rgba(24, 24, 28, 0.72);
  color: #fff;
  display: grid;
  place-items: center;
  cursor: pointer;
  z-index: 2;
  transition: background 0.2s ease, transform 0.2s ease;
}
.lb-btn:hover {
  background: rgba(255, 122, 69, 0.9);
}
.lb-close { top: 20px; right: 24px; }
.lb-prev { left: 20px; top: 50%; transform: translateY(-50%); }
.lb-next { right: 20px; top: 50%; transform: translateY(-50%); }
.lb-foot {
  position: fixed;
  bottom: 22px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 24px;
  color: rgba(255, 255, 255, 0.85);
  font-size: 13px;
}
.lb-foot a {
  color: #ff9b78 !important;
  text-decoration: none;
}
.lb-fade-enter-active, .lb-fade-leave-active { transition: opacity 0.2s ease; }
.lb-fade-enter-from, .lb-fade-leave-to { opacity: 0; }
</style>
