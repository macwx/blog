<template>
  <!-- 未展开时不渲染任何 DOM（v-if 而非 v-show），避免表情图提前下载。
       原实现用 v-show：容器只是 display:none，68 个 <v-img> 仍会被创建并立刻发起请求，
       导致首页加载时凭空多出 68 个表情图片请求。 -->
  <div v-if="chooseEmoji" class="emoji-wrapper">
    <span
      class="emoji-item"
      v-for="(value, key, index) of emojiList"
      :key="index"
      @click="addEmoji(key)"
    >
      <img
        :src="value"
        :title="key"
        :alt="key"
        class="emoji"
        width="24"
        height="24"
        loading="lazy"
        decoding="async"
      />
    </span>
  </div>
</template>

<script setup>
import EmojiList from "../assets/js/emoji";

defineProps({
  chooseEmoji: {
    type: Boolean
  }
});

const emit = defineEmits(["addEmoji"]);

const emojiList = EmojiList;

function addEmoji(key) {
  emit("addEmoji", key);
}
</script>

<style scoped>
.emoji {
  user-select: none;
  margin: 0.25rem;
  display: inline-block;
  vertical-align: middle;
}
.emoji-item {
  cursor: pointer;
  display: inline-block;
}
.emoji-item:hover {
  transition: all 0.2s;
  border-radius: 0.25rem;
  background: #dddddd;
}
.emoji-wrapper {
  max-height: 150px;
  overflow-y: auto;
}
</style>
