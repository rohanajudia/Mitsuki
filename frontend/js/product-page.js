/* Product details page: product.html?slug=tripple-bloom
   Reads the product from data/products.json (see js/data/products-loader.js). */
(function () {
  "use strict";

  const root = document.getElementById("product-root");
  if (!root) return;

  const slug = new URLSearchParams(location.search).get("slug");

  function messageHtml(title, text) {
    return '<div class="detail-message"><h1>' + escapeHtml(title) + "</h1><p>" + escapeHtml(text) + '</p>' +
      '<a class="btn btn-primary" href="products.html">Back to products</a></div>';
  }

  function blockHtml(title, content) {
    return '<div class="detail-block"><h2>' + title + "</h2>" + content + "</div>";
  }

  /* Page address, description and link-preview tags for this product (search engines read these) */
  function setHeadTags(product) {
    const url = SITE_URL + "product.html?slug=" + encodeURIComponent(product.slug);
    const description = product.summary || product.name;
    const isPhoto = !/\.svg$/i.test(product.image);   // link previews cannot show SVG pictures

    function setMeta(attr, key, value) {
      let el = document.querySelector("meta[" + attr + '="' + key + '"]');
      if (!el) { el = document.createElement("meta"); el.setAttribute(attr, key); document.head.appendChild(el); }
      el.setAttribute("content", value);
    }

    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.appendChild(canonical); }
    canonical.href = url;

    setMeta("name", "description", description);
    setMeta("property", "og:url", url);
    setMeta("property", "og:title", document.title);
    setMeta("property", "og:description", description);
    setMeta("name", "twitter:title", document.title);
    if (isPhoto) {
      setMeta("property", "og:image", SITE_URL + product.image);
      document.querySelectorAll('meta[property="og:image:width"], meta[property="og:image:height"]').forEach(function (el) { el.remove(); });
    }
  }

  function render(product, all) {
    const crop = CROPS.find(function (c) { return c.slug === product.crop; });
    const cropName = crop ? crop.name : "";

    document.title = product.name + " - Mitsuki Crop Energy";
    if (typeof trackEvent === "function") trackEvent("product_view", { product_name: product.name, crop: product.crop });
    setHeadTags(product);

    let info = "";
    if (product.benefits && product.benefits.length) {
      info += blockHtml("Key benefits", '<ul class="tick-list">' +
        product.benefits.map(function (b) { return "<li>" + escapeHtml(b) + "</li>"; }).join("") + "</ul>");
    }
    if (product.applicationMethod) info += blockHtml("Application method", "<p>" + escapeHtml(product.applicationMethod) + "</p>");
    if (product.dosage) info += blockHtml("Dosage", "<p>" + escapeHtml(product.dosage) + "</p>");
    if (product.applicationMethod || product.dosage) info += '<p class="detail-disclaimer">Dosage and use shown here are a general guide. Always read the product label before use, and follow local agricultural advice for your crop and soil.</p>';

    const related = all.filter(function (p) { return p.crop === product.crop && p.slug !== product.slug; }).slice(0, 4);

    root.innerHTML =
      '<nav class="breadcrumb" aria-label="Breadcrumb">' +
        '<a href="index.html">Home</a><span aria-hidden="true">&rsaquo;</span>' +
        '<a href="products.html">Products</a><span aria-hidden="true">&rsaquo;</span>' +
        '<a href="products.html?crop=' + encodeURIComponent(product.crop) + '">' + escapeHtml(cropName) + "</a>" +
        '<span aria-hidden="true">&rsaquo;</span><span aria-current="page">' + escapeHtml(product.name) + "</span>" +
      "</nav>" +
      '<div class="product-detail-grid">' +
        '<div class="product-detail-image">' +
          '<img src="' + escapeHtml(product.image) + '" alt="' + escapeHtml(product.name) + '" width="640" height="480">' +
        "</div>" +
        '<div class="product-detail-info">' +
          '<p class="detail-crop">' + escapeHtml(cropName) + "</p>" +
          "<h1>" + escapeHtml(product.name) + "</h1>" +
          '<p class="detail-description">' + escapeHtml(product.description || product.summary || "") + "</p>" +
          info +
          '<div class="detail-actions">' +
            '<a class="btn btn-amazon" href="' + escapeHtml(product.amazonUrl || CONTACT.amazonStore) + '" target="_blank" rel="noopener">' +
              amazonButtonInner(product.amazonUrl ? "Buy on Amazon" : "Shop on Amazon") + "</a>" +
            '<a class="btn btn-whatsapp" href="' + whatsappUrl("Hello Mitsuki, I would like to know more about " + product.name + ".") + '" target="_blank" rel="noopener">' +
              WHATSAPP_ICON + "Ask on WhatsApp</a>" +
          "</div>" +
          '<p class="detail-buy-note">' +
            (product.amazonUrl ? "Buy this product" : "See our products") +
            " on Amazon.in. It opens in a new tab, so you can come back here anytime.</p>" +
        "</div>" +
      "</div>" +
      '<advice-banner class="detail-advice" product="' + escapeHtml(product.name) + '"></advice-banner>' +
      (related.length
        ? '<div class="related"><div class="section-head"><h2>More in ' + escapeHtml(cropName) + '</h2></div>' +
          '<div class="carousel-track">' + related.map(productCardHtml).join("") + "</div></div>"
        : "");
  }

  // Space was reserved while loading (css/base.css); release it once something is shown.
  function doneLoading() { root.classList.remove("is-loading"); }

  if (!slug) {
    doneLoading();
    root.innerHTML = messageHtml("Product not found", "No product was selected.");
    return;
  }

  loadProducts()
    .then(function (all) {
      const product = all.find(function (p) { return p.slug === slug; });
      if (!product) {
        document.title = "Product not found - Mitsuki Crop Energy";
        root.innerHTML = messageHtml("Product not found", "We could not find that product. It may have been removed.");
        return;
      }
      render(product, all);
    })
    .catch(function () { root.innerHTML = productsErrorHtml(); })
    .then(doneLoading);
})();
