/* Website analytics: Google Analytics 4 (visitors, cities, countries, pages, sources)
   and Microsoft Clarity (heatmaps and session recordings). Both are free.

   HOW TO SWITCH ON
   1. Google Analytics: go to https://analytics.google.com -> create a property for your website
      -> "Web" data stream -> copy the Measurement ID (looks like G-AB12CD34EF) and paste it below.
   2. Microsoft Clarity (optional): go to https://clarity.microsoft.com -> new project
      -> copy the Project ID (looks like k2abc3defg) and paste it below.
   Leave a value empty ("") to keep that tool switched off. Nothing loads until an ID is set.

   CONSENT: neither tool loads until the visitor clicks "Accept" in the cookie banner
   (js/consent.js, which must be loaded before this file).

   Besides page views, these actions are counted as events (see them in GA4 under Reports -> Engagement -> Events):
     generate_lead     a contact or dealer form was sent successfully (form_type = contact / dealer)
     whatsapp_click    any WhatsApp button or link
     call_click        any "Call" phone link
     dealer_cta_click  any "Become a dealer" button
     instagram_click   Instagram link
     amazon_click      any "Shop / Buy on Amazon" link (people leaving to buy on Amazon)
     product_view      a product details page was opened (product_name)
     enquire_click     the "Enquire now" button on a product page (product_name)
     advice_click      the "Ask our team" button in the "Not sure which product fits?" box
     email_click       any email link
     product_search    someone searched on the products page (search_term)
*/
const ANALYTICS_CONFIG = {
  ga4MeasurementId: "",      // e.g. "G-AB12CD34EF"
  clarityProjectId: ""       // e.g. "k2abc3defg"
};

(function () {
  "use strict";

  const gaId = ANALYTICS_CONFIG.ga4MeasurementId;
  const clarityId = ANALYTICS_CONFIG.clarityProjectId;
  let started = false;

  // Don't count visits while you test the site on your own computer
  const isLocal = location.protocol === "file:" || /^(localhost|127\.|192\.168\.|10\.)/.test(location.hostname);

  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };

  // Loads the tools. Called ONLY after the visitor has accepted analytics (see js/consent.js).
  function start() {
    if (started || isLocal) return;
    started = true;

    /* ---------- Google Analytics 4 ---------- */
    if (gaId) {
      gtag("consent", "default", {
        analytics_storage: "granted",          // visitor said yes to analytics
        ad_storage: "denied",                  // no advertising, ever
        ad_user_data: "denied",
        ad_personalization: "denied"
      });
      const s = document.createElement("script");
      s.async = true;
      s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(gaId);
      document.head.appendChild(s);
      gtag("js", new Date());
      gtag("config", gaId, {
        allow_google_signals: false,           // no cross-device / demographics-from-Google-accounts tracking
        allow_ad_personalization_signals: false,
        cookie_expires: 365 * 24 * 60 * 60     // 12 months, same as the consent itself
      });
    }

    /* ---------- Microsoft Clarity ---------- */
    if (clarityId) {
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
      })(window, document, "clarity", "script", clarityId);
      window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
    }
  }

  // Start now if the visitor already agreed on an earlier visit, or as soon as they click "Accept"
  const saved = window.MitsukiConsent && window.MitsukiConsent.get();
  if (saved && saved.analytics) start();
  window.addEventListener("mitsuki:consent", function (e) { if (e.detail && e.detail.analytics) start(); });

  /* ---------- Events ---------- */
  // Safe to call from anywhere: does nothing unless analytics is running (consent given + ID set).
  window.trackEvent = function (name, params) {
    if (!started || !gaId) return;
    gtag("event", name, params || {});
  };

  // One click listener for the whole page (also catches links added later by JavaScript)
  document.addEventListener("click", function (e) {
    const link = e.target.closest && e.target.closest("a");
    if (!link) return;
    const href = link.getAttribute("href") || "";
    const where = { link_location: link.closest("footer") ? "footer" : link.closest("site-header") ? "header" : "page", page_path: location.pathname };

    if (link.closest("advice-banner")) where.link_location = "advice_box";

    if (href.indexOf("wa.me/") !== -1)                 trackEvent("whatsapp_click", where);
    else if (href.indexOf("mailto:") === 0)            trackEvent("email_click", where);
    else if (href.indexOf("contact.html?topic=advice") === 0) trackEvent("advice_click", where);
    else if (href.indexOf("tel:") === 0)               trackEvent("call_click", where);
    else if (href.indexOf("instagram.com") !== -1)     trackEvent("instagram_click", where);
    else if (href.indexOf("amazon.in") !== -1)         trackEvent("amazon_click", Object.assign({ link_text: link.textContent.trim() }, where));
    else if (href.indexOf("become-a-dealer") !== -1)   trackEvent("dealer_cta_click", where);
    else if (href.indexOf("contact.html?product=") === 0) {
      trackEvent("enquire_click", { product_name: decodeURIComponent(href.split("product=")[1] || "") });
    }
  });
})();
