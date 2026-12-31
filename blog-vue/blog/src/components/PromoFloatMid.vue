<template>
  <aside v-if="adEnabled && !dismissed" class="promo-mid" aria-label="推广信息">
    <button class="promo-mid__close" type="button" aria-label="关闭推广" @click="close">
      ×
    </button>
    <PromoBox layout="card" compact :interval="7000" :start-index="2" />
  </aside>
</template>

<script setup>
import { ref } from "vue";
import PromoBox from "@/components/PromoBox.vue";
import { useAdEnabled } from "@/composables/useAdEnabled";

const { adEnabled } = useAdEnabled();
const DISMISS_KEY = "promoMidDismissed:v1";
const dismissed = ref(sessionStorage.getItem(DISMISS_KEY) === "1");

function close() {
  dismissed.value = true;
  sessionStorage.setItem(DISMISS_KEY, "1");
}
</script>

<style scoped>
.promo-mid {
  position: fixed;
  left: 16px;
  bottom: 18px;
  z-index: 1400;
  width: 190px;
}

.promo-mid__close {
  position: absolute;
  top: -7px;
  right: -7px;
  z-index: 2;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: var(--surface);
  color: var(--muted);
  font-size: 13px;
  line-height: 18px;
  cursor: pointer;
}
.promo-mid__close:hover {
  color: var(--ink);
  border-color: var(--accent);
}

/* 两侧留白足够（>=212px）才显示，绝不遮挡 1200px 主容器 */
@media (max-width: 1640px), (max-height: 640px) {
  .promo-mid {
    display: none;
  }
}
</style>
