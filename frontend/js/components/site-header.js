/* <site-header> - sticky header with logo, menu and mobile hamburger.
   Edit NAV_LINKS to change the menu on every page at once. */
const NAV_LINKS = [
  { label: "Home",           href: "index.html" },
  { label: "About Us",       href: "about.html" },
  { label: "Products",       href: "products.html" },
  { label: "Dealer Network", href: "dealer-network.html" },
  { label: "Contact Us",     href: "contact.html" }
];

class SiteHeader extends HTMLElement {
  connectedCallback() {
    let page = location.pathname.split("/").pop() || "index.html";
    if (page === "product.html") page = "products.html"; // details page belongs to Products

    const links = NAV_LINKS.map(function (item) {
      const active = item.href === page ? " is-active" : "";
      const current = item.href === page ? ' aria-current="page"' : "";
      return '<li><a class="nav-link' + active + '" href="' + item.href + '"' + current + ">" + item.label + "</a></li>";
    }).join("");

    const SEARCH_ICON = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15zm5.3-2.2L21 21"/></svg>';

    this.innerHTML =
      '<header class="container header-inner">' +
        '<a class="header-logo" href="index.html" aria-label="Mitsuki Crop Energy - Home">' +
          '<img src="images/logo.webp" alt="Mitsuki - Growing Strong" width="128" height="52">' +
        "</a>" +
        '<div class="header-tools">' +
          // Search shortcut: opens a search bar under the header (see openSearch below)
          '<a class="header-search" href="products.html#search" role="button" aria-label="Search products" title="Search products" aria-expanded="false" aria-controls="header-search-panel">' + SEARCH_ICON + "</a>" +
          '<button class="nav-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="main-nav">' +
            "<span></span><span></span><span></span>" +
          "</button>" +
        "</div>" +
        '<nav class="nav" id="main-nav" aria-label="Main">' +
          '<ul class="nav-list">' + links +
            '<li><a class="btn btn-cta nav-cta" href="become-a-dealer.html">Become a Dealer</a></li>' +
          "</ul>" +
        "</nav>" +
      "</header>" +
      // Search bar that drops down under the header; sends the visitor to products.html?q=...
      '<div class="header-search-panel" id="header-search-panel" hidden>' +
        '<form class="container" action="products.html" role="search">' +
          '<label class="visually-hidden" for="header-search-input">Search products</label>' +
          '<input type="search" id="header-search-input" name="q" placeholder="Search products, e.g. NPK" autocomplete="off" enterkeyhint="search">' +
          '<button class="btn btn-primary" type="submit">Search</button>' +
          '<button class="header-search-close" type="button" aria-label="Close search">&times;</button>' +
        "</form>" +
      "</div>" +
      '<div class="nav-backdrop" hidden></div>';

    const toggle = this.querySelector(".nav-toggle");
    const nav = this.querySelector(".nav");
    const backdrop = this.querySelector(".nav-backdrop");

    function setOpen(open, returnFocus) {
      nav.classList.toggle("is-open", open);
      backdrop.hidden = !open;
      document.documentElement.classList.toggle("menu-open", open);   // stops the page behind from scrolling
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      if (!open && returnFocus) toggle.focus();
    }
    const isOpen = function () { return nav.classList.contains("is-open"); };

    toggle.addEventListener("click", function () { setOpen(!isOpen()); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) setOpen(false); });
    backdrop.addEventListener("click", function () { setOpen(false); });          // tap outside the menu
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && isOpen()) setOpen(false, true); });
    window.addEventListener("resize", function () { if (window.innerWidth > 900 && isOpen()) setOpen(false); });

    /* ---------- Search ----------
       Phones only show the keyboard when a box is focused during the tap itself, not after a page load.
       So the search icon focuses a box straight away: the Products page's own search box when we are
       on that page, otherwise a search bar that drops down under the header. */
    const searchLink = this.querySelector(".header-search");
    const panel = this.querySelector(".header-search-panel");
    const panelInput = this.querySelector("#header-search-input");

    function setSearchOpen(open) {
      panel.hidden = !open;
      searchLink.setAttribute("aria-expanded", String(open));
      if (open) panelInput.focus();
    }

    searchLink.addEventListener("click", function (e) {
      e.preventDefault();
      if (isOpen()) setOpen(false);
      const pageSearch = document.getElementById("product-search");
      if (pageSearch) {                       // already on the Products page
        pageSearch.focus({ preventScroll: true });
        pageSearch.select();
        pageSearch.closest("form").scrollIntoView({ block: "start", behavior: "smooth" });
        return;
      }
      setSearchOpen(panel.hidden);
    });
    this.querySelector(".header-search-close").addEventListener("click", function () { setSearchOpen(false); searchLink.focus(); });
    panel.querySelector("form").addEventListener("submit", function (e) {
      if (!panelInput.value.trim()) { e.preventDefault(); panelInput.focus(); }   // nothing typed yet
    });
    panel.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { setSearchOpen(false); searchLink.focus(); }
    });
  }
}

customElements.define("site-header", SiteHeader);
