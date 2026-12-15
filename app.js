(function () {
  const root = document.documentElement;
  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  const btn = document.getElementById("themeToggle");
  const icon = document.getElementById("themeIcon");
  const label = document.getElementById("themeLabel");
  if (!btn || !icon || !label) return;

  const media = window.matchMedia("(prefers-color-scheme: dark)");

  function readStoredScheme() {
    try {
      const value = localStorage.getItem("color-scheme");
      return (value === "light" || value === "dark") ? value : null;
    } catch (e) {
      return null;
    }
  }

  function applyScheme(stored) {
    if (stored === "light" || stored === "dark") {
      root.setAttribute("data-theme", stored);
      if (metaScheme) metaScheme.content = stored;
    } else {
      root.removeAttribute("data-theme");
      if (metaScheme) metaScheme.content = "light dark";
    }
  }

  function isDarkNow() {
    const manual = root.getAttribute("data-theme");
    if (manual === "dark") return true;
    if (manual === "light") return false;
    return media.matches;
  }

  function syncButton() {
    const dark = isDarkNow();
    icon.textContent = dark ? "☀️" : "🌙";
    label.textContent = dark ? "Claro" : "Escuro";
    btn.setAttribute("aria-label", dark ? "Alternar para tema claro" : "Alternar para tema escuro");
  }

  btn.addEventListener("click", function () {
    const target = isDarkNow() ? "light" : "dark";
    const system = media.matches ? "dark" : "light";
    try {
      if (target === system) {
        localStorage.removeItem("color-scheme");
        applyScheme(null);
      } else {
        localStorage.setItem("color-scheme", target);
        applyScheme(target);
      }
    } catch (e) {
      applyScheme(target === system ? null : target);
    }
    syncButton();
  });

  window.addEventListener("storage", function (ev) {
    if (ev.key === "color-scheme") {
      applyScheme(readStoredScheme());
      syncButton();
    }
  });

  media.addEventListener("change", syncButton);
  syncButton();
})();
