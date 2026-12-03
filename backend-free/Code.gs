/**
 * Veenu Mehandi: free backend on Google Apps Script + Google Sheets.
 * - ADMIN PANEL API (admin.html): orders, products, prices, photos, site text. See ADMIN-SETUP.md.
 * - Website posts each order here -> saved as a row in the "Orders" sheet
 * - Customer gets an "order received" email at once, Veenu gets a "new order" email
 * - Veenu opens the sheet: sets Status = Paid -> customer gets "payment confirmed" email
 * - Veenu types Courier + Tracking ID and sets Status = Shipped -> customer gets tracking email
 * Run setup() once (see SETUP.md). Cost: Rs 0.
 */
var SHOP = "Veenu Mehandi";
var HEAD = ["Order ID","Time","Name","Phone","Email","Items","Subtotal","Shipping","Total","UTR","Address","Notes",
            "Status","Courier","Tracking ID","Tracking link (optional)","Emails sent"];
var COL = {}; HEAD.forEach(function (h, i) { COL[h] = i + 1; });

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName("Orders") || ss.insertSheet("Orders");
}

function setup() {
  var sh = sheet_();
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEAD);
    sh.getRange(1, 1, 1, HEAD.length).setFontWeight("bold").setBackground("#c87587").setFontColor("#ffffff");
    sh.setFrozenRows(1);
  }
  var rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(["New","Paid","Packed","Shipped","Delivered","Cancelled"], true).build();
  sh.getRange(2, COL["Status"], 1000, 1).setDataValidation(rule);
  ScriptApp.getProjectTriggers().forEach(function (t) { ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger("onSheetEdit").forSpreadsheet(SpreadsheetApp.getActive()).onEdit().create();
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

function doGet() { return json_({ ok: true, shop: SHOP }); }

function doPost(e) {
  var lock = LockService.getScriptLock(); lock.waitLock(25000);
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.action) return admin_(d);          // admin panel request (password protected)
    if (!d.id || !d.email || !d.name || !d.phone || !d.items) return json_({ ok: false, error: "missing fields" });
    var sh = sheet_();
    var ids = sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues().map(function (r) { return r[0]; }) : [];
    if (ids.indexOf(d.id) > -1) return json_({ ok: true, duplicate: true });   // never double-process
    sh.appendRow([d.id, new Date(), d.name, "'" + d.phone, d.email, d.items, d.subtotal, d.shipping, d.total,
                  "'" + d.utr, d.address, d.notes || "", "New", "", "", "", ""]);
    var row = sh.getLastRow();
    var owner = Session.getEffectiveUser().getEmail();
    MailApp.sendEmail({ to: owner, subject: "New order " + d.id + " - Rs " + d.total + " (UTR " + d.utr + ")",
      body: "New order on the website.\n\nOrder: " + d.id + "\nName: " + d.name + "\nPhone: " + d.phone + "\nEmail: " + d.email +
        "\n\n" + d.items + "\n\nTotal: Rs " + d.total + "\nUPI transaction ID: " + d.utr + "  (check it in your UPI app)\n\nAddress: " + d.address +
        "\n\nOpen the Orders sheet, set Status to Paid once the money is in." });
    MailApp.sendEmail({ to: d.email, name: SHOP, subject: "Order received: " + d.id,
      body: "Thank you for your order with " + SHOP + "!\n\nOrder ID: " + d.id + "\n\n" + d.items + "\n\nSubtotal: Rs " + d.subtotal +
        "\nShipping: Rs " + d.shipping + "\nTotal: Rs " + d.total + "\n\nDelivery address: " + d.address +
        "\nUPI transaction ID: " + d.utr + "\n\nWe will confirm your payment shortly and email your tracking details after dispatch." });
    mark_(sh, row, "received");
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally { lock.releaseLock(); }
}

function mark_(sh, row, tag) {
  var c = sh.getRange(row, COL["Emails sent"]);
  var v = String(c.getValue()); if (v.indexOf(tag) < 0) c.setValue(v ? v + "," + tag : tag);
}
function sent_(sh, row, tag) { return String(sh.getRange(row, COL["Emails sent"]).getValue()).indexOf(tag) > -1; }

// Installable edit trigger: sends the status emails when the sheet is edited by hand
function onSheetEdit(e) {
  var sh = e.range.getSheet(); if (sh.getName() !== "Orders" || e.range.getRow() < 2) return;
  processRow_(sh, e.range.getRow());
}

// Sends the right status email for one order row (used by the sheet trigger AND the admin panel)
function processRow_(sh, row) {
  var r = sh.getRange(row, 1, 1, HEAD.length).getValues()[0];
  function g(h) { return r[COL[h] - 1]; }
  var status = g("Status"), to = g("Email"), id = g("Order ID"); if (!to) return;
  if (status === "Paid" && !sent_(sh, row, "paid")) {
    MailApp.sendEmail({ to: to, name: SHOP, subject: "Payment confirmed: " + id,
      body: "Hi " + g("Name") + ",\n\nWe have received your payment for order " + id + ". We are packing it now and will email your tracking details once it is dispatched.\n\nThank you,\n" + SHOP });
    mark_(sh, row, "paid");
  }
  if (status === "Shipped" && g("Tracking ID") && !sent_(sh, row, "shipped")) {
    var link = g("Tracking link (optional)");
    MailApp.sendEmail({ to: to, name: SHOP, subject: "Your order " + id + " has been shipped",
      body: "Hi " + g("Name") + ",\n\nYour order " + id + " is on its way.\n\nCourier: " + (g("Courier") || "-") +
        "\nTracking ID: " + g("Tracking ID") + (link ? "\nTrack here: " + link : "") + "\n\nThank you,\n" + SHOP });
    mark_(sh, row, "shipped");
  }
  if (status === "Cancelled" && !sent_(sh, row, "cancelled")) {
    MailApp.sendEmail({ to: to, name: SHOP, subject: "Order " + id + " cancelled",
      body: "Hi " + g("Name") + ",\n\nYour order " + id + " has been cancelled. If you have any question, reply to this email.\n\n" + SHOP });
    mark_(sh, row, "cancelled");
  }
}

/* =====================================================================
   ADMIN PANEL API  (called by admin.html with the admin password)
   Script properties needed (Project Settings -> Script properties):
     ADMIN_PASSWORD  the password for the admin panel
     GH_TOKEN        GitHub fine-grained token (Contents: read & write, this repo only)
     GH_REPO         e.g. etihazDigital/veenu-mehandi-ecommerce-site-
     GH_BRANCH       main   (optional, defaults to main)
   ===================================================================== */
function prop_(k) { return PropertiesService.getScriptProperties().getProperty(k) || ""; }

function authOk_(pw) {
  var real = prop_("ADMIN_PASSWORD");
  if (!real || typeof pw !== "string" || pw.length !== real.length) return false;
  var diff = 0; for (var i = 0; i < real.length; i++) diff |= real.charCodeAt(i) ^ pw.charCodeAt(i);
  return diff === 0;
}

function admin_(d) {
  if (!prop_("ADMIN_PASSWORD")) return json_({ ok: false, code: "nopassword", error: "Admin password is not set yet (see ADMIN-SETUP.md)." });
  if (!authOk_(d.password)) { Utilities.sleep(1500); return json_({ ok: false, code: "auth", error: "Wrong password." }); }
  try {
    switch (d.action) {
      case "login":        return json_({ ok: true, github: !!(prop_("GH_TOKEN") && prop_("GH_REPO")) });
      case "catalog":      return json_(adminCatalog_());
      case "publish":      return json_(adminPublish_(d.catalog));
      case "upload":       return json_(adminUpload_(d.name, d.data));
      case "orders":       return json_(adminOrders_());
      case "order_update": return json_(adminOrderUpdate_(d));
      default:             return json_({ ok: false, error: "Unknown action" });
    }
  } catch (err) { return json_({ ok: false, error: String(err) }); }
}

/* ---- GitHub (the live website files live in the repo) ---- */
function gh_(method, path, payload) {
  var repo = prop_("GH_REPO"), token = prop_("GH_TOKEN"), branch = prop_("GH_BRANCH") || "main";
  if (!repo || !token) throw new Error("GitHub is not connected yet (GH_TOKEN / GH_REPO missing).");
  var url = "https://api.github.com/repos/" + repo + "/contents/" + path;
  var opt = { method: method, muteHttpExceptions: true,
    headers: { Authorization: "Bearer " + token, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" } };
  if (method === "get") url += "?ref=" + encodeURIComponent(branch);
  else { opt.contentType = "application/json"; payload.branch = branch; opt.payload = JSON.stringify(payload); }
  var res = UrlFetchApp.fetch(url, opt);
  var code = res.getResponseCode(), text = res.getContentText(), body = null;
  try { body = JSON.parse(text); } catch (e) { body = { message: text }; }
  return { code: code, body: body };
}

function putFile_(path, b64, message) {
  for (var attempt = 0; attempt < 3; attempt++) {
    var cur = gh_("get", path), payload = { message: message, content: b64 };
    if (cur.code === 200 && cur.body.sha) payload.sha = cur.body.sha;
    else if (cur.code !== 404) throw new Error("GitHub read failed (" + cur.code + "): " + (cur.body.message || ""));
    var res = gh_("put", path, payload);
    if (res.code === 200 || res.code === 201) return true;
    if (res.code !== 409 && res.code !== 422) throw new Error("GitHub save failed (" + res.code + "): " + (res.body.message || ""));
    Utilities.sleep(800);
  }
  throw new Error("GitHub save kept conflicting, please try again.");
}

function adminCatalog_() {
  var r = gh_("get", "data/catalog.json");
  if (r.code !== 200) throw new Error("Could not read the catalogue (" + r.code + "): " + (r.body.message || ""));
  var txt = Utilities.newBlob(Utilities.base64Decode(String(r.body.content).replace(/\s/g, ""))).getDataAsString("UTF-8");
  return { ok: true, catalog: JSON.parse(txt) };
}

function num_(v, def) { var n = Number(v); return isFinite(n) ? n : def; }

function cleanCatalog_(c) {
  if (!c || !Array.isArray(c.products) || !Array.isArray(c.categories)) throw new Error("Invalid catalogue");
  var ids = {}, cats = {};
  c.categories.forEach(function (k) {
    if (!k.id || !k.name) throw new Error("Every category needs a name");
    cats[k.id] = true;
  });
  c.products.forEach(function (p) {
    if (!p.id || !/^[a-z0-9-]+$/.test(p.id)) throw new Error("Bad product id: " + p.id);
    if (ids[p.id]) throw new Error("Duplicate product: " + p.id); ids[p.id] = true;
    if (!p.name) throw new Error("A product has no name");
    if (!cats[p.category]) throw new Error("Product '" + p.name + "' has no valid category");
    if (!Array.isArray(p.variants) || !p.variants.length) throw new Error("Product '" + p.name + "' needs at least one option");
    var vids = {};
    p.variants.forEach(function (v) {
      if (!v.id || vids[v.id]) throw new Error("Product '" + p.name + "' has a bad or duplicate option id");
      vids[v.id] = true;
      if (!v.label) throw new Error("An option of '" + p.name + "' has no name");
      v.price = (v.price === null || v.price === "" || v.price === undefined) ? null : num_(v.price, null);
      v.was = (v.was === null || v.was === "" || v.was === undefined) ? undefined : num_(v.was, undefined);
      v.weight = Math.max(0, num_(v.weight, 0));
      if (v.price !== null && v.price < 0) throw new Error("Negative price in '" + p.name + "'");
    });
  });
  var s = c.store = c.store || {};
  ["shippingPerKg", "minShipping", "freeShippingAbove", "dispatchHours", "returnWindowHours"].forEach(function (k) { s[k] = Math.max(0, num_(s[k], 0)); });
  if (!s.shippingPerKg && s.shippingPerKg !== 0) s.shippingPerKg = 70;
  c.texts = c.texts || {};
  c.updated = new Date().toISOString();
  c.version = 1;
  return c;
}

function adminPublish_(catalog) {
  var c = cleanCatalog_(catalog);
  var str = JSON.stringify(c, null, 1);
  if (str.length > 900000) throw new Error("Catalogue is too large");
  putFile_("data/catalog.json", Utilities.base64Encode(Utilities.newBlob(str).getBytes()), "Admin panel: update store data");
  return { ok: true, updated: c.updated };
}

function adminUpload_(name, data) {
  name = String(name || "").toLowerCase().replace(/[^a-z0-9-]/g, "").slice(0, 60);
  if (!name) throw new Error("Bad file name");
  data = String(data || "").replace(/^data:image\/\w+;base64,/, "");
  if (!data || data.length > 6000000) throw new Error("Image is empty or too large");
  var path = "assets/img/products/" + name + ".jpg";
  putFile_(path, data, "Admin panel: add photo " + name);
  return { ok: true, path: path };
}

/* ---- orders ---- */
function adminOrders_() {
  var sh = sheet_(), last = sh.getLastRow();
  if (last < 2) return { ok: true, orders: [] };
  var from = Math.max(2, last - 199);
  var rows = sh.getRange(from, 1, last - from + 1, HEAD.length).getValues(), out = [];
  rows.forEach(function (r) {
    var o = {}; HEAD.forEach(function (h, i) { o[h] = (r[i] instanceof Date) ? r[i].toISOString() : String(r[i]); });
    out.push(o);
  });
  out.reverse();
  return { ok: true, orders: out };
}

function adminOrderUpdate_(d) {
  var sh = sheet_(), last = sh.getLastRow(); if (last < 2) throw new Error("No orders");
  var ids = sh.getRange(2, 1, last - 1, 1).getValues().map(function (r) { return String(r[0]); });
  var idx = ids.indexOf(String(d.id)); if (idx < 0) throw new Error("Order not found");
  var row = idx + 2;
  var allowed = ["New", "Paid", "Packed", "Shipped", "Delivered", "Cancelled"];
  if (d.status) { if (allowed.indexOf(d.status) < 0) throw new Error("Bad status"); sh.getRange(row, COL["Status"]).setValue(d.status); }
  if (d.courier !== undefined) sh.getRange(row, COL["Courier"]).setValue(String(d.courier).slice(0, 80));
  if (d.tracking !== undefined) sh.getRange(row, COL["Tracking ID"]).setValue("'" + String(d.tracking).slice(0, 80));
  if (d.link !== undefined) sh.getRange(row, COL["Tracking link (optional)"]).setValue(String(d.link).slice(0, 300));
  processRow_(sh, row);
  return { ok: true };
}
