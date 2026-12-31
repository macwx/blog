import { computed } from "vue";
import { useBlogStore } from "@/store";

// 全站广告总开关：跟随后台 websiteConfig.isAdvert === 1
export function useAdEnabled() {
  const store = useBlogStore();
  const adEnabled = computed(() => {
    const cfg = store.blogInfo && store.blogInfo.websiteConfig;
    return Boolean(cfg && Number(cfg.isAdvert) === 1);
  });
  return { adEnabled };
}
