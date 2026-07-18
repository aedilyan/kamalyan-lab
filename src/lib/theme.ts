export const THEME_STORAGE_KEY = "kslab-theme";

export type Theme = "light" | "dark";

/**
 * Inline script (runs before paint) that applies the persisted theme to <html>
 * so there is no light/dark flash on first load. Dark is the default.
 */
export const themeInitScript = `
(function () {
  try {
    var stored = localStorage.getItem("${THEME_STORAGE_KEY}");
    var theme = stored === "light" || stored === "dark" ? stored : "dark";
    var el = document.documentElement;
    el.classList.remove("light", "dark");
    el.classList.add(theme);
  } catch (e) {
    document.documentElement.classList.add("dark");
  }
})();
`;
