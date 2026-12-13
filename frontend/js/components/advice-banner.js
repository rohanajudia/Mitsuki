/* <advice-banner> - "Not sure which product fits?" box with three ways to ask the team:
   contact form, WhatsApp and email. Contact details come from CONTACT in js/config.js.
   Usage: <advice-banner></advice-banner>
          <advice-banner product="Sleek Gold"></advice-banner>   (mentions the product in the message) */
class AdviceBanner extends HTMLElement {
  connectedCallback() {
    const product = this.getAttribute("product") || "";
    const about = product ? " I am looking at " + product + "." : "";

    const formUrl = "contact.html?topic=advice" + (product ? "&product=" + encodeURIComponent(product) : "");
    const whatsappText = "Hello Mitsuki, I need advice on which product to use." + about +
      "\nMy crop: \nStage of growth: ";
    const emailUrl = "mailto:" + CONTACT.email +
      "?subject=" + encodeURIComponent("Product advice" + (product ? " - " + product : "")) +
      "&body=" + encodeURIComponent("Hello Mitsuki team,\n\nI need advice on which product to use." + about +
        "\n\nMy crop: \nStage of growth: \nMy location: \n\nThank you.");

    this.innerHTML =
      '<section class="advice-banner" aria-labelledby="advice-title">' +
        '<div class="advice-text">' +
          '<h2 id="advice-title">Not sure which product fits?</h2>' +
          "<p>Tell us your crop and stage of growth and our team will advise you.</p>" +
        "</div>" +
        '<div class="advice-actions">' +
          '<a class="btn btn-cta" href="' + escapeHtml(formUrl) + '">Ask our team</a>' +
          '<a class="btn btn-whatsapp" href="' + escapeHtml(whatsappUrl(whatsappText)) + '" target="_blank" rel="noopener">' +
            WHATSAPP_ICON + "WhatsApp us</a>" +
          '<a class="btn btn-outline" href="' + escapeHtml(emailUrl) + '">Email us</a>' +
        "</div>" +
      "</section>";
  }
}

customElements.define("advice-banner", AdviceBanner);
