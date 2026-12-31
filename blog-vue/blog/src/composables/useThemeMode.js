import { ref, computed, watch } from "vue";
import { useTheme } from "vuetify";

const STORAGE_KEY = "macw-theme";

function readInitialMode() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch (e) {}
  return "light";
}

const mode = ref(readInitialMode());

export function useThemeMode() {
  const vuetifyTheme = useTheme();

  function apply() {
    document.documentElement.setAttribute("data-theme", mode.value);
    document.documentElement.style.colorScheme = mode.value;
    vuetifyTheme.global.name.value = mode.value;
  }

  watch(
    mode,
    (val) => {
      try {
        localStorage.setItem(STORAGE_KEY, val);
      } catch (e) {}
      apply();
    },
    { immediate: true }
  );

  function toggle() {
    mode.value = mode.value === "dark" ? "light" : "dark";
  }

  const isDark = computed(() => mode.value === "dark");

  return { mode, isDark, toggle };
}
