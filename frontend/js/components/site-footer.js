/* <site-footer> - footer shown on every page, plus the floating WhatsApp button.
   CONTACT is also used by the forms and the product page: change the number here only. */
const CONTACT = {
  phoneDisplay: "+91 84879 29208",
  phoneTel: "+918487929208",        // used in tel: links
  whatsapp: "918487929208",         // country code + number, no + or spaces
  amazonStore: "https://www.amazon.in/stores/MitsukiCropEnergy/page/1672BDCF-DCC5-4D67-9D5C-AD57FBB238A3"
};

function whatsappUrl(text) {
  return "https://wa.me/" + CONTACT.whatsapp + (text ? "?text=" + encodeURIComponent(text) : "");
}

const WHATSAPP_ICON =
  '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path fill="currentColor" d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 21.5h-.01a9.4 9.4 0 0 1-4.8-1.32l-.34-.2-3.57.94.95-3.48-.22-.36a9.43 9.43 0 1 1 8 4.42zm8.02-17.45A11.27 11.27 0 0 0 12.05.75C5.8.75.72 5.83.72 12.08c0 2 .52 3.95 1.52 5.66L.62 23.25l5.65-1.48a11.3 11.3 0 0 0 5.78 1.47h.01c6.24 0 11.33-5.08 11.33-11.33 0-3.03-1.18-5.87-3.32-8.01z"/></svg>';

class SiteFooter extends HTMLElement {
  connectedCallback() {
    const year = new Date().getFullYear();

    this.innerHTML =
      '<footer class="footer">' +
        '<div class="container footer-grid">' +
          "<div>" +
            '<img class="footer-logo" src="images/logo.webp" alt="Mitsuki - Growing Strong" width="137" height="56" loading="lazy">' +
            "<p>Crop nutrition for fruits, vegetables, field crops and nurseries.</p>" +
          "</div>" +
          "<div>" +
            "<h3>Quick links</h3>" +
            "<ul>" +
              '<li><a href="index.html">Home</a></li>' +
              '<li><a href="about.html">About Us</a></li>' +
              '<li><a href="products.html">Products</a></li>' +
              '<li><a href="dealer-network.html">Dealer Network</a></li>' +
              '<li><a href="become-a-dealer.html">Become a Dealer</a></li>' +
              '<li><a href="contact.html">Contact Us</a></li>' +
            "</ul>" +
          "</div>" +
          "<div>" +
            "<h3>Contact</h3>" +
            "<address>Resident Zone, H/746, GJ SH 27,<br>GIDC Phase-2, Dared,<br>Jamnagar, Gujarat 361004</address>" +
            '<p><a href="tel:' + CONTACT.phoneTel + '">Call: ' + CONTACT.phoneDisplay + "</a><br>" +
            '<a href="' + whatsappUrl() + '" target="_blank" rel="noopener">WhatsApp: ' + CONTACT.phoneDisplay + "</a></p>" +
            '<p><a href="https://www.instagram.com/mitsukicrop.in" target="_blank" rel="noopener">Instagram: mitsukicrop.in</a><br>' +
            '<a href="' + CONTACT.amazonStore + '" target="_blank" rel="noopener">Buy online: Mitsuki on Amazon</a></p>' +
          "</div>" +
        "</div>" +
        '<div class="container footer-bottom">' +
          "<div>&copy; " + year + " Mitsuki Crop Energy. All rights reserved.</div>" +
          '<nav class="footer-legal" aria-label="Legal">' +
            '<a href="privacy.html">Privacy Policy</a>' +
            '<a href="terms.html">Terms of Use</a>' +
            '<button type="button" data-cookie-settings>Cookie settings</button>' +
          "</nav>" +
        "</div>" +
      "</footer>" +
      '<a class="whatsapp-float" href="' + whatsappUrl("Hello Mitsuki, I have a question.") + '" target="_blank" rel="noopener" aria-label="Chat with us on WhatsApp">' +
        WHATSAPP_ICON + '<span class="whatsapp-float-text">WhatsApp us</span>' +
      "</a>";
  }
}

customElements.define("site-footer", SiteFooter);
