export const themeKey = "form.theme";
export type Theme = "light" | "dark";

export function resolveTheme(): Theme {
  if (typeof window === "undefined") return "light";
  try {
    const stored = window.localStorage.getItem(themeKey);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    /* Ignore private-mode storage errors and fall back to the system theme. */
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function applyTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.style.colorScheme = theme;
  try { window.localStorage.setItem(themeKey, theme); } catch { /* Preference still applies for this visit. */ }
  window.dispatchEvent(new Event("form-theme"));
}

export const themeInitScript = `(function(){try{var stored=localStorage.getItem("${themeKey}");var theme=stored==="light"||stored==="dark"?stored:(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.setAttribute("data-theme",theme);document.documentElement.style.colorScheme=theme;}catch(e){document.documentElement.setAttribute("data-theme","light");}})();`;
