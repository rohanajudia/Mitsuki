/* Loads the product list from data/products.json.
   Used by the products page and the home page carousel.
   Edit products in data/products.json, not in JavaScript.
   Fields per product: slug, crop, name, summary, description, image, featured (true/false).
   Optional, shown on the product page only when filled in:
     "benefits": ["...", "..."], "applicationMethod": "...", "dosage": "..."
   After adding, removing or renaming a product, run: node tools/update-seo.js (updates sitemap.xml).
   Optional per product: "amazonUrl": "https://www.amazon.in/dp/XXXXXXXXXX" shows a "Buy on Amazon"
   button for that exact listing; without it the button opens the Mitsuki Amazon store. */
const PRODUCTS_URL = "data/products.json";

function loadProducts() {
  return fetch(PRODUCTS_URL)
    .then(function (response) {
      if (!response.ok) throw new Error("HTTP " + response.status);
      return response.json();
    })
    .then(function (data) { return data.products || []; });
}

/* Friendly message when products cannot load */
function productsErrorHtml() {
  const openedAsFile = location.protocol === "file:";
  const help = openedAsFile
    ? "This page was opened as a file. Browsers block loading products.json that way. Open it through a local web server instead, for example Live Server in VS Code, or run python3 -m http.server inside the site folder and open http://localhost:8000."
    : "Please check your connection and refresh the page.";
  return '<p class="load-error" role="alert"><strong>Products could not be loaded.</strong> ' + escapeHtml(help) + "</p>";
}
