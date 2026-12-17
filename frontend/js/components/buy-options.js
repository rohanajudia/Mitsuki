/* <buy-options> - "Ways to buy Mitsuki": order online, or talk to the team.
   Links come from CONTACT in js/config.js.
   Optional attribute: hide="online" or hide="talk" leaves out that card. */
class BuyOptions extends HTMLElement {
  connectedCallback() {
    const hide = (this.getAttribute("hide") || "").split(/\s+/);

    const ICONS = {
      cart: '<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6.2"/><circle cx="10" cy="20.5" r="1.3"/><circle cx="17" cy="20.5" r="1.3"/>',
      chat: '<path d="M21 12a8 8 0 0 1-11.8 7L4 20.5l1.5-4.9A8 8 0 1 1 21 12z"/><path d="M8.5 10.5h7M8.5 13.5h4.5"/>',
    };
    function icon(name) {
      return '<span class="buy-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">' + ICONS[name] + "</svg></span>";
    }

    const cards = [
      {
        key: "online",
        html: icon("cart") +
          "<h3>Order online</h3>" +
          "<p>Order Mitsuki products from our store on Amazon.in.</p>" +
          '<div class="buy-actions"><a class="btn btn-amazon" href="' + escapeHtml(CONTACT.amazonStore) + '" target="_blank" rel="noopener">' + amazonButtonInner("Shop on Amazon") + "</a></div>"
      },
      {
        key: "talk",
        html: icon("chat") +
          "<h3>Talk to our team</h3>" +
          "<p>Call or WhatsApp us for product advice, prices and availability.</p>" +
          '<div class="buy-actions">' +
            '<a class="btn btn-whatsapp" href="' + whatsappUrl("Hello Mitsuki, I would like to buy your products.") + '" target="_blank" rel="noopener">' + (typeof WHATSAPP_ICON === "string" ? WHATSAPP_ICON : "") + "WhatsApp</a>" +
            '<a class="btn btn-outline" href="tel:' + escapeHtml(CONTACT.phoneTel) + '">Call ' + escapeHtml(CONTACT.phoneDisplay) + "</a>" +
          "</div>"
      }
    ].filter(function (c) { return hide.indexOf(c.key) === -1; });

    this.innerHTML = '<div class="buy-grid buy-grid-' + cards.length + '">' +
      cards.map(function (c) { return '<div class="buy-card">' + c.html + "</div>"; }).join("") +
      "</div>";
  }
}

customElements.define("buy-options", BuyOptions);
