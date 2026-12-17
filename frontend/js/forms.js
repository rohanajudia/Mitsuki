/* Form handling for every <form data-form> on the site (dealer + contact).
   - Inline error messages next to each field
   - Phone / PIN fields accept digits only
   - Emails each submission through FormSubmit (SITE_CONFIG.formEndpoint), no server needed */
// Change this date whenever privacy.html is updated, so each email shows which version was agreed to.
const PRIVACY_POLICY_VERSION = "13 December 2026";

(function () {
  "use strict";

  function setError(input, message) {
    const wrap = input.closest(".field");
    if (!wrap) return;
    let el = wrap.querySelector(".field-error");
    if (!el) {
      el = document.createElement("p");
      el.className = "field-error";
      el.id = input.id + "-error";
      wrap.appendChild(el);
    }
    el.textContent = message || "";
    wrap.classList.toggle("has-error", Boolean(message));
    if (message) {
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", el.id);
    } else {
      input.removeAttribute("aria-invalid");
      input.removeAttribute("aria-describedby");
    }
  }

  function errorMessage(input) {
    const v = input.validity;
    if (v.valueMissing) return input.getAttribute("data-msg-required") || "This field is required.";
    if (v.typeMismatch || v.patternMismatch || v.tooShort) return input.getAttribute("data-msg-invalid") || "Please check this value.";
    return "";
  }

  function check(input) {
    const message = errorMessage(input);
    setError(input, message);
    return !message;
  }

  function showStatus(form, type, text) {
    const el = form.querySelector(".form-status");
    if (!el) return;
    el.className = "form-status is-visible is-" + type;
    el.textContent = text;
    if (type === "success") {
      // Offer a faster route, and make sure the message is on screen
      const more = document.createElement("span");
      more.className = "form-status-more";
      more.innerHTML = 'Need a faster reply? <a href="' + escapeHtml(whatsappUrl("Hello Mitsuki, I just sent a message from your website.")) +
        '" target="_blank" rel="noopener">Message us on WhatsApp</a>.';
      el.appendChild(more);
    }
    if (type !== "info") el.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  function successText(form) {
    const nameField = form.elements.full_name;
    const isDealer = form.getAttribute("data-form") === "dealer";
    return "Thank you" + (nameField && nameField.value ? ", " + nameField.value.trim() : "") + ". " +
      (isDealer ? "We have received your application and will contact you soon."
                : "We have received your message and will get back to you soon.");
  }

  // Human-readable name of a field for the email ("Full name" instead of "full_name")
  function fieldLabel(form, input) {
    const label = input.id && form.querySelector('label[for="' + input.id + '"]');
    if (!label) return input.name;
    return label.textContent.replace("*", "").replace(/\s*\(optional\)\s*/i, "").trim();
  }

  function send(form) {
    const button = form.querySelector('button[type="submit"]');
    const kind = form.getAttribute("data-form");

    // Spam trap: real people never fill the hidden "website" field. Pretend it worked.
    if (form.elements.website && form.elements.website.value) {
      showStatus(form, "success", successText(form));
      form.reset();
      return;
    }

    const payload = {
      _subject: (SITE_CONFIG.formSubjects && SITE_CONFIG.formSubjects[kind]) || "New message - Mitsuki website",
      _template: "table",
      _captcha: "false"
    };
    Array.from(form.elements).forEach(function (input) {
      if (!input.name || input.name === "website" || input.type === "submit") return;
      if (input.name === "consent") return;              // recorded separately below
      payload[fieldLabel(form, input)] = input.value.trim();
    });
    // Record of consent (DPDP Act): what was agreed to, and when
    payload["Consent"] = form.elements.consent && form.elements.consent.checked
      ? "Yes - agreed to Privacy Policy (version " + PRIVACY_POLICY_VERSION + ") on " +
        new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) + " IST"
      : "No";
    if (form.elements.email && form.elements.email.value) payload._replyto = form.elements.email.value.trim();
    payload["Sent from page"] = location.href;

    const label = button.textContent;
    button.disabled = true;
    button.classList.add("is-busy");
    button.setAttribute("aria-busy", "true");
    button.textContent = "Sending\u2026";
    showStatus(form, "info", "Sending your details\u2026");

    fetch(SITE_CONFIG.formEndpoint, {
      method: "POST",
      headers: { "Accept": "application/json" },
      body: new URLSearchParams(payload)     // form-encoded: the format FormSubmit handles most reliably
    })
      .then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (data) {
          return { ok: response.ok, data: data };
        });
      })
      .then(function (result) {
        if (result.ok && String(result.data.success) === "true") {
          const message = successText(form);   // read the name before the form is cleared
          form.reset();
          showStatus(form, "success", message);
          if (typeof trackEvent === "function") trackEvent("generate_lead", { form_type: kind });
        } else {
          if (result.data && result.data.message) console.warn("Form service:", result.data.message);
          showStatus(form, "error", "We could not send your message. Please try again, or call us on " + CONTACT.phoneDisplay + ".");
        }
      })
      .catch(function () {
        showStatus(form, "error", "We could not reach the server. Please try again, or call us on " + CONTACT.phoneDisplay + ".");
      })
      .then(function () {
        button.disabled = false;
        button.classList.remove("is-busy");
        button.removeAttribute("aria-busy");
        button.textContent = label;
      });
  }

  function setUp(form) {
    form.setAttribute("novalidate", "");

    // State dropdown
    const stateSelect = form.querySelector("select[data-states]");
    if (stateSelect && typeof INDIAN_STATES !== "undefined") {
      stateSelect.innerHTML = '<option value="">Select state</option>' +
        INDIAN_STATES.map(function (s) { return '<option value="' + s + '">' + s + "</option>"; }).join("");
    }

    // Digits-only fields (phone, PIN code).
    // The length limit is applied here instead of by maxlength, because maxlength cuts a pasted
    // "+91 98765 43210" down to "+91 98765 " BEFORE the spaces and +91 can be removed.
    form.querySelectorAll("[data-digits]").forEach(function (input) {
      const max = Number(input.getAttribute("maxlength")) || 0;
      input.removeAttribute("maxlength");
      input.addEventListener("input", function () {
        let digits = input.value.replace(/\D/g, "");
        // Phone: drop the +91 country code or a leading 0 ("+91 98765 43210", "098765 43210")
        if (input.type === "tel" && max === 10 && digits.length > 10) digits = digits.replace(/^(91|0)/, "");
        if (max) digits = digits.slice(0, max);
        if (digits !== input.value) input.value = digits;
      });
    });

    // Pre-fill the contact message when arriving from a product's Enquire button
    // (?product=...) or from the "Ask our team" advice box (?topic=advice).
    const messageField = form.elements.message;
    const params = new URLSearchParams(location.search);
    const product = params.get("product");
    if (messageField && !messageField.value) {
      if (params.get("topic") === "advice") {
        messageField.value = "I need advice on which product to use." +
          (product ? " I am looking at " + product + "." : "") +
          "\nMy crop: \nStage of growth: ";
      } else if (product) {
        messageField.value = "I would like to enquire about " + product + ".";
      }
      // Arrived from "Enquire now" / "Ask our team": bring the form into view (it is below
      // the contact details on phones), so the visitor sees their message is ready.
      if (messageField.value) {
        requestAnimationFrame(function () { form.scrollIntoView({ block: "start" }); });
      }
    }

    const fields = Array.from(form.querySelectorAll("input, select, textarea")).filter(function (input) {
      return input.name !== "website";   // hidden spam trap, not a real field
    });
    fields.forEach(function (input) {
      input.addEventListener("blur", function () { check(input); });
      input.addEventListener("input", function () {
        if (input.closest(".field").classList.contains("has-error")) check(input);
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      const invalid = fields.filter(function (input) { return !check(input); });
      if (invalid.length) {
        invalid[0].focus();
        showStatus(form, "error", "Please fix the highlighted fields.");
        return;
      }
      send(form);
    });
  }

  document.querySelectorAll("form[data-form]").forEach(setUp);
})();
