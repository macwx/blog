<template>
  <div v-if="adEnabled" class="promo-feed-item" :class="`promo-feed-item--${layout}`">
    <PromoBox :layout="layout" :start-index="startIndex" :interval="7000" />
  </div>
</template>

<script setup>
import PromoBox from "@/components/PromoBox.vue";
import { useAdEnabled } from "@/composables/useAdEnabled";

defineProps({
  layout: { type: String, default: "card" },
  startIndex: { type: Number, default: 0 },
});

const { adEnabled } = useAdEnabled();
</script>

<style scoped>
.promo-feed-item {
  min-width: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
}
.promo-feed-item :deep(.promo-box) {
  flex: 1;
}
.promo-feed-item--strip {
  grid-column: 1 / -1;
}
</style>
