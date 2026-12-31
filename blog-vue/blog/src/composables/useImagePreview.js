import { reactive } from "vue";

const state = reactive({
  visible: false,
  images: [],
  index: 0,
});

export function useImagePreview() {
  function open(images, startIndex = 0) {
    const list = Array.isArray(images) ? images.filter(Boolean) : [images].filter(Boolean);
    if (!list.length) return;
    state.images = list;
    state.index = Math.min(Math.max(0, startIndex), list.length - 1);
    state.visible = true;
  }

  function close() {
    state.visible = false;
  }

  function next() {
    if (state.images.length < 2) return;
    state.index = (state.index + 1) % state.images.length;
  }

  function prev() {
    if (state.images.length < 2) return;
    state.index = (state.index - 1 + state.images.length) % state.images.length;
  }

  return { state, open, close, next, prev };
}
