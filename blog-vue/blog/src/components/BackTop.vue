<template>
  <Transition name="bt-fade">
    <button
      v-if="visible"
      type="button"
      class="back-top-btn"
      aria-label="返回顶部"
      title="返回顶部"
      @click="backTop"
    >
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
    </button>
  </Transition>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from "vue";

const visible = ref(false);

function backTop() {
  window.scrollTo({ behavior: "smooth", top: 0 });
}

function onScroll() {
  visible.value = window.scrollY > 360;
}

onMounted(() => {
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener("scroll", onScroll);
});
</script>

<style scoped>
.back-top-btn {
  position: fixed;
  right: 20px;
  bottom: 94px;
  z-index: 800;
  width: 44px;
  height: 44px;
  border-radius: 12px;
  border: 1px solid var(--line-strong);
  background: var(--surface);
  color: var(--ink);
  display: grid;
  place-items: center;
  cursor: pointer;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
  transition: border-color .2s ease, color .2s ease;
}
.back-top-btn:hover { border-color: var(--accent); color: var(--accent); }
.bt-fade-enter-active, .bt-fade-leave-active { transition: opacity .2s ease, transform .2s ease; }
.bt-fade-enter-from, .bt-fade-leave-to { opacity: 0; transform: translateY(8px); }
</style>
