/* Cookie / analytics consent (India DPDP Act 2023 style: free, specific, informed, opt-in,
   as easy to withdraw as to give).

   - Nothing that tracks visitors (Google Analytics, Microsoft Clarity) loads until the visitor
     clicks "Accept". "Reject" is just as easy, and is remembered.
   - The choice is saved in this browser for 12 months, then the banner asks again.
   - "Cookie settings" in the footer reopens the choice at any time. Withdrawing consent deletes
     the analytics cookies.
   - Also handles the "Show map" button: Google Maps loads only when the visitor asks for it.

   Other scripts can use:
     MitsukiConsent.get()        -> { analytics: true/false, date: "..." } or null if not chosen yet
     MitsukiConsent.open()       -> open the settings window
     window event "mitsuki:consent" fires when the choice changes (event.detail = the choice)

   The banner only appears once an analytics ID is set in js/analytics.js: with no analytics
   switched on there is nothing to ask about. "Cookie settings" in the footer always works.

   If you change what data is collected, raise CONSENT_VERSION so every visitor is asked again. */
(function () {
  "use strict";

  const STORAGE_KEY = "mitsuki_consent";
  const CONSENT_VERSION = 1;
  const MAX_AGE_DAYS = 365;
  const ANALYTICS_COOKIES = /^(_ga|_gid|_gat|_clck|_clsk|CLID|MUID|ANONCHK|SM)/;

  function read() {
    try {
      const c = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!c || c.v !== CONSENT_VERSION) return null;
      if (Date.now() - new Date(c.date).getTime() > MAX_AGE_DAYS * 864e5) return null;   // ask again after 12 months
      return c;
    } catch (e) { return null; }
  }

  function deleteAnalyticsCookies() {
    const host = location.hostname;
    const parts = host.split(".");
    const domains = ["", host, "." + host];
    for (let i = 1; i < parts.length - 1; i++) domains.push("." + parts.slice(i).join("."));
    document.cookie.split(";").forEach(function (c) {
      const name = c.split("=")[0].trim();
      if (!ANALYTICS_COOKIES.test(name)) return;
      domains.forEach(function (d) {
        document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + (d ? "; domain=" + d : "");
      });
    });
  }

  function save(analytics) {
    const before = read();
    const choice = { v: CONSENT_VERSION, analytics: Boolean(analytics), date: new Date().toISOString() };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(choice)); } catch (e) { /* private mode: ask again next visit */ }
    hideBanner();
    if (!choice.analytics) {
      deleteAnalyticsCookies();
      // Analytics was running on this page: reload so it stops completely.
      if (before && before.analytics) { location.reload(); return; }
    }
    window.dispatchEvent(new CustomEvent("mitsuki:consent", { detail: choice }));
  }

  /* ---------- Banner ---------- */
  let banner, dialog;

  function showBanner() {
    if (banner) return;
    banner = document.createElement("section");
    banner.className = "consent-banner";
    banner.setAttribute("aria-label", "Cookie consent");
    banner.innerHTML =
      '<div class="consent-inner">' +
        '<div class="consent-text">' +
          "<h2>Your privacy</h2>" +
          "<p>We would like to use analytics cookies to understand how visitors use this website, for example which pages are popular and which city visits come from. " +
          "They are <strong>off unless you agree</strong>, and you can change your choice any time under “Cookie settings” at the bottom of every page. " +
          '<a href="privacy.html#cookies">Read our Privacy Policy</a>.</p>' +
        "</div>" +
        '<div class="consent-actions">' +
          '<button type="button" class="btn consent-btn" data-consent="accept">Accept</button>' +
          '<button type="button" class="btn consent-btn" data-consent="reject">Reject</button>' +
          '<button type="button" class="btn consent-link" data-consent="settings">Choose</button>' +
        "</div>" +
      "</div>";
    document.body.appendChild(banner);
    document.documentElement.classList.add("consent-pending");
  }

  function hideBanner() {
    if (banner) { banner.remove(); banner = null; }
    document.documentElement.classList.remove("consent-pending");
    if (dialog && dialog.open) dialog.close();
  }

  /* ---------- Settings window ---------- */
  function openSettings() {
    if (!dialog) {
      dialog = document.createElement("dialog");
      dialog.className = "consent-dialog";
      dialog.setAttribute("aria-labelledby", "consent-dialog-title");
      dialog.innerHTML =
        '<form method="dialog">' +
          '<h2 id="consent-dialog-title">Cookie settings</h2>' +
          "<p>Choose which cookies this website may use. You can change this at any time.</p>" +
          '<div class="consent-option">' +
            '<label><input type="checkbox" checked disabled> <strong>Strictly necessary</strong> <span class="consent-tag">Always on</span></label>' +
            "<p>Remembers your cookie choice in this browser. No tracking, nothing shared.</p>" +
          "</div>" +
          '<div class="consent-option">' +
            '<label><input type="checkbox" id="consent-analytics"> <strong>Analytics</strong></label>' +
            "<p>Google Analytics and Microsoft Clarity: which pages are visited, roughly which city and country visitors come from, device type, and anonymous click and scroll maps. " +
            "Form fields are hidden from recordings. Used only to improve this website, never for advertising.</p>" +
          "</div>" +
          '<p class="consent-more"><a href="privacy.html#cookies">Full details in our Privacy Policy</a></p>' +
          '<div class="consent-actions">' +
            '<button type="button" class="btn consent-btn" data-consent="save">Save my choice</button>' +
            '<button type="button" class="btn consent-btn" data-consent="accept">Accept all</button>' +
            '<button type="button" class="btn consent-btn" data-consent="reject">Reject all</button>' +
          "</div>" +
        "</form>";
      document.body.appendChild(dialog);
    }
    const current = read();
    dialog.querySelector("#consent-analytics").checked = Boolean(current && current.analytics);
    if (typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open", "");
  }

  /* ---------- Clicks (banner, settings window, footer link, map button) ---------- */
  document.addEventListener("click", function (e) {
    const el = e.target.closest && e.target.closest("[data-consent], [data-cookie-settings], [data-load-map]");
    if (!el) return;

    if (el.hasAttribute("data-cookie-settings")) { e.preventDefault(); openSettings(); return; }

    if (el.hasAttribute("data-load-map")) {
      const box = el.closest("[data-map-src]");
      if (!box) return;
      const frame = document.createElement("iframe");
      frame.src = box.getAttribute("data-map-src");
      frame.title = box.getAttribute("data-map-title") || "Map";
      frame.loading = "lazy";
      frame.referrerPolicy = "no-referrer-when-downgrade";
      box.innerHTML = "";
      box.appendChild(frame);
      return;
    }

    const action = el.getAttribute("data-consent");
    if (action === "accept") save(true);
    else if (action === "reject") save(false);
    else if (action === "settings") openSettings();
    else if (action === "save") save(dialog.querySelector("#consent-analytics").checked);
  });

  window.MitsukiConsent = { get: read, open: openSettings };

  // Ask only when there is something to ask about: an analytics ID is set in js/analytics.js.
  // (Checked after all page scripts have loaded, because analytics.js loads after this file.)
  function analyticsConfigured() {
    return typeof ANALYTICS_CONFIG !== "undefined" &&
      Boolean(ANALYTICS_CONFIG.ga4MeasurementId || ANALYTICS_CONFIG.clarityProjectId);
  }

  function maybeShowBanner() {
    if (!read() && analyticsConfigured()) showBanner();
  }

  // Deferred scripts run while readyState is "interactive", before DOMContentLoaded,
  // so waiting for that event means analytics.js has run too.
  if (document.readyState === "complete") maybeShowBanner();
  else document.addEventListener("DOMContentLoaded", maybeShowBanner);
})();
