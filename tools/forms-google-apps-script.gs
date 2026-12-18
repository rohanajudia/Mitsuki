/* Mitsuki website forms -> Google Sheet + email alert
   ======================================================
   Saves every Contact and Become-a-Dealer form as a new row in your Google Sheet,
   and emails you an alert. Free. Your email address is never shown on the website.

   ONE-TIME SETUP (about 10 minutes)
   1. Go to sheets.google.com (signed in as mitsukicrop@gmail.com) and create a blank
      spreadsheet. Name it "Mitsuki website forms".
   2. In the sheet: Extensions -> Apps Script. Delete everything in the editor, paste this
      whole file, and click the Save icon.
   3. Click Deploy -> New deployment. Click the gear next to "Select type" -> Web app.
        Description:     Website forms
        Execute as:      Me
        Who has access:  Anyone
      Click Deploy. Google asks you to authorise: choose your account -> Advanced ->
      "Go to ... (unsafe)" -> Allow. (It says unsafe only because you wrote the script
      yourself; it can only reach this one sheet and send email from your account.)
   4. Copy the "Web app URL" (it starts with https://script.google.com/macros/s/ and ends
      with /exec) and send it to your web developer, or paste it into formEndpoint in
      frontend/js/config.js.

   CHANGING THIS SCRIPT LATER: after saving, Deploy -> Manage deployments -> edit (pencil)
   -> Version: New version -> Deploy. The web app URL stays the same. */

const NOTIFY_EMAIL = "mitsukicrop@gmail.com";   // where the alerts go (stays private: only in your Google account)

const FORMS = {
  contact: { sheet: "Contact messages",    subject: "New contact message - Mitsuki website" },
  dealer:  { sheet: "Dealer applications", subject: "New dealer application - Mitsuki website" }
};

const MAX_FIELDS = 25;          // a real form has far fewer
const MAX_LENGTH = 3000;        // characters per field
const MIN_SECONDS = 3;          // people take longer than this to fill a form; bots don't
const MAX_PER_10_MIN = 20;      // all forms together; stops floods

function doPost(e) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return reply(false, "Busy, please try again.");
  try {
    const p = (e && e.parameter) || {};
    const form = FORMS[p._form];
    if (!form) return reply(false, "Unknown form.");

    // Spam checks. Bots get a normal "thank you" so they don't learn anything.
    if (p.website) return reply(true);                                 // hidden trap field was filled
    if (Number(p._elapsed || 0) < MIN_SECONDS * 1000) return reply(true); // sent too fast

    const cache = CacheService.getScriptCache();
    const count = Number(cache.get("count") || 0);
    if (count >= MAX_PER_10_MIN) return reply(false, "Too many messages right now. Please call or WhatsApp us.");
    cache.put("count", String(count + 1), 600);

    let fields;
    try { fields = JSON.parse(p._fields || "[]"); } catch (err) { return reply(false, "Bad request."); }
    if (!Array.isArray(fields) || fields.length === 0 || fields.length > MAX_FIELDS) return reply(false, "Bad request.");
    fields = fields.map(function (f) {
      return [clean(f && f[0]).slice(0, 80), clean(f && f[1]).slice(0, MAX_LENGTH)];
    }).filter(function (f) { return f[0]; });

    saveRow(form.sheet, fields);
    sendAlert(form.subject, fields);
    return reply(true);
  } catch (err) {
    console.error(err);
    return reply(false, "Server error.");
  } finally {
    lock.releaseLock();
  }
}

// Answer for a quick check in the browser: open the web app URL and you should see this.
function doGet() {
  return ContentService.createTextOutput("Mitsuki website forms are connected.");
}

function saveRow(sheetName, fields) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName(sheetName) || book.insertSheet(sheetName);
  let headers = sheet.getLastColumn() ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0] : [];
  if (headers.length === 0) {
    headers = ["Received (IST)"];
    sheet.getRange(1, 1).setValue(headers[0]).setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  // Add a column for any new field
  fields.forEach(function (f) {
    if (headers.indexOf(f[0]) === -1) {
      headers.push(f[0]);
      sheet.getRange(1, headers.length).setValue(f[0]).setFontWeight("bold");
    }
  });
  const row = headers.map(function (h, i) {
    if (i === 0) return Utilities.formatDate(new Date(), "Asia/Kolkata", "dd-MM-yyyy HH:mm");
    const f = fields.find(function (x) { return x[0] === h; });
    return f ? safeCell(f[1]) : "";
  });
  sheet.appendRow(row);
}

function sendAlert(subject, fields) {
  const rows = fields.map(function (f) {
    return "<tr><th align='left' style='padding:6px 12px;background:#f2f7ee'>" + html(f[0]) +
           "</th><td style='padding:6px 12px'>" + html(f[1]).replace(/\n/g, "<br>") + "</td></tr>";
  }).join("");
  const email = (fields.find(function (f) { return /e-?mail/i.test(f[0]); }) || [])[1] || "";
  const options = {
    to: NOTIFY_EMAIL,
    subject: subject,
    htmlBody: "<table style='border-collapse:collapse;font-family:Arial,sans-serif'>" + rows + "</table>" +
              "<p style='color:#666;font-family:Arial,sans-serif'>Saved in your Google Sheet: " + html(SpreadsheetApp.getActiveSpreadsheet().getUrl()) + "</p>",
    name: "Mitsuki website"
  };
  if (/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) options.replyTo = email;
  MailApp.sendEmail(options);
}

function clean(value) {
  return String(value == null ? "" : value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim();
}

// Stop "formula injection": a cell starting with = + - @ would run as a formula in the sheet.
function safeCell(value) {
  return /^[=+\-@]/.test(value) ? "'" + value : value;
}

function html(value) {
  return String(value).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

function reply(success, message) {
  return ContentService
    .createTextOutput(JSON.stringify({ success: success, message: message || "" }))
    .setMimeType(ContentService.MimeType.JSON);
}
