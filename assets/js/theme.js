(function () {
  const root = document.documentElement;
  const toggle = document.getElementById("themeToggle");
  const footerToggle = document.getElementById("footerThemeToggle");
  const STORAGE_KEY = "portfolio-theme";

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
  }

  function getPreferredTheme() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") return stored;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    return prefersDark ? "dark" : "light";
  }

  function setTheme(theme) {
    applyTheme(theme);
    localStorage.setItem(STORAGE_KEY, theme);
  }

  const initial = getPreferredTheme();
  applyTheme(initial);

  function toggleTheme() {
    const current = root.getAttribute("data-theme");
    setTheme(current === "light" ? "dark" : "light");
  }

  if (toggle) toggle.addEventListener("click", toggleTheme);
  if (footerToggle) footerToggle.addEventListener("click", toggleTheme);
})();
