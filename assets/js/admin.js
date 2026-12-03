/* Veenu Mehandi admin panel. Talks to the Apps Script web app (config.js -> orderEndpoint). */
(function () {
  "use strict";
  var S = window.STORE || {};
  var API = S.orderEndpoint;
  var $app = document.getElementById("app");
  var st = { pw: "", cat: null, tab: "products", sel: null, editing: false, dirty: false, github: true,
             orders: null, ordersErr: "", texts: null, filter: "All", q: "", busy: 0 };

  /* ---------- helpers ---------- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); }
  function toast(msg, kind) {
    var t = document.createElement("div"); t.className = "toast " + (kind || ""); t.textContent = msg;
    document.getElementById("toasts").appendChild(t); setTimeout(function () { t.remove(); }, kind === "bad" ? 7000 : 3500);
  }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) || "item"; }
  function rid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 5); }
  function api(action, extra) {
    var body = Object.assign({ action: action, password: st.pw }, extra || {});
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 90000);
    return fetch(API, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json(); })
      .then(function (j) { clearTimeout(timer); return j; })
      .catch(function () { clearTimeout(timer); return { ok: false, error: "Could not reach the server. Check your internet and try again." }; });
  }
  function product() { return st.cat.products.filter(function (p) { return p.id === st.sel; })[0]; }
  function markDirty() { if (!st.dirty) { st.dirty = true; renderTop(); } }
  function setPath(obj, path, val) {
    var parts = path.split("."), o = obj;
    for (var i = 0; i < parts.length - 1; i++) o = o[parts[i]];
    o[parts[parts.length - 1]] = val;
  }
  function money(n) { return "₹" + Number(n).toLocaleString("en-IN"); }
  function minPrice(p) {
    var v = p.variants.filter(function (x) { return x.price != null; });
    return v.length ? money(Math.min.apply(null, v.map(function (x) { return x.price; }))) : "no price";
  }

  /* ---------- login ---------- */
  function renderLogin(err) {
    $app.innerHTML = '<div class="login"><img src="assets/img/logo.png" alt="Veenu Mehandi"><h2>Store admin</h2><p>Enter the admin password to manage your store.</p>' +
      '<form id="lf"><input type="password" id="pw" placeholder="Password" autocomplete="current-password" autofocus>' +
      '<p class="err" id="lerr">' + esc(err || "") + '</p><button class="btn" style="width:100%;justify-content:center" type="submit">Log in</button></form></div>';
    $("#lf").addEventListener("submit", function (e) {
      e.preventDefault(); var pw = $("#pw").value; if (!pw) return;
      var btn = $("#lf button"); btn.disabled = true; btn.textContent = "Checking...";
      st.pw = pw;
      api("login").then(function (j) {
        if (!j.ok) { st.pw = ""; renderLogin(j.error); return; }
        st.github = !!j.github;
        try { sessionStorage.setItem("vm_admin_pw", pw); } catch (x) {}
        load();
      });
    });
  }

  function load() {
    $app.innerHTML = '<div class="login"><p>Loading your store...</p></div>';
    var p = st.github ? api("catalog") : Promise.resolve({ ok: false });
    p.then(function (j) {
      if (j.ok) return j.catalog;
      toast(st.github ? (j.error || "Could not load the live catalogue") : "GitHub is not connected yet: you can look around but not save.", "bad");
      return fetch("data/catalog.json?t=" + Date.now()).then(function (r) { return r.json(); });
    }).then(function (c) {
      st.cat = c; c.store = c.store || {}; c.texts = c.texts || {};
      if (!st.sel && c.products.length) st.sel = c.products[0].id;
      st.dirty = false; render();
    }).catch(function () { renderLogin("Could not load the store data."); });
  }

  /* ---------- shell ---------- */
  var TABS = [["products", "Products"], ["categories", "Categories"], ["store", "Shipping & store"], ["text", "Site text"], ["orders", "Orders"], ["help", "Help"]];
  function render() {
    $app.innerHTML = '<div class="top" id="top"></div><div class="tabs" id="tabs"></div><main id="main"></main>';
    renderTop(); renderTabs(); renderMain();
  }
  function renderTop() {
    var el = $("#top"); if (!el) return;
    el.innerHTML = '<b>Veenu Mehandi admin</b><span class="sp"></span>' +
      '<span class="status' + (st.dirty ? " dirty" : "") + '">' + (st.dirty ? "Unsaved changes" : "All changes published") + "</span>" +
      '<a class="btn sm" href="index.html" target="_blank" rel="noopener">View site</a>' +
      '<button class="btn sm pub" id="pub"' + (st.github ? "" : " disabled") + ">Save &amp; publish</button>" +
      '<button class="btn sm" id="out">Log out</button>';
    $("#pub").addEventListener("click", publish);
    $("#out").addEventListener("click", function () {
      if (st.dirty && !confirm("You have unsaved changes. Log out anyway?")) return;
      try { sessionStorage.removeItem("vm_admin_pw"); } catch (x) {} st.pw = ""; st.dirty = false; renderLogin();
    });
  }
  function renderTabs() {
    $("#tabs").innerHTML = TABS.map(function (t) { return '<button class="tab' + (st.tab === t[0] ? " on" : "") + '" data-tab="' + t[0] + '">' + t[1] + "</button>"; }).join("");
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-tab]"); if (t && $("#tabs")) { st.tab = t.getAttribute("data-tab"); renderTabs(); renderMain(); window.scrollTo(0, 0); }
  });
  function renderMain() {
    var m = $("#main"); if (!m) return;
    ({ products: viewProducts, categories: viewCategories, store: viewStore, text: viewText, orders: viewOrders, help: viewHelp })[st.tab](m);
  }
  window.addEventListener("beforeunload", function (e) { if (st.dirty) { e.preventDefault(); e.returnValue = ""; } });

  function publish() {
    var btn = $("#pub"); btn.disabled = true; btn.textContent = "Publishing...";
    // drop empty text overrides so defaults stay in charge
    Object.keys(st.cat.texts).forEach(function (k) { if (st.cat.texts[k] === "" || st.cat.texts[k] == null) delete st.cat.texts[k]; });
    api("publish", { catalog: st.cat }).then(function (j) {
      btn.disabled = false; btn.textContent = "Save & publish";
      if (j.ok) { st.dirty = false; renderTop(); toast("Published! Your website will show the changes in about 1 minute.", "ok"); }
      else toast(j.error || "Could not publish", "bad");
    });
  }

  /* ================= PRODUCTS ================= */
  function viewProducts(m) {
    m.innerHTML = '<div class="pwrap' + (st.editing ? " editing" : "") + '"><div class="plist" id="plist"></div><div class="peditor" id="ped"></div></div>';
    renderList(); renderEditor();
  }
  function renderList() {
    var q = st.q.toLowerCase(), list = st.cat.products.filter(function (p) { return !q || p.name.toLowerCase().indexOf(q) > -1; });
    $("#plist").innerHTML = '<div class="rowx"><input type="text" id="psearch" placeholder="Search products" value="' + esc(st.q) + '"></div>' +
      '<button class="btn" id="padd" style="width:100%;justify-content:center;margin-bottom:10px">+ Add product</button>' +
      list.map(function (p) {
        var img = (p.images && p.images[0]) || "";
        return '<div class="prow' + (p.id === st.sel ? " on" : "") + '" data-pid="' + p.id + '">' + (img ? '<img src="' + esc(img) + '" alt="">' : '<img alt="">') +
          '<div><div class="nm">' + esc(p.name) + (p.hidden ? '<span class="tag hid">Hidden</span>' : "") + (p.soldOut ? '<span class="tag sold">Sold out</span>' : "") +
          '</div><div class="sub">' + esc(catName(p.category)) + " · " + minPrice(p) + "</div></div></div>";
      }).join("") || '<p class="muted">No products found.</p>';
    $("#psearch").addEventListener("input", function (e) { st.q = e.target.value; var pos = e.target.selectionStart; renderList(); var i = $("#psearch"); i.focus(); i.setSelectionRange(pos, pos); });
    $("#padd").addEventListener("click", addProductModal);
  }
  function catName(id) { var c = st.cat.categories.filter(function (x) { return x.id === id; })[0]; return c ? c.name : "(no category)"; }
  document.addEventListener("click", function (e) {
    var r = e.target.closest(".prow"); if (r && $("#plist")) { st.sel = r.getAttribute("data-pid"); st.editing = true; var w = $(".pwrap"); w.classList.add("editing"); renderList(); renderEditor(); window.scrollTo(0, 0); }
    if (e.target.closest("#pback")) { st.editing = false; $(".pwrap").classList.remove("editing"); }
  });

  function lines(a) { return (a || []).join("\n"); }
  function renderEditor() {
    var el = $("#ped"); if (!el) return;
    var p = product();
    if (!p) { el.innerHTML = '<div class="card"><p class="muted">Pick a product on the left, or add a new one.</p></div>'; return; }
    var cats = st.cat.categories.map(function (c) { return '<option value="' + esc(c.id) + '"' + (c.id === p.category ? " selected" : "") + ">" + esc(c.name) + "</option>"; }).join("");
    el.innerHTML = '<button class="btn sec sm back" id="pback">&larr; All products</button><div class="card">' +
      '<h2>' + esc(p.name) + "</h2>" +
      '<div class="grid2"><label class="f">Product name<input type="text" data-b="name" value="' + esc(p.name) + '"></label>' +
      '<label class="f">Category<select data-b="category">' + cats + "</select></label></div>" +
      '<label class="chk"><input type="checkbox" data-b="hidden" data-invert="1"' + (p.hidden ? "" : " checked") + '> Show this product on the website</label>' +
      '<label class="chk"><input type="checkbox" data-b="featured"' + (p.featured ? " checked" : "") + '> Show on the home page (featured)</label>' +
      '<label class="chk"><input type="checkbox" data-b="soldOut"' + (p.soldOut ? " checked" : "") + '> Sold out (customers can see it but cannot order)</label>' +

      '<div class="sect"><h3>Photos</h3><p class="muted">The first photo is the main one. Photos are made web-friendly automatically.</p><div class="photos" id="photos"></div>' +
      '<p><label class="btn sec sm" style="cursor:pointer">+ Add photos<input type="file" id="fileIn" accept="image/*" multiple hidden></label></p></div>' +

      '<div class="sect"><h3>Options, prices and weight</h3>' +
      '<label class="f">What do customers choose between? <small>For example: Pack size, Bottle size, Size. Shown above the option buttons.</small><input type="text" data-b="variantLabel" value="' + esc(p.variantLabel || "Option") + '"></label>' +
      '<table class="vt"><thead><tr><th>Option name</th><th>Price ₹</th><th>Old price ₹ <span title="Shows crossed out">(optional)</span></th><th>Weight (grams)</th><th></th></tr></thead><tbody id="vrows"></tbody></table>' +
      '<p><button class="btn sec sm" id="vadd" type="button">+ Add option</button></p>' +
      '<p class="muted">Leave the price empty to show &ldquo;Price on request&rdquo; and block ordering for that option. Weight is used to work out shipping: put the weight of the product with its packing.</p>' +
      '<label class="f">Extra choice (optional)<small>For example pin sizes. Name of the choice and the values separated by commas, like: Pin size = 0.27, 0.29, 0.32. Leave both empty if not needed.</small>' +
      '<div class="grid2"><input type="text" data-b="extraLabel" placeholder="Name, e.g. Pin size" value="' + esc(p.extra ? p.extra.label : "") + '"><input type="text" data-b="extraValues" placeholder="Values, comma separated" value="' + esc(p.extra ? p.extra.values.join(", ") : "") + '"></div></label></div>' +

      '<div class="sect"><h3>Description</h3>' +
      '<label class="f">Description (English)<textarea data-b="desc">' + esc(p.desc || "") + "</textarea></label>" +
      '<label class="f">Description (Hindi / Hinglish) <small>Optional. Shown under the English text.</small><textarea data-b="descHi">' + esc(p.descHi || "") + "</textarea></label>" +
      '<label class="f">Features <small>One per line.</small><textarea data-b="features" data-lines="1">' + esc(lines(p.features)) + "</textarea></label>" +
      '<label class="f">What is in the kit <small>For kits only. One item per line.</small><textarea data-b="includes" data-lines="1">' + esc(lines(p.includes)) + "</textarea></label>" +
      '<label class="f">Important note <small>Optional care tip or warning, shown in a highlighted box.</small><textarea data-b="note">' + esc(p.note || "") + "</textarea></label></div>" +

      '<div class="sect"><h3>Video</h3><label class="f">Video link <small>Paste an Instagram reel, YouTube, Google Drive video or direct .mp4 link. Leave empty for no video.</small>' +
      '<input type="url" data-b="video" placeholder="https://..." value="' + esc(p.video || "") + '"></label></div>' +

      '<div class="sect"><h3>Questions &amp; answers (optional)</h3><div id="faqs"></div><p><button class="btn sec sm" id="fadd" type="button">+ Add question</button></p></div>' +

      '<div class="sect" style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn sec" id="pdup" type="button">Duplicate product</button><button class="btn danger" id="pdel" type="button">Delete product</button></div></div>';
    renderPhotos(); renderVariants(); renderFaqs();
  }
  function renderVariants() {
    var p = product();
    $("#vrows").innerHTML = p.variants.map(function (v, i) {
      return '<tr><td><input type="text" data-v="' + i + '.label" value="' + esc(v.label) + '"></td>' +
        '<td><input type="number" min="0" step="1" data-v="' + i + '.price" value="' + (v.price == null ? "" : v.price) + '"></td>' +
        '<td><input type="number" min="0" step="1" data-v="' + i + '.was" value="' + (v.was == null ? "" : v.was) + '"></td>' +
        '<td><input type="number" min="0" step="1" data-v="' + i + '.weight" value="' + (v.weight == null ? "" : v.weight) + '"></td>' +
        '<td><button class="btn danger sm" type="button" data-vdel="' + i + '" title="Remove option">✕</button></td></tr>';
    }).join("");
  }
  function renderFaqs() {
    var p = product();
    $("#faqs").innerHTML = (p.faq || []).map(function (f, i) {
      return '<div class="faqrow"><label class="f">Question<input type="text" data-f="' + i + '.q" value="' + esc(f.q) + '"></label>' +
        '<label class="f">Answer<textarea data-f="' + i + '.a">' + esc(f.a) + '</textarea></label><button class="btn danger sm" type="button" data-fdel="' + i + '">Remove</button></div>';
    }).join("");
  }
  function renderPhotos() {
    var p = product(); p.images = p.images || [];
    $("#photos").innerHTML = p.images.map(function (src, i) {
      return '<div class="ph"><img src="' + esc(src) + '" alt="">' + (i === 0 ? '<span class="main">Main</span>' : "") +
        '<div class="bar"><button type="button" data-pl="' + i + '" title="Move left"' + (i === 0 ? " disabled" : "") + '>←</button><button type="button" data-pd="' + i + '" title="Remove photo">✕</button><button type="button" data-pr="' + i + '" title="Move right"' + (i === p.images.length - 1 ? " disabled" : "") + ">→</button></div></div>";
    }).join("") || '<p class="muted">No photos yet. Customers will see a &ldquo;photo coming soon&rdquo; picture.</p>';
  }

  /* editor input handling (delegated, no re-render while typing) */
  document.addEventListener("input", function (e) {
    var t = e.target, p = st.cat && st.tab === "products" ? product() : null;
    if (t.dataset && t.dataset.b !== undefined && p) {
      var k = t.dataset.b, v;
      if (t.type === "checkbox") v = t.dataset.invert ? !t.checked : t.checked;
      else if (t.dataset.lines) v = t.value.split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
      else v = t.value;
      if (k === "extraLabel" || k === "extraValues") {
        var lab = $("[data-b=extraLabel]").value.trim(), vals = $("[data-b=extraValues]").value.split(",").map(function (x) { return x.trim(); }).filter(Boolean);
        if (lab && vals.length) p.extra = { label: lab, values: vals }; else delete p.extra;
      } else if (t.type === "checkbox" || v !== "" || ["video", "note", "desc", "descHi"].indexOf(k) > -1) p[k] = v;
      if (!v || (Array.isArray(v) && !v.length)) { if (["video", "note", "descHi", "features", "includes", "hidden", "soldOut", "featured"].indexOf(k) > -1) delete p[k]; }
      if (k === "name" || k === "category") { var h = $("#ped h2"); if (h && k === "name") h.textContent = v || "New product"; renderList(); }
      markDirty();
    } else if (t.dataset && t.dataset.v !== undefined && p) {
      var pr = t.dataset.v.split("."), i = +pr[0], f = pr[1], val = t.value;
      if (f === "price" || f === "was" || f === "weight") { val = val === "" ? null : Number(val); if (val === null && f === "weight") val = 0; if (f === "was" && val === null) { delete p.variants[i].was; markDirty(); return; } }
      p.variants[i][f] = val; if (f === "price") renderList(); markDirty();
    } else if (t.dataset && t.dataset.f !== undefined && p) {
      var q = t.dataset.f.split("."); p.faq[+q[0]][q[1]] = t.value; markDirty();
    }
  });
  document.addEventListener("change", function (e) {
    if (e.target.id === "fileIn") uploadFiles(e.target.files, e.target);
    if (e.target.dataset && e.target.dataset.b === "category") renderList();
  });
  document.addEventListener("click", function (e) {
    var p = st.cat && st.tab === "products" ? product() : null; if (!p) return;
    var d = e.target.closest("button"); if (!d) return;
    var a;
    if (d.id === "vadd") { p.variants.push({ id: "o" + rid(), label: "New option", price: null, weight: 100 }); renderVariants(); markDirty(); }
    else if ((a = d.getAttribute("data-vdel")) !== null) {
      if (p.variants.length < 2) return toast("A product needs at least one option.", "bad");
      if (confirm("Remove this option?")) { p.variants.splice(+a, 1); renderVariants(); renderList(); markDirty(); }
    }
    else if (d.id === "fadd") { (p.faq = p.faq || []).push({ q: "", a: "" }); renderFaqs(); markDirty(); }
    else if ((a = d.getAttribute("data-fdel")) !== null) { p.faq.splice(+a, 1); if (!p.faq.length) delete p.faq; renderFaqs(); markDirty(); }
    else if ((a = d.getAttribute("data-pd")) !== null) { if (confirm("Remove this photo from the product?")) { p.images.splice(+a, 1); renderPhotos(); renderList(); markDirty(); } }
    else if ((a = d.getAttribute("data-pl")) !== null) { a = +a; p.images.splice(a - 1, 0, p.images.splice(a, 1)[0]); renderPhotos(); renderList(); markDirty(); }
    else if ((a = d.getAttribute("data-pr")) !== null) { a = +a; p.images.splice(a + 1, 0, p.images.splice(a, 1)[0]); renderPhotos(); renderList(); markDirty(); }
    else if (d.id === "pdup") duplicateProduct(p);
    else if (d.id === "pdel") {
      if (confirm('Delete "' + p.name + '" from your store? This cannot be undone after you publish.\n\nTip: use "Show this product on the website" to hide it instead.')) {
        st.cat.products = st.cat.products.filter(function (x) { return x !== p; });
        st.sel = st.cat.products.length ? st.cat.products[0].id : null; st.editing = false; markDirty(); renderMain();
      }
    }
  });

  /* image upload: resize in the browser, then send to the server which saves it in the website files */
  function resizeImage(file) {
    return new Promise(function (resolve, reject) {
      var img = new Image(), url = URL.createObjectURL(file);
      img.onload = function () {
        var max = 1400, s = Math.min(1, max / Math.max(img.width, img.height));
        var c = document.createElement("canvas"); c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        var ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url); resolve(c.toDataURL("image/jpeg", 0.85));
      };
      img.onerror = function () { reject(new Error("Could not read " + file.name)); };
      img.src = url;
    });
  }
  function uploadFiles(files, input) {
    var p = product(); if (!p || !files.length) return;
    if (!st.github) { toast("GitHub is not connected yet, so photos cannot be saved.", "bad"); return; }
    var list = Array.prototype.slice.call(files), box = $("#photos"), done = 0;
    var pid = p.id;
    function next() {
      if (!list.length) { input.value = ""; return; }
      var f = list.shift(), ph = document.createElement("div"); ph.className = "ph up"; ph.innerHTML = '<img alt=""><div class="bar"><span class="muted">Uploading...</span></div>'; box.appendChild(ph);
      resizeImage(f).then(function (data) {
        ph.querySelector("img").src = data;
        return api("upload", { name: pid + "-" + rid(), data: data });
      }).then(function (j) {
        if (!j.ok) throw new Error(j.error || "Upload failed");
        var cur = st.cat.products.filter(function (x) { return x.id === pid; })[0]; (cur.images = cur.images || []).push(j.path);
        done++; markDirty(); if (st.sel === pid) { renderPhotos(); } renderList();
      }).catch(function (err) { ph.remove(); toast(err.message, "bad"); }).then(next);
    }
    next();
  }

  function addProductModal() {
    var cats = st.cat.categories.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.name) + "</option>"; }).join("");
    var mo = document.createElement("div"); mo.className = "modal";
    mo.innerHTML = '<div class="box"><h2>Add a product</h2><label class="f">Product name<input type="text" id="np" placeholder="e.g. Henna Cone Holder"></label>' +
      '<label class="f">Category<select id="nc">' + cats + '</select></label><div style="display:flex;gap:10px;justify-content:flex-end"><button class="btn sec" id="nx">Cancel</button><button class="btn" id="ng">Create</button></div></div>';
    document.body.appendChild(mo); $("#np").focus();
    $("#nx").onclick = function () { mo.remove(); };
    $("#ng").onclick = function () {
      var name = $("#np").value.trim(); if (!name) return;
      var id = slug(name), base = id, n = 2;
      while (st.cat.products.some(function (x) { return x.id === id; })) id = base + "-" + n++;
      st.cat.products.unshift({ id: id, name: name, category: $("#nc").value, desc: "", variantLabel: "Option", images: [],
        variants: [{ id: "o" + rid(), label: "Standard", price: null, weight: 100 }] });
      st.sel = id; st.editing = true; mo.remove(); markDirty(); renderMain(); window.scrollTo(0, 0);
      toast("Product created. Add a price and photos, then Save & publish.", "ok");
    };
  }
  function duplicateProduct(p) {
    var c = JSON.parse(JSON.stringify(p)), base = slug(p.name + " copy"), id = base, n = 2;
    while (st.cat.products.some(function (x) { return x.id === id; })) id = base + "-" + n++;
    c.id = id; c.name = p.name + " (copy)"; c.hidden = true; c.images = (p.images || []).slice();
    st.cat.products.splice(st.cat.products.indexOf(p) + 1, 0, c); st.sel = id; markDirty(); renderMain();
    toast("Copy created and hidden. Edit it, then tick \"Show this product on the website\".", "ok");
  }

  /* ================= CATEGORIES ================= */
  function viewCategories(m) {
    m.innerHTML = '<div class="card"><h2>Categories</h2><p class="muted">These are the groups shown on the Shop page and in the footer. The order here is the order on the website.</p><div id="crows"></div>' +
      '<p><button class="btn sec" id="cadd">+ Add category</button></p></div>';
    drawCats();
    $("#cadd").onclick = function () { st.cat.categories.push({ id: "c-" + rid(), name: "New category", blurb: "" }); markDirty(); drawCats(); };
  }
  function drawCats() {
    var cs = st.cat.categories;
    $("#crows").innerHTML = cs.map(function (c, i) {
      var cnt = st.cat.products.filter(function (p) { return p.category === c.id; }).length;
      return '<div class="faqrow"><div class="grid2"><label class="f">Name<input type="text" data-c="' + i + '.name" value="' + esc(c.name) + '"></label>' +
        '<label class="f">Short line under the name<input type="text" data-c="' + i + '.blurb" value="' + esc(c.blurb || "") + '"></label></div>' +
        '<div class="rowx"><span class="muted">' + cnt + " product(s)</span><button class='btn sec sm' data-cu='" + i + "'" + (i === 0 ? " disabled" : "") + ">↑ Up</button><button class='btn sec sm' data-cd='" + i + "'" + (i === cs.length - 1 ? " disabled" : "") + ">↓ Down</button><button class='btn danger sm' data-cx='" + i + "'>Delete</button></div></div>";
    }).join("");
  }
  document.addEventListener("input", function (e) {
    var d = e.target.dataset && e.target.dataset.c; if (d === undefined || st.tab !== "categories") return;
    var q = d.split("."); st.cat.categories[+q[0]][q[1]] = e.target.value; markDirty();
  });
  document.addEventListener("click", function (e) {
    if (st.tab !== "categories") return; var b = e.target.closest("button"); if (!b) return; var a, cs = st.cat.categories;
    if ((a = b.getAttribute("data-cu")) !== null) { a = +a; cs.splice(a - 1, 0, cs.splice(a, 1)[0]); markDirty(); drawCats(); }
    else if ((a = b.getAttribute("data-cd")) !== null) { a = +a; cs.splice(a + 1, 0, cs.splice(a, 1)[0]); markDirty(); drawCats(); }
    else if ((a = b.getAttribute("data-cx")) !== null) {
      var c = cs[+a], n = st.cat.products.filter(function (p) { return p.category === c.id; }).length;
      if (n) return toast("Move or delete the " + n + " product(s) in this category first.", "bad");
      if (cs.length < 2) return toast("You need at least one category.", "bad");
      if (confirm('Delete category "' + c.name + '"?')) { cs.splice(+a, 1); markDirty(); drawCats(); }
    }
  });

  /* ================= SHIPPING & STORE ================= */
  function field(key, label, hint, type) {
    var v = st.cat.store[key]; v = v == null ? "" : v;
    return '<label class="f">' + label + (hint ? "<small>" + hint + "</small>" : "") + '<input type="' + (type || "text") + '" data-s="' + key + '"' + (type === "number" ? ' min="0" step="1"' : "") + ' value="' + esc(v) + '"></label>';
  }
  function viewStore(m) {
    m.innerHTML =
      '<div class="card"><h2>Shipping</h2><p class="muted">Shipping is worked out from the total weight of the order. Each started kg is charged at the rate below (so 1.2 kg is charged as 2 kg). Set product weights in the Products tab.</p>' +
      '<div class="grid3">' + field("shippingPerKg", "Rate per kg (₹)", "Charged for every started kg.", "number") +
      field("minShipping", "Minimum shipping charge (₹)", "Optional. Use 0 for none.", "number") +
      field("freeShippingAbove", "Free shipping above order value (₹)", "Optional. Use 0 to switch off.", "number") + "</div>" +
      '<div class="grid2">' + field("dispatchHours", "Dispatch within (hours)", "Shown to customers.", "number") + field("returnWindowHours", "Damage report window (hours)", "Shown in the returns policy.", "number") + "</div>" +
      '<div class="calc"><label class="f" style="margin:0">Try it: order weight (grams)<input type="number" id="cw" value="1200" min="0" style="width:160px"></label><label class="f" style="margin:0">Order value (₹)<input type="number" id="cv" value="800" min="0" style="width:140px"></label><div class="res" id="cr"></div></div></div>' +
      '<div class="card"><h2>Payment (UPI)</h2><p class="warn">Customers pay to this UPI ID. Check it carefully before publishing.</p><div class="grid2">' +
      field("upiId", "UPI ID", "Example: 9812856568@ptsbi") + field("upiName", "Name shown on the payment") + "</div></div>" +
      '<div class="card"><h2>Store details</h2><div class="grid2">' + field("name", "Store name") + field("tagline", "Tagline") + field("city", "City") + field("email", "Email", "Shown on the website and used for contact.", "text") + "</div>" +
      '<div class="grid3">' + field("phoneDisplay", "Phone (as shown)", "Example: +91 98128 56568") + field("phone", "Phone for calling", "Digits only with country code, e.g. 919812856568") + field("whatsapp", "WhatsApp number", "Digits only with country code") + "</div>" +
      field("instagram", "Instagram link", "Full link, e.g. https://instagram.com/yourpage. Leave empty to hide.") + "</div>" +
      '<div class="card"><h2>Home page video</h2>' + field("homeVideo", "Video link", "Paste an Instagram reel, YouTube, Google Drive video or direct .mp4 link. It appears on the home page. Leave empty for no video.", "url") + "</div>";
    calc();
  }
  function calc() {
    var r = $("#cr"); if (!r) return; var s = st.cat.store;
    var g = Number(($("#cw") || {}).value) || 0, v = Number(($("#cv") || {}).value) || 0;
    var kg = g ? Math.max(1, Math.ceil(g / 1000)) : 0, sh = Math.max(kg * (Number(s.shippingPerKg) || 0), Number(s.minShipping) || 0);
    if (!kg) sh = 0; if (Number(s.freeShippingAbove) > 0 && v >= Number(s.freeShippingAbove)) sh = 0;
    r.textContent = "Shipping: " + money(sh) + " (" + kg + " kg)";
  }
  document.addEventListener("input", function (e) {
    var t = e.target; if (st.tab !== "store" || !t) return;
    if (t.dataset && t.dataset.s) {
      var v = t.value; if (t.type === "number") v = v === "" ? 0 : Number(v);
      st.cat.store[t.dataset.s] = v; markDirty(); calc();
    } else if (t.id === "cw" || t.id === "cv") calc();
  });

  /* ================= SITE TEXT ================= */
  var PAGES = [["index.html", "Home page"], ["about.html", "About & Contact page"], ["shipping-returns.html", "Shipping & Returns page"], ["privacy-terms.html", "Privacy & Terms page"]];
  function viewText(m) {
    m.innerHTML = '<div class="card"><h2>Website text</h2><p class="muted">Change the wording on your pages. Leave a box untouched to keep the original. You can use &lt;em&gt;word&lt;/em&gt; for italic and &lt;b&gt;word&lt;/b&gt; for bold. Click &ldquo;Reset&rdquo; to go back to the original text.</p><div id="tx">Loading pages...</div></div>';
    if (st.texts) return drawText();
    Promise.all(PAGES.map(function (pg) {
      return fetch(pg[0] + "?t=" + Date.now()).then(function (r) { return r.text(); }).then(function (html) {
        var doc = new DOMParser().parseFromString(html, "text/html");
        return { title: pg[1], items: $$("[data-text]", doc).map(function (el) { return { key: el.getAttribute("data-text"), def: el.innerHTML.trim() }; }) };
      });
    })).then(function (r) { st.texts = r; drawText(); }).catch(function () { $("#tx").textContent = "Could not load the pages."; });
  }
  function drawText() {
    var T = st.cat.texts;
    $("#tx").innerHTML = st.texts.map(function (g) {
      return '<h3 style="margin-top:20px">' + esc(g.title) + "</h3>" + g.items.map(function (it) {
        var val = T[it.key] != null ? T[it.key] : it.def, long = val.length > 90;
        return '<div class="textrow"><div class="k">' + esc(it.key) + '</div>' + (long ? '<textarea data-t="' + esc(it.key) + '" data-def="' + esc(it.def) + '">' + esc(val) + "</textarea>" : '<input type="text" data-t="' + esc(it.key) + '" data-def="' + esc(it.def) + '" value="' + esc(val) + '">') +
          (T[it.key] != null ? '<button class="btn sec sm" style="margin-top:4px" data-reset="' + esc(it.key) + '">Reset to original</button>' : "") + "</div>";
      }).join("");
    }).join("");
  }
  document.addEventListener("input", function (e) {
    var t = e.target; if (st.tab !== "text" || !t.dataset || t.dataset.t === undefined) return;
    if (t.value.trim() === t.dataset.def) delete st.cat.texts[t.dataset.t]; else st.cat.texts[t.dataset.t] = t.value;
    markDirty();
  });
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-reset]"); if (!b || st.tab !== "text") return;
    delete st.cat.texts[b.getAttribute("data-reset")]; markDirty(); drawText();
  });

  /* ================= ORDERS ================= */
  var STATUSES = ["New", "Paid", "Packed", "Shipped", "Delivered", "Cancelled"];
  function viewOrders(m) {
    m.innerHTML = '<div class="card"><div class="rowx"><h2 style="flex:1;margin:0">Orders</h2><select id="of" style="max-width:170px">' +
      ["All"].concat(STATUSES).map(function (s) { return "<option" + (s === st.filter ? " selected" : "") + ">" + s + "</option>"; }).join("") +
      '</select><button class="btn sec sm" id="oref">Refresh</button></div><p class="muted">Orders come from your Google Sheet. When you set a status here, the customer gets the matching email automatically (payment confirmed, shipped with tracking, cancelled).</p><div id="ol">Loading orders...</div></div>';
    $("#of").onchange = function () { st.filter = this.value; drawOrders(); };
    $("#oref").onclick = function () { st.orders = null; viewOrders(m); };
    if (st.orders) return drawOrders();
    api("orders").then(function (j) { if (!j.ok) { $("#ol").innerHTML = '<p class="err">' + esc(j.error) + "</p>"; return; } st.orders = j.orders; drawOrders(); });
  }
  function drawOrders() {
    var l = $("#ol"); if (!l) return;
    var list = st.orders.filter(function (o) { return st.filter === "All" || o.Status === st.filter; });
    l.innerHTML = list.map(function (o) {
      var id = esc(o["Order ID"]);
      return '<div class="ocard" data-oid="' + id + '"><div class="hd"><div><b>' + id + '</b> <span class="badge ' + esc(o.Status) + '">' + esc(o.Status) + '</span></div><span class="muted">' + esc(new Date(o.Time).toLocaleString("en-IN")) + "</span></div>" +
        "<div><b>" + esc(o.Name) + "</b> · " + esc(o.Phone) + " · " + esc(o.Email) + "</div><pre class='items'>" + esc(o.Items) + "</pre>" +
        "<div>Subtotal " + money(o.Subtotal) + " + Shipping " + money(o.Shipping) + " = <b>" + money(o.Total) + "</b> · UPI ref: <b>" + esc(o.UTR) + "</b> <span class='muted'>(check it in your UPI app)</span></div>" +
        "<div class='muted' style='margin:6px 0 10px'>" + esc(o.Address) + (o.Notes ? "<br>Note: " + esc(o.Notes) : "") + "</div>" +
        '<div class="grid3"><label class="f">Status<select data-o="Status">' + STATUSES.map(function (s) { return "<option" + (s === o.Status ? " selected" : "") + ">" + s + "</option>"; }).join("") + "</select></label>" +
        '<label class="f">Courier<input type="text" data-o="Courier" value="' + esc(o.Courier) + '"></label>' +
        '<label class="f">Tracking ID<input type="text" data-o="Tracking ID" value="' + esc(o["Tracking ID"]) + '"></label></div>' +
        '<label class="f">Tracking link (optional)<input type="url" data-o="Tracking link (optional)" value="' + esc(o["Tracking link (optional)"]) + '"></label>' +
        '<button class="btn sm ok" data-osave="' + id + '">Save &amp; email customer</button></div>';
    }).join("") || '<p class="muted">No orders here yet.</p>';
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-osave]"); if (!b) return;
    var card = b.closest(".ocard"), id = b.getAttribute("data-osave");
    var status = $("[data-o=Status]", card).value, tr = $("[data-o='Tracking ID']", card).value.trim();
    if (status === "Shipped" && !tr && !confirm("No tracking ID entered: the customer will NOT get the shipping email until you add one. Save anyway?")) return;
    b.disabled = true; b.textContent = "Saving...";
    api("order_update", { id: id, status: status, courier: $("[data-o=Courier]", card).value, tracking: tr, link: $("[data-o='Tracking link (optional)']", card).value }).then(function (j) {
      b.disabled = false; b.textContent = "Save & email customer";
      if (j.ok) { toast("Order " + id + " updated.", "ok"); st.orders = null; viewOrders($("#main")); } else toast(j.error || "Could not update", "bad");
    });
  });

  /* ================= HELP ================= */
  function viewHelp(m) {
    m.innerHTML = '<div class="card"><h2>How this works</h2><ol>' +
      "<li><b>Make your changes</b> in any tab (products, prices, photos, shipping, text, videos).</li>" +
      "<li>Press <b>Save &amp; publish</b> at the top. Changes appear on your website in about <b>1 minute</b>. If you do not see them, refresh the page (Ctrl+Shift+R).</li>" +
      "<li>You can leave changes unsaved while you work. The top bar shows <i>Unsaved changes</i> until you publish.</li></ol>" +
      "<h3>Good to know</h3><ul>" +
      "<li><b>Hide instead of delete:</b> untick &ldquo;Show this product on the website&rdquo; to take a product off the site without losing it.</li>" +
      "<li><b>Sold out:</b> tick it and customers still see the product but cannot order it.</li>" +
      "<li><b>Weight:</b> give every option a weight in grams. Shipping is worked out from the total weight.</li>" +
      "<li><b>Photos:</b> upload clear, bright photos. The first photo is the main one on the shop page.</li>" +
      "<li><b>Videos:</b> paste an Instagram reel, YouTube or Google Drive link. Make sure the video is public.</li>" +
      "<li><b>Orders:</b> after you confirm a payment, set the status to Paid. After dispatch, add the courier and tracking ID and set Shipped. The customer is emailed automatically.</li></ul>" +
      "<p class='muted'>Need help? Contact Web Foundry.</p></div>";
  }

  /* ---------- start ---------- */
  if (!API) { $app.innerHTML = '<div class="login"><h2>Not set up</h2><p>The order endpoint is missing in config.js.</p></div>'; return; }
  var saved = ""; try { saved = sessionStorage.getItem("vm_admin_pw") || ""; } catch (x) {}
  if (saved) { st.pw = saved; api("login").then(function (j) { if (j.ok) { st.github = !!j.github; load(); } else { st.pw = ""; renderLogin(); } }); }
  else renderLogin();
})();
