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
  addressLines: ["H/746, GJ SH 27,", "GIDC Phase-2, Dared,", "Jamnagar, Gujarat 361004"]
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

function whatsappUrl(text) {
  return "https://wa.me/" + CONTACT.whatsapp + (text ? "?text=" + encodeURIComponent(text) : "");
}

/* Fill in contact details on the page.
   <a data-contact="phone" data-prefix="Call: ">...</a>   -> tel: link, text "Call: +91 ..."
   data-contact = phone | whatsapp | instagram | email | amazon | address
   Add data-keep-text to change only the link and leave the text as written.
   For address, add data-lines to put each line on its own row. */
function fillContactDetails(root) {
  const instagramUrl = "https://www.instagram.com/" + CONTACT.instagramHandle;
  const links = {
    phone:     { href: "tel:" + CONTACT.phoneTel,       text: CONTACT.phoneDisplay },
    whatsapp:  { href: whatsappUrl(),                    text: CONTACT.phoneDisplay },
    instagram: { href: instagramUrl,                     text: CONTACT.instagramHandle },
    email:     { href: "mailto:" + CONTACT.email,        text: CONTACT.email },
    amazon:    { href: CONTACT.amazonStore,              text: null }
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
