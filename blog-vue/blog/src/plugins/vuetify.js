import "vuetify/styles";
import "@mdi/font/css/materialdesignicons.css";
import { createVuetify } from "vuetify";
import * as components from "vuetify/components";
import * as directives from "vuetify/directives";

const light = {
  dark: false,
  colors: {
    background: "#F7F6F2",
    surface: "#FFFFFF",
    "surface-bright": "#FFFFFF",
    "surface-light": "#F7F6F2",
    "surface-variant": "#ECEAE4",
    "on-surface-variant": "#45443F",
    primary: "#C2410C",
    "on-primary": "#FFFFFF",
    secondary: "#45443F",
    "on-secondary": "#FFFFFF",
    accent: "#C2410C",
    error: "#DC2626",
    warning: "#D97706",
    info: "#2563EB",
    success: "#15803D",
  },
};

const dark = {
  dark: true,
  colors: {
    background: "#0C0C0E",
    surface: "#141417",
    "surface-bright": "#1B1B1F",
    "surface-light": "#232327",
    "surface-variant": "#232327",
    "on-surface-variant": "#C8C6BF",
    primary: "#FF7A45",
    "on-primary": "#1A0D06",
    secondary: "#C8C6BF",
    "on-secondary": "#0C0C0E",
    accent: "#FF7A45",
    error: "#F87171",
    warning: "#FBBF24",
    info: "#60A5FA",
    success: "#4ADE80",
  },
};

export default createVuetify({
  components,
  directives,
  theme: {
    defaultTheme: "light",
    themes: { light, dark },
  },
});
