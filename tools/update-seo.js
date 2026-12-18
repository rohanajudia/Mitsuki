#!/usr/bin/env node
/* Updates the search-engine and link-preview settings of the website.

   Run it from the repository folder after you change SITE_URL in frontend/js/config.js,
   or after you add, remove or rename products in frontend/data/products.json:

       node tools/update-seo.js

   It rewrites:
     frontend/sitemap.xml   - list of every page and product, for Google Search Console
     frontend/robots.txt    - tells search engines where the sitemap is
     the block between <!-- seo:start --> and <!-- seo:end --> at the top of every page
     (canonical address, and the title/description/picture shown when a link is shared)
   and then runs security-headers.js (browser security settings in every page) and
   version-assets.js (adds ?v= fingerprints to CSS/JS links). */
"use strict";

const fs = require("fs");
const path = require("path");

const SITE_DIR = path.join(__dirname, "..", "frontend");
const SHARE_IMAGE = "images/og-image.jpg";   // 1200 x 630 picture used for link previews
const SITE_NAME = "Mitsuki Crop Energy";

// Pages listed in the sitemap, most important first. product.html is handled per product.
const PAGES = [
  "index.html", "products.html", "about.html",
  "become-a-dealer.html", "contact.html", "privacy.html", "terms.html"
];

// Read SITE_URL and CONTACT from the website's own settings file
const vm = require("vm");
const sandbox = { document: { querySelectorAll: function () { return []; } } };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(SITE_DIR, "js", "config.js"), "utf8") +
  "\nthis.SITE_URL = SITE_URL; this.CONTACT = CONTACT; this.GSV = GOOGLE_SITE_VERIFICATION;", sandbox);
const SITE_URL = sandbox.SITE_URL.endsWith("/") ? sandbox.SITE_URL : sandbox.SITE_URL + "/";
const CONTACT = sandbox.CONTACT;

const products = JSON.parse(fs.readFileSync(path.join(SITE_DIR, "data", "products.json"), "utf8")).products;

function esc(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function pageUrl(file) {
  return SITE_URL + (file === "index.html" ? "" : file);
}

/* ---------- sitemap.xml ---------- */
const urls = PAGES.map(pageUrl).concat(
  products.map(function (p) { return SITE_URL + "product.html?slug=" + encodeURIComponent(p.slug); })
);
const sitemap =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(function (u) { return "  <url><loc>" + esc(u) + "</loc></url>"; }).join("\n") +
  "\n</urlset>\n";
fs.writeFileSync(path.join(SITE_DIR, "sitemap.xml"), sitemap);

/* ---------- robots.txt ---------- */
fs.writeFileSync(path.join(SITE_DIR, "robots.txt"),
  "# Search engines only read robots.txt at the root of a domain (for example\n" +
  "# https://www.example.com/robots.txt). While the site lives in a sub-folder, submit\n" +
  "# sitemap.xml in Google Search Console instead.\n" +
  "User-agent: *\n" +
  "Allow: /\n\n" +
  "Sitemap: " + SITE_URL + "sitemap.xml\n");

/* ---------- <head> tags on every page ---------- */
const htmlFiles = fs.readdirSync(SITE_DIR).filter(function (f) { return f.endsWith(".html"); });
htmlFiles.forEach(function (file) {
  const full = path.join(SITE_DIR, file);
  let html = fs.readFileSync(full, "utf8");

  const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || SITE_NAME;
  const isProduct = file === "product.html";   // product page sets its own address in js/product-page.js

  const lines = [];
  if (!isProduct) lines.push('<link rel="canonical" href="' + esc(pageUrl(file)) + '">');
  lines.push('<meta property="og:site_name" content="' + SITE_NAME + '">');
  lines.push('<meta property="og:type" content="' + (isProduct ? "product" : "website") + '">');
  if (!isProduct) lines.push('<meta property="og:url" content="' + esc(pageUrl(file)) + '">');
  lines.push('<meta property="og:image" content="' + esc(SITE_URL + SHARE_IMAGE) + '">');
  lines.push('<meta property="og:image:width" content="1200">');
  lines.push('<meta property="og:image:height" content="630">');
  lines.push('<meta property="og:locale" content="en_IN">');
  lines.push('<meta name="twitter:card" content="summary_large_image">');
  lines.push('<meta name="twitter:title" content="' + esc(title.replace(/&amp;/g, "&")) + '">');
  if (file === "index.html" && sandbox.GSV) {
    lines.push('<meta name="google-site-verification" content="' + esc(sandbox.GSV) + '">');
  }
  if (file === "index.html") {
    // Business details for Google (name, address, phone, social profiles)
    const address = CONTACT.addressLines.join(" ").replace(/,$/, "");
    const business = {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: SITE_URL + "images/logo.webp",
      telephone: CONTACT.phoneTel,
      email: CONTACT.email,
      address: {
        "@type": "PostalAddress",
        streetAddress: address.replace(/,?\s*Jamnagar.*$/, ""),
        addressLocality: "Jamnagar",
        addressRegion: "Gujarat",
        postalCode: (address.match(/\b\d{6}\b/) || [""])[0],
        addressCountry: "IN"
      },
      sameAs: ["https://www.instagram.com/" + CONTACT.instagramHandle, CONTACT.amazonStore]
    };
    lines.push('<script type="application/ld+json">' + JSON.stringify(business).replace(/</g, "\\u003c") + "</script>");
  }

  const block = "<!-- seo:start (generated by tools/update-seo.js - do not edit by hand) -->\n  " +
    lines.join("\n  ") + "\n  <!-- seo:end -->";

  if (html.includes("<!-- seo:start")) {
    html = html.replace(/<!-- seo:start[\s\S]*?<!-- seo:end -->/, block);
  } else {
    // Insert right after the last og: tag written by hand (og:title / og:description)
    html = html.replace(/(<meta property="og:description"[^>]*>)/, "$1\n  " + block);
  }
  fs.writeFileSync(full, html);
});

console.log("SITE_URL: " + SITE_URL);

// Also add the security settings, and refresh the ?v= fingerprints on CSS/JS links
// (version-assets runs last, so it also covers anything above)
require("./security-headers.js");
require("./version-assets.js");
console.log("sitemap.xml: " + urls.length + " addresses");
console.log("Updated " + htmlFiles.length + " pages");
