#!/usr/bin/env node
/* Stops phones and browsers using an old saved copy of a CSS or JS file after an update.

   Adds ?v=<fingerprint> to every css/ and js/ link in the pages. The fingerprint comes from the
   file's contents, so it changes only when that file changes, and browsers then fetch the new copy.

       node tools/version-assets.js      (update-seo.js also runs this)

   Run it after changing any file in frontend/css or frontend/js. */
"use strict";

const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const ROOT = path.join(__dirname, "..");
const SITE_DIR = path.join(ROOT, "frontend");

const pages = fs.readdirSync(SITE_DIR).filter(function (f) { return f.endsWith(".html"); })
  .map(function (f) { return path.join(SITE_DIR, f); })
  .concat([path.join(ROOT, "404.html")])
  .filter(function (f) { return fs.existsSync(f); });

const cache = {};
function fingerprint(rel) {
  if (!(rel in cache)) {
    const file = path.join(SITE_DIR, rel);
    cache[rel] = fs.existsSync(file)
      ? crypto.createHash("md5").update(fs.readFileSync(file)).digest("hex").slice(0, 8)
      : null;
  }
  return cache[rel];
}

// href="css/x.css" | src="js/x.js" | the same under /Mitsuki/frontend/ (404 page), with or without an old ?v=
const LINK = /\b(href|src)="((?:\/Mitsuki\/frontend\/)?)((?:css|js)\/[^"?#]+\.(?:css|js))(?:\?v=[^"]*)?"/g;

let changed = 0;
pages.forEach(function (page) {
  const html = fs.readFileSync(page, "utf8");
  const updated = html.replace(LINK, function (all, attr, prefix, rel) {
    const v = fingerprint(rel);
    return v ? attr + '="' + prefix + rel + "?v=" + v + '"' : all;
  });
  if (updated !== html) { fs.writeFileSync(page, updated); changed++; }
});
console.log("version-assets: " + changed + " page(s) updated");
