/* Products page: search box + category tabs ("All products" and one per crop) + product grid.
   Products come from data/products.json (see js/data/products-loader.js).
   The page remembers the choice in its address, so it can be shared or bookmarked:
     products.html?crop=fruits          one crop group
     products.html?q=npk                search across all products
     products.html?crop=nursery&q=gold  search within one crop group */
(function () {
  "use strict";

  const ALL = "all";
  const tabsEl = document.getElementById("product-tabs");
  const gridEl = document.getElementById("product-grid");
  const noteEl = document.getElementById("product-note");
  const searchEl = document.getElementById("product-search");
  if (!tabsEl || !gridEl) return;

  const params = new URLSearchParams(location.search);
  const requested = params.get("crop");
  let current = CROPS.some(function (c) { return c.slug === requested; }) ? requested : ALL;
  let query = (params.get("q") || "").trim();
  let products = [];
  let loaded = false;

  if (searchEl) searchEl.value = query;

  function cropName(slug) {
    const crop = CROPS.find(function (c) { return c.slug === slug; });
    return crop ? crop.name : "";
  }

  // Lower case, letters and numbers only: "N.P.K 19:19:19" -> "npk191919", so "npk 19 19" finds it.
  function normalise(text) {
    return String(text || "").toLowerCase().replace(/[^a-z0-9]+/g, "");
  }

  function matches(product, words) {
    if (!words.length) return true;
    const text = normalise([product.name, product.summary, product.slug, cropName(product.crop)].join(" "));
    return words.every(function (w) { return text.indexOf(w) !== -1; });
  }

  function searchWords() {
    return query.split(/\s+/).map(normalise).filter(Boolean);
  }

  function updateAddress() {
    const p = new URLSearchParams();
    if (current !== ALL) p.set("crop", current);
    if (query) p.set("q", query);
    const qs = p.toString();
    history.replaceState(null, "", location.pathname + (qs ? "?" + qs : ""));
  }

  function renderTabs() {
    const tabs = [{ slug: ALL, name: "All products" }].concat(CROPS);
    tabsEl.innerHTML = tabs.map(function (crop) {
      return '<button class="tab" type="button" data-crop="' + escapeHtml(crop.slug) + '" aria-pressed="' + (crop.slug === current) + '">' +
        escapeHtml(crop.name) + "</button>";
    }).join("");
  }

  function plural(n) { return n + (n === 1 ? " product" : " products"); }

  function renderProducts() {
    if (!loaded) return;
    const words = searchWords();
    const inGroup = products.filter(function (p) { return current === ALL || p.crop === current; });
    const items = inGroup.filter(function (p) { return matches(p, words); });
    const groupLabel = current === ALL ? "" : cropName(current);

    gridEl.innerHTML = items.map(productCardHtml).join("");

    if (!words.length) {
      noteEl.textContent = current === ALL ? plural(items.length) : plural(items.length) + " for " + groupLabel.toLowerCase();
      return;
    }

    if (items.length) {
      noteEl.textContent = plural(items.length) + " found for “" + query + "”" + (groupLabel ? " in " + groupLabel : "");
      return;
    }

    // Nothing found here: offer the other crop groups if they have matches, otherwise ask the team.
    const elsewhere = current === ALL ? 0 : products.filter(function (p) { return matches(p, words); }).length;
    noteEl.textContent = "No products found for “" + query + "”" + (groupLabel ? " in " + groupLabel : "") + ".";
    gridEl.innerHTML =
      '<div class="search-empty">' +
        (elsewhere
          ? "<p>" + escapeHtml(plural(elsewhere)) + " found in other crop groups.</p>" +
            '<button class="btn btn-primary" type="button" data-show-all>Show results in all products</button>'
          : "<p>Check the spelling, try a shorter word, or ask our team which product suits your crop.</p>" +
            '<div class="search-empty-actions">' +
              '<button class="btn btn-outline" type="button" data-clear-search>Clear search</button>' +
              '<a class="btn btn-cta" href="contact.html?topic=advice">Ask our team</a>' +
            "</div>") +
      "</div>";
  }

  tabsEl.addEventListener("click", function (e) {
    const button = e.target.closest(".tab");
    if (!button) return;
    current = button.getAttribute("data-crop");
    updateAddress();
    renderTabs();
    renderProducts();
  });

  gridEl.addEventListener("click", function (e) {
    if (e.target.closest("[data-show-all]")) {
      current = ALL;
    } else if (e.target.closest("[data-clear-search]")) {
      query = "";
      if (searchEl) { searchEl.value = ""; searchEl.focus(); }
    } else {
      return;
    }
    updateAddress();
    renderTabs();
    renderProducts();
  });

  /* ---------- Search box ---------- */
  let searchTimer = null;
  if (searchEl) {
    const form = searchEl.closest("form");
    if (form) form.addEventListener("submit", function (e) { e.preventDefault(); searchEl.blur(); });

    searchEl.addEventListener("input", function () {
      query = searchEl.value.trim();
      updateAddress();
      renderProducts();
      // Count a search in analytics once the visitor stops typing
      clearTimeout(searchTimer);
      if (query.length >= 2) {
        searchTimer = setTimeout(function () {
          if (typeof trackEvent === "function") trackEvent("product_search", { search_term: query });
        }, 1200);
      }
    });

    searchEl.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && searchEl.value) {
        e.stopPropagation();
        searchEl.value = "";
        query = "";
        updateAddress();
        renderProducts();
      }
    });
  }

  renderTabs();
  noteEl.textContent = "Loading products...";

  loadProducts()
    .then(function (list) { products = list; loaded = true; renderProducts(); })
    .catch(function () { noteEl.textContent = ""; gridEl.innerHTML = productsErrorHtml(); });
})();
