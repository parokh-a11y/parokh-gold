
/* Affiliate ref from ?ref=CODE — 30 days via localStorage */
(function(){
  try {
    var m = location.search.match(/[?&]ref=([^&]+)/i);
    if (m && m[1]) {
      var ref = decodeURIComponent(m[1].replace(/\+/g, " ")).replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40);
      if (ref) {
        localStorage.setItem("parokh_ref", ref);
        localStorage.setItem("parokh_ref_at", String(Date.now()));
      }
    }
  } catch (e) {}
})();
window.parokhGetRef = function () {
  try {
    var ref = localStorage.getItem("parokh_ref") || "";
    var at = parseInt(localStorage.getItem("parokh_ref_at") || "0", 10);
    if (!ref) return "";
    if (at && Date.now() - at > 30 * 24 * 60 * 60 * 1000) {
      localStorage.removeItem("parokh_ref");
      localStorage.removeItem("parokh_ref_at");
      return "";
    }
    return String(ref).slice(0, 40);
  } catch (e) { return ""; }
};


function parokhIsLoggedIn(){
  try {
    /* legacy session key ignored */
    /* legacy session key ignored */
  } catch(e){}
  return false;
}

(function () {
  "use strict";
  let currentLang = "fa";
  let currentTheme = "dark";
  const body = document.body;
  const html = document.documentElement;

  function detectLanguage() {
    const saved = localStorage.getItem("parokh_lang");
    if (saved === "fa" || saved === "en") return saved;
    const browserLang = (navigator.language || "en").toLowerCase();
    return browserLang.startsWith("fa") ? "fa" : "en";
  }

  function setLanguage(lang) {
    currentLang = lang === "en" ? "en" : "fa";
    localStorage.setItem("parokh_lang", currentLang);
    const dict = currentLang === "fa" ? fa : en;
    body.classList.remove("rtl", "ltr");
    body.classList.add(dict.dir);
    html.setAttribute("lang", dict.lang);
    html.setAttribute("dir", dict.dir);

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const key = el.getAttribute("data-i18n");
      if (dict[key] !== undefined) el.textContent = dict[key];
    });
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      const key = el.getAttribute("data-i18n-html");
      if (dict[key] !== undefined) el.innerHTML = dict[key];
    });
    document.querySelectorAll("[data-i18n-badge]").forEach(function (el) {
      const key = el.getAttribute("data-i18n-badge");
      if (dict[key] !== undefined) el.setAttribute("data-badge", dict[key]);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      const key = el.getAttribute("data-i18n-placeholder");
      if (dict[key] !== undefined) el.setAttribute("placeholder", dict[key]);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      const key = el.getAttribute("data-i18n-aria");
      if (dict[key] !== undefined) el.setAttribute("aria-label", dict[key]);
    });

    /* Testimonials / lang-only cards */
    document.querySelectorAll("[data-lang-only]").forEach(function (el) {
      var want = el.getAttribute("data-lang-only");
      el.style.display = want === currentLang ? "" : "none";
    });

    /* Guides dual blocks */
    document.querySelectorAll(".content-fa, .page-title-fa").forEach(function (el) {
      el.style.display = currentLang === "fa" ? "" : "none";
    });
    document.querySelectorAll(".content-en, .page-title-en").forEach(function (el) {
      el.style.display = currentLang === "en" ? "" : "none";
    });

    /* YouTube iframes FA/EN */
    document.querySelectorAll("iframe[data-yt-fa][data-yt-en]").forEach(function (el) {
      var id = currentLang === "fa" ? el.getAttribute("data-yt-fa") : el.getAttribute("data-yt-en");
      if (!id) return;
      var next = "https://www.youtube-nocookie.com/embed/" + id + "?rel=0&modestbranding=1&cc_load_policy=0";
      try {
        var cur = el.getAttribute("src") || "";
        if (cur.indexOf(id) === -1) el.setAttribute("src", next);
      } catch (e) {
        el.setAttribute("src", next);
      }
    });

    /* Sync lang toggle — keep globe icon; aria shows target language */
    document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-label", currentLang === "fa" ? "Switch to English" : "تغییر به پارسی");
      btn.setAttribute("aria-pressed", "true");
      var lab = btn.querySelector(".lang-label");
      if (lab) lab.textContent = "🌐";
    });

    try {
      window.dispatchEvent(new CustomEvent("parokh:lang", { detail: { lang: currentLang } }));
    } catch (e) {}
  }

  window.parokhSetLanguage = setLanguage;
  window.parokhGetLanguage = function () { return currentLang; };

  function detectTheme() {
    const saved = localStorage.getItem("parokh_theme");
    return saved === "light" || saved === "dark" ? saved : "dark";
  }

  function setTheme(theme) {
    currentTheme = theme === "light" ? "light" : "dark";
    localStorage.setItem("parokh_theme", currentTheme);
    document.documentElement.setAttribute("data-theme", currentTheme);
    document.querySelectorAll(".theme-icon").forEach(function (el) {
      el.textContent = currentTheme === "dark" ? "☀️" : "🌙";
    });
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.setAttribute("aria-label", currentTheme === "dark" ? "Light mode" : "Dark mode");
      btn.setAttribute("aria-pressed", currentTheme === "dark" ? "true" : "false");
    });
  }

  function initMobileMenu() {
    const hamburger = document.querySelector(".hamburger");
    const mobileNav = document.querySelector(".mobile-nav");
    if (!hamburger || !mobileNav) return;
    hamburger.addEventListener("click", function () {
      hamburger.classList.toggle("active");
      var open = hamburger.classList.contains("active");
      hamburger.setAttribute("aria-expanded", open ? "true" : "false");
      mobileNav.classList.toggle("open");
    });
    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        hamburger.classList.remove("active");
        mobileNav.classList.remove("open");
      });
    });
  }

  function initFAQ() {
    document.querySelectorAll(".faq-question").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const item = btn.parentElement;
        const isOpen = item.classList.contains("open");
        document.querySelectorAll(".faq-item").forEach(function (i) { i.classList.remove("open"); });
        if (!isOpen) item.classList.add("open");
      });
    });
  }

  function initModal() {
    const overlay = document.getElementById("payment-modal");
    if (!overlay) return;
    document.querySelectorAll("[data-open-modal]").forEach(function (btn) {
      btn.addEventListener("click", function (e) { e.preventDefault(); overlay.classList.add("open"); });
    });
    document.querySelectorAll("[data-close-modal]").forEach(function (btn) {
      btn.addEventListener("click", function () { overlay.classList.remove("open"); });
    });
    overlay.addEventListener("click", function (e) { if (e.target === overlay) overlay.classList.remove("open"); });
  }

  function initDisclaimer() {
    const modal = document.getElementById("disclaimer-modal");
    if (!modal) return;
    const check = document.getElementById("risk-check");
    const accept = document.getElementById("risk-accept");
    document.querySelectorAll("[data-open-disclaimer]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        modal.classList.add("open");
        if (check) check.checked = false;
        if (accept) { accept.style.opacity = "0.4"; accept.style.pointerEvents = "none"; }
      });
    });
    document.querySelectorAll("[data-close-disclaimer]").forEach(function (btn) {
      btn.addEventListener("click", function () { modal.classList.remove("open"); });
    });
    modal.addEventListener("click", function (e) { if (e.target === modal) modal.classList.remove("open"); });
    if (check && accept) {
      check.addEventListener("change", function () {
        if (check.checked) { accept.style.opacity = "1"; accept.style.pointerEvents = "auto"; }
        else { accept.style.opacity = "0.4"; accept.style.pointerEvents = "none"; }
      });
      accept.addEventListener("click", function () {
        if (!check.checked) return;
        modal.classList.remove("open");
        window.location.href = "purchase.html";
      });
    }
  }

  function initLightbox() {
    const lb = document.getElementById("lightbox");
    const lbImg = document.getElementById("lightbox-img");
    if (!lb || !lbImg) return;
    document.querySelectorAll("[data-lightbox]").forEach(function (img) {
      img.addEventListener("click", function () { lbImg.src = img.src; lb.classList.add("open"); });
    });
    lb.addEventListener("click", function () { lb.classList.remove("open"); });
    var closeBtn = document.querySelector(".lightbox-close");
    if (closeBtn) closeBtn.addEventListener("click", function (e) { e.stopPropagation(); lb.classList.remove("open"); });
    document.querySelectorAll("img").forEach(function (img) {
      img.addEventListener("contextmenu", function (e) { e.preventDefault(); });
      img.addEventListener("dragstart", function (e) { e.preventDefault(); });
    });
  }

  function initBackTop() {
    const btn = document.getElementById("back-top");
    if (!btn) return;
    window.addEventListener("scroll", function () {
      if (window.scrollY > 400) btn.classList.add("visible");
      else btn.classList.remove("visible");
    });
    btn.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
  }

  function bindEvents() {
    document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () { setLanguage(currentLang === "fa" ? "en" : "fa"); });
    });
    document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () { setTheme(currentTheme === "dark" ? "light" : "dark"); });
    });
  }

  function init() {
    setLanguage(detectLanguage());
    setTheme(detectTheme());
    initMobileMenu();
    initFAQ();
    initModal();
    initDisclaimer();
    initLightbox();
    initBackTop();
    bindEvents();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();


/* v1.11 auth nav + idle */

/* v2.0.4 — public site: no login/register icons */
function parokhUpdateAuthNav(){
  document.querySelectorAll(
    "header a[href='login.html'], header a[href='/login'], header a[href='register.html'], " +
    "header a.nav-login-graphic, header a.nav-user-link, header a.btn-power[data-auth], " +
    "header a[data-i18n='nav_login'], header a[data-i18n='nav_panel'], header a[href='dashboard.html']"
  ).forEach(function(a){
    if (a.hasAttribute("data-dash-header") || a.closest("[data-dash-header]")) return;
    if (document.body.classList.contains("page-dashboard") || /admin\.html/i.test(location.pathname)) return;
    a.remove();
  });
  document.querySelectorAll(
    "footer a[href='login.html'], footer a[href='register.html'], footer a[href='dashboard.html'], " +
    "footer a[data-i18n='nav_login'], footer a[data-i18n='nav_panel']"
  ).forEach(function(a){
    a.remove();
  });
  document.querySelectorAll(".mobile-nav a[href='login.html'], .mobile-nav a[href='register.html'], .mobile-nav a[href='dashboard.html']").forEach(function(a){
    a.remove();
  });
}

function parokhIdleLogout(minutes, redirectTo){
  var ms = (minutes || 5) * 60 * 1000;
  var t = null;
  function reset(){
    if (t) clearTimeout(t);
    t = setTimeout(function(){
      try {
        /* session: supabase only */
        sessionStorage.removeItem("parokh_admin_ok");
        sessionStorage.removeItem("parokh_admin_user");
      } catch(e){}
      location.href = redirectTo || "login.html";
    }, ms);
  }
  ["click","mousemove","keydown","touchstart","scroll"].forEach(function(ev){
    document.addEventListener(ev, reset, { passive: true });
  });
  reset();
}
document.addEventListener("DOMContentLoaded", function(){
  try { parokhUpdateAuthNav(); } catch(e){}
});

/* v1.12: disclaimer preserves kind */
document.addEventListener("click", function(e){
  var a = e.target.closest("[data-open-disclaimer]");
  if (!a) return;
  try { sessionStorage.setItem("parokh_order_kind", a.getAttribute("href")||""); } catch(err){}
});

document.addEventListener("click",function(e){ if(e.target.closest("[data-lang-toggle]")) setTimeout(parokhUpdateAuthNav,80); });

document.addEventListener("DOMContentLoaded", function () {
  var nt = document.getElementById("nav-toggle");
  var mn = document.querySelector(".mobile-nav");
  if (nt && mn) {
    nt.addEventListener("click", function () {
      mn.classList.toggle("open");
      var h = document.querySelector(".hamburger");
      if (h) h.classList.toggle("active");
    });
  }
});

/* v3.0.4 site chatbot + QR libs — load once */
(function(){
  if (window.__parokhChatLoading) return;
  if (document.querySelector('script[src*="parokh-chat.js"]')) return;
  if (document.body && (document.body.classList.contains("page-admin") || /admin\.html/i.test(location.pathname))) return;
  window.__parokhChatLoading = true;
  function loadScript(src, attrs) {
    return new Promise(function (resolve) {
      if (document.querySelector('script[src="' + src + '"]') || document.querySelector('script[src*="' + src.split('/').pop() + '"]')) {
        resolve(); return;
      }
      var s = document.createElement("script");
      s.src = src;
      if (attrs) Object.keys(attrs).forEach(function (k) { s.setAttribute(k, attrs[k]); });
      s.onload = function () { resolve(); };
      s.onerror = function () { resolve(); };
      (document.body || document.documentElement).appendChild(s);
    });
  }
  var qrCdn = "https://cdn.jsdelivr.net/npm/qrcodejs@1.0.0/qrcode.min.js";
  loadScript(qrCdn).then(function () {
    return loadScript("js/parokh-qr.js");
  }).then(function () {
    return loadScript("js/parokh-chat.js", { defer: "true" });
  });
})();

/* Hero video XOR image — v3.0.4
   Do NOT force image on slow networks. Only fall back on real error / reduced-motion. */
(function () {
  try {
    var v = document.getElementById("hero-video");
    if (!v) return;
    var frame = v.closest(".hero-frame");
    var pic = frame ? frame.querySelector(".hero-poster-fallback") : null;

    function showVideo() {
      if (frame) frame.classList.remove("is-fallback");
      if (pic) {
        pic.setAttribute("hidden", "");
        pic.style.display = "none";
      }
      v.style.display = "";
      var p = v.play();
      if (p && typeof p.catch === "function") p.catch(function () {});
    }
    function showImage() {
      if (frame) frame.classList.add("is-fallback");
      if (pic) {
        pic.removeAttribute("hidden");
        pic.style.display = "";
      }
      try { v.pause(); } catch (e) {}
      v.style.display = "none";
    }

    // Accessibility: no motion
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      showImage();
      return;
    }

    // Default: video path (never hide video until real failure)
    showVideo();

    var failed = false;
    function fail() {
      if (failed) return;
      failed = true;
      showImage();
    }

    v.addEventListener("error", fail);
    v.addEventListener("abort", fail);
    var src = v.querySelector("source");
    if (src) src.addEventListener("error", fail);

    v.addEventListener("loadeddata", function () {
      if (!failed) showVideo();
    });
    v.addEventListener("canplay", function () {
      if (!failed) showVideo();
    });

    // Soft retry play after a short delay (autoplay policies)
    setTimeout(function () {
      if (failed) return;
      if (v.readyState >= 2) {
        showVideo();
      } else {
        try { v.load(); } catch (e) {}
        var p2 = v.play();
        if (p2 && typeof p2.catch === "function") p2.catch(function () {});
      }
    }, 800);
  } catch (e) {}
})();

