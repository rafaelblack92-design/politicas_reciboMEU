(function () {
  const root = document.documentElement;
  const metaScheme = document.querySelector('meta[name="color-scheme"]');
  const topbar = document.querySelector(".topbar");
  const themeBtn = document.getElementById("themeToggle");
  const themeIcon = document.getElementById("themeIcon");
  const themeLabel = document.getElementById("themeLabel");
  const media = window.matchMedia("(prefers-color-scheme: dark)");

  const SUN_SVG = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>';
  const MOON_SVG = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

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

  function syncThemeButton() {
    if (!themeBtn || !themeIcon || !themeLabel) return;
    const dark = isDarkNow();
    themeIcon.innerHTML = dark ? SUN_SVG : MOON_SVG;
    themeLabel.textContent = dark ? "Claro" : "Escuro";
    themeBtn.setAttribute("aria-label", dark ? "Alternar para tema claro" : "Alternar para tema escuro");
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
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
      syncThemeButton();
    });
  }

  window.addEventListener("storage", function (ev) {
    if (ev.key === "color-scheme") {
      applyScheme(readStoredScheme());
      syncThemeButton();
    }
  });

  media.addEventListener("change", syncThemeButton);
  syncThemeButton();

  /* Mantém --topbar-h fiel à altura real da barra (desktop e mobile) */
  function syncTopbarHeight() {
    if (!topbar) return;
    const h = Math.ceil(topbar.getBoundingClientRect().height);
    if (h > 0) root.style.setProperty("--topbar-h", h + "px");
  }

  syncTopbarHeight();
  if (typeof ResizeObserver !== "undefined" && topbar) {
    new ResizeObserver(syncTopbarHeight).observe(topbar);
  }

  /* Copiar e-mail e imprimir PDF */
  const EMAIL = "suportelinsrafa@gmail.com";
  const toast = document.getElementById("toast");
  let toastTimer = null;

  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove("visible");
    }, 2500);
  }

  function fallbackCopy() {
    const area = document.createElement("textarea");
    area.value = EMAIL;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    try {
      document.execCommand("copy");
      showToast("E-mail copiado: " + EMAIL);
    } catch (e) {
      showToast("Suporte: " + EMAIL);
    }
    document.body.removeChild(area);
  }

  function copySupportEmail() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(EMAIL).then(function () {
        showToast("E-mail copiado: " + EMAIL);
      }).catch(function () {
        fallbackCopy();
      });
    } else {
      fallbackCopy();
    }
  }

  const copyTopBtn = document.getElementById("copyEmailTop");
  const copyCardBtn = document.getElementById("copyEmailCard");
  const printBtn = document.getElementById("printPageBtn");
  if (copyTopBtn) copyTopBtn.addEventListener("click", copySupportEmail);
  if (copyCardBtn) copyCardBtn.addEventListener("click", copySupportEmail);
  if (printBtn) {
    printBtn.addEventListener("click", function () {
      window.print();
    });
  }

  /* Progresso de leitura, Voltar ao topo e Scrollspy na sidebar + faixa mobile */
  const progressBar = document.getElementById("readingProgress");
  const backToTop = document.getElementById("backToTop");
  const sections = Array.from(document.querySelectorAll("section.policy-section[id]"));
  const sideLinks = Array.from(document.querySelectorAll("#sidebarNav a"));
  const mobileLinks = Array.from(document.querySelectorAll("#mobileToc a"));
  const mobileTocScroll = document.getElementById("mobileToc");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function setActiveSection(id) {
    sideLinks.forEach(function (link) {
      const match = link.getAttribute("href") === "#" + id;
      link.classList.toggle("active", match);
      if (match) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });

    mobileLinks.forEach(function (link) {
      const match = link.getAttribute("href") === "#" + id;
      link.classList.toggle("active", match);
      if (match && mobileTocScroll && mobileTocScroll.offsetParent !== null) {
        const targetLeft = link.offsetLeft - (mobileTocScroll.clientWidth - link.offsetWidth) / 2;
        mobileTocScroll.scrollTo({
          left: Math.max(0, targetLeft),
          behavior: reducedMotion.matches ? "auto" : "smooth"
        });
      }
    });
  }

  function updateOnScroll() {
    const scrollTop = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) {
      const pct = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100)) : 0;
      progressBar.style.width = pct.toFixed(1) + "%";
    }

    if (backToTop) {
      backToTop.classList.toggle("visible", scrollTop > 320);
    }

    if (!sections.length) return;

    if (window.innerHeight + scrollTop >= document.documentElement.scrollHeight - 16) {
      setActiveSection(sections[sections.length - 1].id);
      return;
    }

    const topbarHeight = topbar ? topbar.getBoundingClientRect().height : 64;
    const offset = topbarHeight + 90;
    let currentId = sections[0].id;
    for (let i = 0; i < sections.length; i++) {
      if (sections[i].getBoundingClientRect().top <= offset) {
        currentId = sections[i].id;
      }
    }
    setActiveSection(currentId);
  }

  if (backToTop) {
    backToTop.addEventListener("click", function () {
      window.scrollTo({
        top: 0,
        behavior: reducedMotion.matches ? "auto" : "smooth"
      });
    });
  }

  window.addEventListener("scroll", updateOnScroll, { passive: true });
  window.addEventListener("resize", function () {
    syncTopbarHeight();
    updateOnScroll();
  }, { passive: true });
  updateOnScroll();
})();
