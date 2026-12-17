/* Site settings. Change values here, not inside the other files.
   This file is loaded first on every page. */

// Public address of the website (used for search engines and link previews).
// If you move to your own domain, change it here AND in sitemap.xml, robots.txt and the
// <link rel="canonical"> / og: tags at the top of each page (run: node tools/update-seo.js).
// Also change SITE_BASE in 404.html (repository root), the "page not found" page.
const SITE_URL = "https://rohanajudia.github.io/Mitsuki/frontend/";

// Google Search Console (lets you submit sitemap.xml and see how people find you on Google).
// In Search Console choose "URL prefix", enter SITE_URL, pick "HTML tag", and paste ONLY the
// content="..." value here, e.g. "AbC123xyz...". Then run: node tools/update-seo.js
const GOOGLE_SITE_VERIFICATION = "";

/* Contact details - the ONLY place to change them.
   Every page fills in phone, WhatsApp, Instagram, Amazon, email and address from here
   (any element with a data-contact="..." attribute). */
const CONTACT = {
  phoneDisplay: "+91 84879 29208",
  phoneTel: "+918487929208",          // used in tel: links
  whatsapp: "918487929208",           // country code + number, no + or spaces
  email: "mitsukicrop@gmail.com",
  instagramHandle: "mitsukicrop.in",
  amazonStore: "https://www.amazon.in/stores/MitsukiCropEnergy/page/1672BDCF-DCC5-4D67-9D5C-AD57FBB238A3",
  addressLines: ["H/746, GJ SH 27,", "GIDC Phase-2, Dared,", "Jamnagar, Gujarat 361004"],
  directions: "https://www.google.com/maps/search/?api=1&query=GIDC+Phase-2+Dared+Jamnagar+Gujarat+361004"
};

const SITE_CONFIG = {
  // Where the dealer and contact forms are sent. FormSubmit (formsubmit.co) emails every
  // submission to the address in this link - no server needed.
  // TO HIDE YOUR EMAIL FROM SPAMMERS: open the activation email FormSubmit sent to
  // mitsukicrop@gmail.com, copy the random code it gives you (looks like 7f3c9a1b2d...),
  // and paste it in place of the email address below:
  //   formEndpoint: "https://formsubmit.co/ajax/7f3c9a1b2d..."
  formEndpoint: "https://formsubmit.co/ajax/mitsukicrop@gmail.com",

  // Subject line of the email you receive, per form.
  formSubjects: {
    dealer: "New dealer application - Mitsuki website",
    contact: "New contact message - Mitsuki website"
  }
};

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, function (ch) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
  });
}

/* Amazon logo: Font Awesome Free brand icon "amazon", CC BY 4.0 (https://fontawesome.com/license/free).
   Amazon and the Amazon logo are trademarks of Amazon.com, Inc. */
const AMAZON_ICON = '<svg class="btn-amazon-logo" style="display:inline-block;vertical-align:middle" viewBox="0 0 448 512" width="20" height="22" aria-hidden="true" focusable="false"><path fill="currentColor" d="M257.7 162.7c-48.7 1.8-169.5 15.5-169.5 117.5 0 109.5 138.3 114 183.5 43.2 6.5 10.2 35.4 37.5 45.3 46.8l56.8-56s-32.3-25.3-32.3-52.8l0-147.1C341.5 89 317 32 229.2 32 141.2 32 94.5 87 94.5 136.3l73.5 6.8c16.3-49.5 54.2-49.5 54.2-49.5 40.7-.1 35.5 29.8 35.5 69.1zm0 86.8c0 80-84.2 68-84.2 17.2 0-47.2 50.5-56.7 84.2-57.8l0 40.6zM393.7 413c-7.7 10-70 67-174.5 67S34.7 408.5 10.2 379c-6.8-7.7 1-11.3 5.5-8.3 73.3 44.5 187.8 117.8 372.5 30.3 7.5-3.7 13.3 2 5.5 12zm39.8 2.2c-6.5 15.8-16 26.8-21.2 31-5.5 4.5-9.5 2.7-6.5-3.8s19.3-46.5 12.7-55c-6.5-8.3-37-4.3-48-3.2-10.8 1-13 2-14-.3-2.3-5.7 21.7-15.5 37.5-17.5 15.7-1.8 41-.8 46 5.7 3.7 5.1 0 27.1-6.5 43.1z"/></svg>';
const EXTERNAL_ICON = '<svg class="btn-amazon-ext" style="display:inline-block;vertical-align:middle" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>';

// Inside of a "Shop on Amazon" button: logo, label, and a small "opens a new tab" arrow.
function amazonButtonInner(label) {
  return AMAZON_ICON + '<span class="btn-amazon-text">' + escapeHtml(label) + "</span>" + EXTERNAL_ICON +
    '<span class="visually-hidden"> (opens Amazon.in in a new tab)</span>';
}

function whatsappUrl(text) {
  return "https://wa.me/" + CONTACT.whatsapp + (text ? "?text=" + encodeURIComponent(text) : "");
}

/* Fill in contact details on the page.
   <a data-contact="phone" data-prefix="Call: ">...</a>   -> tel: link, text "Call: +91 ..."
   data-contact = phone | whatsapp | instagram | email | amazon | directions | address
   Add data-keep-text to change only the link and leave the text as written.
   For address, add data-lines to put each line on its own row. */
function fillContactDetails(root) {
  const instagramUrl = "https://www.instagram.com/" + CONTACT.instagramHandle;
  const links = {
    phone:     { href: "tel:" + CONTACT.phoneTel,       text: CONTACT.phoneDisplay },
    whatsapp:  { href: whatsappUrl(),                    text: CONTACT.phoneDisplay },
    instagram: { href: instagramUrl,                     text: CONTACT.instagramHandle },
    email:     { href: "mailto:" + CONTACT.email,        text: CONTACT.email },
    amazon:    { href: CONTACT.amazonStore,              text: null },
    directions:{ href: CONTACT.directions,               text: null }
  };
  (root || document).querySelectorAll("[data-contact]").forEach(function (el) {
    const kind = el.getAttribute("data-contact");
    if (kind === "address") {
      if (el.hasAttribute("data-lines")) {
        el.innerHTML = "";
        CONTACT.addressLines.forEach(function (line, i) {
          if (i) el.appendChild(document.createElement("br"));
          el.appendChild(document.createTextNode(line));
        });
      } else {
        el.textContent = CONTACT.addressLines.join(" ").replace(/,$/, "");
      }
      return;
    }
    const info = links[kind];
    if (!info) return;
    if (el.tagName === "A") el.setAttribute("href", info.href);
    if (info.text !== null && !el.hasAttribute("data-keep-text")) {
      el.textContent = (el.getAttribute("data-prefix") || "") + info.text;
    }
  });
}

fillContactDetails();
