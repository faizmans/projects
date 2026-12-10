(() => {
  "use strict";

  const db = window.supabase.createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey);
  const QUICK_CATEGORIES = ["Cakes", "Bento", "Brownies", "Chocolates", "Hampers"];

  let items = [];
  let mediaQueue = []; // { kind: "existing" | "file", url, type, file? }
  let editingId = "";
  let filterStatus = "all";
  let searchQuery = "";
  let mobileTab = "menu";
  let toastTimer = null;

  document.addEventListener("DOMContentLoaded", init);

  async function init() {
    const { data: { session } } = await db.auth.getSession();
    renderRoute(session);

    db.auth.onAuthStateChange((_event, nextSession) => {
      renderRoute(nextSession);
    });
  }

  function renderRoute(session) {
    const root = document.getElementById("admin-root");
    if (!root) return;
    root.replaceChildren();

    if (!session) {
      mountLogin(root);
    } else {
      mountDashboard(root);
      renderListSkeletons();
      loadItems();
    }
  }

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function makeCrestSvg(size = 18) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.6");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");

    const paths = [
      "M12 3c.9 1.2 1.4 2.1 1.4 2.9a1.4 1.4 0 1 1-2.8 0C10.6 5.1 11.1 4.2 12 3z",
      "M7 10h10a2 2 0 0 1 2 2v2H5v-2a2 2 0 0 1 2-2z",
      "M4 14h16v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-4z"
    ];
    paths.forEach((d) => {
      const p = document.createElementNS(ns, "path");
      p.setAttribute("d", d);
      svg.appendChild(p);
    });
    const line = document.createElementNS(ns, "line");
    line.setAttribute("x1", "2.5");
    line.setAttribute("y1", "20.5");
    line.setAttribute("x2", "21.5");
    line.setAttribute("y2", "20.5");
    svg.appendChild(line);
    return svg;
  }

  function makeUploadSvg() {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("width", "22");
    svg.setAttribute("height", "22");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.6");
    svg.setAttribute("class", "dropzone-icon");

    const p1 = document.createElementNS(ns, "path");
    p1.setAttribute("d", "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4");
    const p2 = document.createElementNS(ns, "polyline");
    p2.setAttribute("points", "17 8 12 3 7 8");
    const p3 = document.createElementNS(ns, "line");
    p3.setAttribute("x1", "12");
    p3.setAttribute("y1", "3");
    p3.setAttribute("x2", "12");
    p3.setAttribute("y2", "15");

    svg.append(p1, p2, p3);
    return svg;
  }

  /* =========================================================
     1. EDITORIAL LOGIN GATE
     ========================================================= */
  function mountLogin(root) {
    const wrap = el("main", "admin-auth-wrap");
    const card = el("div", "auth-folio");

    const topbar = el("div", "auth-topbar");
    topbar.append(el("span", "", "BAKE INCARE"), el("span", "", "PRIVATE STUDIO"));

    const crest = el("div", "auth-crest");
    crest.appendChild(makeCrestSvg(22));

    const title = el("h1", "auth-title");
    title.append(document.createTextNode("Owner "), el("em", "", "Access"));

    card.append(
      topbar,
      crest,
      title,
      el("p", "auth-sub", "Sign in to manage your live Ahmedabad storefront.")
    );

    const form = el("form", "admin-form");

    const g1 = el("div", "form-group");
    const l1 = el("label", "", "Email");
    l1.htmlFor = "login-email";
    const i1 = el("input");
    i1.type = "email";
    i1.id = "login-email";
    i1.placeholder = "owner@bakeincare.com";
    i1.required = true;
    i1.autocomplete = "email";
    g1.append(l1, i1);

    const g2 = el("div", "form-group");
    const l2 = el("label", "", "Password");
    l2.htmlFor = "login-password";
    const passWrap = el("div", "pass-wrap");
    const i2 = el("input");
    i2.type = "password";
    i2.id = "login-password";
    i2.placeholder = "••••••••";
    i2.required = true;
    i2.autocomplete = "current-password";

    const showBtn = el("button", "pass-toggle", "Show");
    showBtn.type = "button";
    showBtn.addEventListener("click", () => {
      const hidden = i2.type === "password";
      i2.type = hidden ? "text" : "password";
      showBtn.textContent = hidden ? "Hide" : "Show";
    });
    passWrap.append(i2, showBtn);
    g2.append(l2, passWrap);

    const btn = el("button", "full-btn", "Unlock Studio");
    btn.type = "submit";
    btn.id = "login-btn";

    form.append(g1, g2, btn);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      btn.disabled = true;
      btn.textContent = "Verifying...";
      card.classList.remove("is-error");

      const { error } = await db.auth.signInWithPassword({
        email: i1.value.trim(),
        password: i2.value
      });

      if (error) {
        btn.disabled = false;
        btn.textContent = "Unlock Studio";
        card.classList.add("is-error");
        toast("Invalid email or password");
      }
    });

    const back = el("a", "auth-back", "← Return to Storefront");
    back.href = "index.html";

    card.append(form, back);
    wrap.appendChild(card);
    root.appendChild(wrap);
  }

  /* =========================================================
     2. STUDIO DASHBOARD WORKSPACE
     ========================================================= */
  function mountDashboard(root) {
    const shell = el("div", "admin-shell");
    shell.id = "studio-shell";
    shell.dataset.mobileTab = mobileTab;

    // Header
    const header = el("header", "studio-header");
    const hInner = el("div", "container studio-header-inner");

    const brandWrap = el("div", "studio-brand-wrap");
    const crest = el("div", "studio-crest");
    crest.appendChild(makeCrestSvg(17));
    const brand = el("div", "studio-brand");
    const sub = el("span", "studio-sub");
    sub.append(el("span", "live-pulse"), document.createTextNode("Live Studio"));
    brand.append(el("h1", "dash-brand", "Bake Incare"), sub);
    brandWrap.append(crest, brand);

    const nav = el("div", "studio-nav");
    const viewLink = el("a", "st-nav-btn", "Store ↗");
    viewLink.href = "index.html";
    viewLink.target = "_blank";
    viewLink.rel = "noopener noreferrer";

    const outBtn = el("button", "st-nav-btn", "Sign Out");
    outBtn.type = "button";
    outBtn.addEventListener("click", async () => {
      await db.auth.signOut();
      toast("Signed out");
    });

    nav.append(viewLink, outBtn);
    hInner.append(brandWrap, nav);
    header.appendChild(hInner);

    // Architectural Stats Strip
    const statsSection = el("section", "container studio-stats");
    const statsLedger = el("div", "stats-ledger");
    statsLedger.append(
      makeStatTile("Total Bakes", "stat-total", ""),
      makeStatTile("In Stock", "stat-in", "in"),
      makeStatTile("Sold Out", "stat-out", "out")
    );
    statsSection.appendChild(statsLedger);

    // Mobile Tab Switcher
    const tabsWrap = el("div", "container");
    const mobileTabs = el("div", "mobile-tabs");
    const tabMenu = el("button", "mobile-tab-btn active", "Live Menu");
    tabMenu.type = "button";
    tabMenu.id = "mtab-menu";
    const tabForm = el("button", "mobile-tab-btn", "+ Add Bake");
    tabForm.type = "button";
    tabForm.id = "mtab-form";

    tabMenu.addEventListener("click", () => setMobileTab("menu"));
    tabForm.addEventListener("click", () => setMobileTab("form"));
    mobileTabs.append(tabMenu, tabForm);
    tabsWrap.appendChild(mobileTabs);

    // Main Grid
    const main = el("main", "container admin-grid");
    main.id = "studio-grid";
    main.dataset.mobileTab = mobileTab;

    // LEFT: Editor Card with Live Storefront Preview
    const formCard = el("section", "admin-card");
    formCard.id = "panel-form";

    const head = el("div", "admin-card-head");
    const heading = el("h2", "", "Add New Bake");
    heading.id = "form-heading";
    const cancelBtn = el("button", "btn-text hidden", "Cancel Edit");
    cancelBtn.type = "button";
    cancelBtn.id = "cancel-edit-btn";
    cancelBtn.addEventListener("click", resetForm);
    head.append(heading, cancelBtn);

    // Live Storefront Preview Strip
    const previewBox = el("div", "live-preview-box");
    const lpThumb = el("div", "lp-thumb");
    lpThumb.id = "lp-thumb";
    const lpMeta = el("div", "lp-meta");
    const lpKickerRow = el("div", "lp-kicker-row");
    const lpCat = el("span", "lp-kicker", "LIVE PREVIEW • CAKES");
    lpCat.id = "lp-cat";
    const lpStatus = el("span", "lp-status in", "In Stock");
    lpStatus.id = "lp-status";
    lpKickerRow.append(lpCat, lpStatus);

    const lpTitle = el("div", "lp-title", "Your Bake Title");
    lpTitle.id = "lp-title";
    const lpPrice = el("div", "lp-price", `${CONFIG.currency}0`);
    lpPrice.id = "lp-price";
    lpMeta.append(lpKickerRow, lpTitle, lpPrice);
    previewBox.append(lpThumb, lpMeta);

    const form = el("form", "admin-form");
    form.id = "product-form";

    const idIn = el("input");
    idIn.type = "hidden";
    idIn.id = "prod-id";

    const nameGrp = makeField("Product Name", "prod-name", "text", true, 90, "e.g. Belgian Truffle Cake (500g)");

    const row2 = el("div", "form-row-2");
    const catGrp = makeField("Category", "prod-category", "text", true, 40, "Cakes / Bento / Brownies");
    const catChips = el("div", "cat-chips");
    catChips.id = "cat-chips";
    QUICK_CATEGORIES.forEach((cat) => {
      const chip = el("button", "cat-chip", cat);
      chip.type = "button";
      chip.dataset.cat = cat;
      chip.addEventListener("click", () => {
        const input = document.getElementById("prod-category");
        if (input) {
          input.value = cat;
          syncLivePreview();
        }
      });
      catChips.appendChild(chip);
    });
    catGrp.appendChild(catChips);

    row2.append(catGrp, makeField("Price (₹)", "prod-price", "number", true, 10, "650"));

    // Description with live character counter
    const descGrp = el("div", "form-group");
    const descRow = el("div", "label-row");
    const descLbl = el("label", "", "Short Description");
    descLbl.htmlFor = "prod-desc";
    const charCnt = el("span", "char-count", "0 / 240");
    charCnt.id = "desc-count";
    descRow.append(descLbl, charCnt);

    const descArea = el("textarea");
    descArea.id = "prod-desc";
    descArea.rows = 3;
    descArea.maxLength = 240;
    descArea.placeholder = "Weight, flavor notes, 100% eggless availability...";
    descArea.addEventListener("input", () => {
      charCnt.textContent = `${descArea.value.length} / 240`;
    });
    descGrp.append(descRow, descArea);

    // Custom Upload Dropzone
    const photoGrp = el("div", "form-group");
    const photoLbl = el("label", "", "Photos & Short Videos (Tap any thumbnail to set Cover)");
    photoLbl.htmlFor = "prod-photo";

    const dropzone = el("label", "upload-dropzone");
    dropzone.htmlFor = "prod-photo";
    const photoIn = el("input");
    photoIn.type = "file";
    photoIn.id = "prod-photo";
    photoIn.accept = "image/*,video/mp4,video/webm,video/quicktime";
    photoIn.multiple = true;

    const dzTitle = el("span", "dropzone-title", "Tap or drop photos & short videos");
    dzTitle.id = "dropzone-title";
    const dzHint = el("span", "dropzone-hint", "Auto-compressed to fast WebP • Up to 6 files");
    dropzone.append(photoIn, makeUploadSvg(), dzTitle, dzHint);

    ["dragenter", "dragover"].forEach((ev) => {
      dropzone.addEventListener(ev, (e) => {
        e.preventDefault();
        dropzone.classList.add("is-dragover");
      });
    });
    ["dragleave", "drop"].forEach((ev) => {
      dropzone.addEventListener(ev, (e) => {
        e.preventDefault();
        dropzone.classList.remove("is-dragover");
        if (ev === "drop" && e.dataTransfer?.files?.length) {
          addFilesToQueue(Array.from(e.dataTransfer.files));
        }
      });
    });

    photoIn.addEventListener("change", () => {
      if (photoIn.files?.length) {
        addFilesToQueue(Array.from(photoIn.files));
        photoIn.value = "";
      }
    });

    const previewGrid = el("div", "media-preview-grid");
    previewGrid.id = "media-preview-grid";
    photoGrp.append(photoLbl, dropzone, previewGrid);

    // Availability Toggle Switch
    const stockLbl = el("label", "toggle-row");
    const toggleCopy = el("div", "toggle-copy");
    toggleCopy.append(
      el("strong", "", "Available to Order"),
      el("span", "", "Switch off anytime to show Sold Out on the storefront")
    );
    const switchWrap = el("span", "switch-wrap");
    const stockChk = el("input");
    stockChk.type = "checkbox";
    stockChk.id = "prod-stock";
    stockChk.checked = true;
    switchWrap.append(stockChk, el("span", "switch-track"));
    stockLbl.append(toggleCopy, switchWrap);

    const saveBtn = el("button", "full-btn", "Publish to Live Menu");
    saveBtn.type = "submit";
    saveBtn.id = "save-btn";

    form.append(idIn, nameGrp, row2, descGrp, photoGrp, stockLbl, saveBtn);
    form.addEventListener("input", syncLivePreview);
    form.addEventListener("change", syncLivePreview);
    form.addEventListener("submit", handleSave);
    formCard.append(head, previewBox, form);

    // RIGHT: Live Menu Manager Card
    const listCard = el("section", "admin-card");
    listCard.id = "panel-menu";

    const listHead = el("div", "admin-card-head");
    const listTitle = el("h2", "", "Live Menu ");
    const countSpan = el("span", "tabular", "(0)");
    countSpan.id = "admin-count";
    listTitle.appendChild(countSpan);
    listHead.appendChild(listTitle);

    const toolbar = el("div", "menu-toolbar");
    const searchIn = el("input", "menu-search-input");
    searchIn.type = "search";
    searchIn.placeholder = "Search cakes, brownies...";
    searchIn.addEventListener("input", (e) => {
      searchQuery = e.target.value.trim().toLowerCase();
      renderList();
    });

    const filterPills = el("div", "filter-pills");
    [
      { key: "all", label: "All" },
      { key: "in", label: "In Stock" },
      { key: "out", label: "Sold Out" }
    ].forEach((f) => {
      const b = el("button", `filter-pill${f.key === filterStatus ? " active" : ""}`, f.label);
      b.type = "button";
      b.dataset.filter = f.key;
      b.addEventListener("click", () => {
        filterStatus = f.key;
        filterPills.querySelectorAll(".filter-pill").forEach((p) =>
          p.classList.toggle("active", p.dataset.filter === filterStatus)
        );
        renderList();
      });
      filterPills.appendChild(b);
    });

    toolbar.append(searchIn, filterPills);

    const listBox = el("div", "admin-list");
    listBox.id = "admin-list";
    listBox.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-action]");
      if (!btn) return;
      const { action, id } = btn.dataset;
      if (action === "toggle") toggleStock(id);
      if (action === "edit") startEdit(id);
      if (action === "delete") openDeleteDialog(id);
    });

    listCard.append(listHead, toolbar, listBox);
    main.append(formCard, listCard);

    // Mobile Floating Quick-Add Button
    const fab = el("button", "mobile-fab", "+ Add Bake");
    fab.type = "button";
    fab.addEventListener("click", () => {
      resetForm();
      setMobileTab("form");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    shell.append(header, statsSection, tabsWrap, main, fab);
    root.appendChild(shell);
    syncLivePreview();
  }

  function makeStatTile(label, id, valClass) {
    const tile = el("div", "stat-tile");
    const val = el("span", `stat-val ${valClass}`.trim(), "0");
    val.id = id;
    tile.append(el("span", "stat-label", label), val);
    return tile;
  }

  function setMobileTab(tab) {
    mobileTab = tab;
    const grid = document.getElementById("studio-grid");
    const shell = document.getElementById("studio-shell");
    if (grid) grid.dataset.mobileTab = tab;
    if (shell) shell.dataset.mobileTab = tab;
    document.getElementById("mtab-menu")?.classList.toggle("active", tab === "menu");
    document.getElementById("mtab-form")?.classList.toggle("active", tab === "form");
  }

  function makeField(labelText, id, type, req, maxLen, placeholder) {
    const g = el("div", "form-group");
    const l = el("label", "", labelText);
    l.htmlFor = id;
    const i = el("input");
    i.type = type;
    i.id = id;
    i.required = req;
    if (type === "number") {
      i.min = "0";
      i.step = "1";
      i.inputMode = "numeric";
    } else {
      i.maxLength = maxLen;
    }
    i.placeholder = placeholder;
    g.append(l, i);
    return g;
  }

  /* =========================================================
     3. SMART MEDIA QUEUE & LIVE CARD PREVIEW
     ========================================================= */
  function addFilesToQueue(files) {
    const remaining = 6 - mediaQueue.length;
    if (remaining <= 0) {
      toast("Maximum 6 media files allowed");
      return;
    }
    files.slice(0, remaining).forEach((file) => {
      const isVid = file.type.startsWith("video/");
      const isImg = file.type.startsWith("image/");
      if (!isImg && !isVid) return;
      mediaQueue.push({
        kind: "file",
        file,
        url: URL.createObjectURL(file),
        type: isVid ? "video" : "image"
      });
    });
    renderMediaPreviews();
    syncLivePreview();
  }

  function renderMediaPreviews() {
    const grid = document.getElementById("media-preview-grid");
    if (!grid) return;
    grid.replaceChildren();

    mediaQueue.forEach((m, idx) => {
      const box = el("div", `media-preview-item${idx === 0 ? " is-cover" : ""}`);
      box.title = idx === 0 ? "Cover media" : "Tap to set as Cover";

      const node = document.createElement(m.type === "video" ? "video" : "img");
      node.src = m.url;
      if (m.type === "video") node.muted = true;

      box.addEventListener("click", (e) => {
        if (e.target.closest(".media-remove-btn") || idx === 0) return;
        const [picked] = mediaQueue.splice(idx, 1);
        mediaQueue.unshift(picked);
        renderMediaPreviews();
        syncLivePreview();
        toast("Updated cover photo");
      });

      const rm = el("button", "media-remove-btn", "✕");
      rm.type = "button";
      rm.setAttribute("aria-label", "Remove file");
      rm.addEventListener("click", (e) => {
        e.stopPropagation();
        if (m.kind === "file") URL.revokeObjectURL(m.url);
        mediaQueue.splice(idx, 1);
        renderMediaPreviews();
        syncLivePreview();
      });

      box.append(node, rm);
      if (idx === 0) box.appendChild(el("span", "cover-pill", "Cover"));
      grid.appendChild(box);
    });

    const dzTitle = document.getElementById("dropzone-title");
    if (dzTitle) {
      dzTitle.textContent = mediaQueue.length
        ? `${mediaQueue.length} of 6 media ready • Tap to add more`
        : "Tap or drop photos & short videos";
    }
  }

  function syncLivePreview() {
    const name = document.getElementById("prod-name")?.value.trim() || "Your Bake Title";
    const cat = document.getElementById("prod-category")?.value.trim() || "Cakes";
    const price = document.getElementById("prod-price")?.value || "0";
    const inStock = document.getElementById("prod-stock")?.checked ?? true;

    const lpCat = document.getElementById("lp-cat");
    const lpStatus = document.getElementById("lp-status");
    const lpTitle = document.getElementById("lp-title");
    const lpPrice = document.getElementById("lp-price");
    const lpThumb = document.getElementById("lp-thumb");

    if (lpCat) lpCat.textContent = `PREVIEW • ${cat.toUpperCase()}`;
    if (lpTitle) lpTitle.textContent = name;
    if (lpPrice) lpPrice.textContent = `${CONFIG.currency}${price}`;
    if (lpStatus) {
      lpStatus.textContent = inStock ? "In Stock" : "Sold Out";
      lpStatus.className = `lp-status ${inStock ? "in" : "out"}`;
    }

    document.querySelectorAll("#cat-chips .cat-chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.cat.toLowerCase() === cat.toLowerCase());
    });

    if (lpThumb) {
      lpThumb.replaceChildren();
      const first = mediaQueue[0];
      if (first) {
        const node = document.createElement(first.type === "video" ? "video" : "img");
        node.src = first.url;
        if (first.type === "video") node.muted = true;
        lpThumb.appendChild(node);
      } else {
        lpThumb.appendChild(el("span", "lp-fallback", name.charAt(0).toUpperCase()));
      }
    }
  }

  /* =========================================================
     4. DATA OPERATIONS & OPTIMISTIC UPDATES
     ========================================================= */
  function renderListSkeletons() {
    const list = document.getElementById("admin-list");
    if (!list) return;
    list.replaceChildren();
    for (let i = 0; i < 3; i++) {
      const row = el("div", "st-skel-row");
      const thumb = el("div", "st-skel-box st-skel-thumb");
      const lines = el("div", "st-skel-lines");
      lines.append(el("div", "st-skel-box st-skel-l1"), el("div", "st-skel-box st-skel-l2"));
      row.append(thumb, lines);
      list.appendChild(row);
    }
  }

  function compressImage(file, maxDim = 1000, quality = 0.8) {
    return new Promise((resolve) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
        canvas.toBlob((blob) => resolve(blob || file), "image/webp", quality);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        resolve(file);
      };
      img.src = url;
    });
  }

  async function loadItems() {
    const { data, error } = await db
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast("Failed to load menu");
      return;
    }
    items = data || [];
    updateStats();
    renderList();
  }

  function updateStats() {
    const inCount = items.filter((i) => i.in_stock).length;
    const outCount = items.length - inCount;
    const setVal = (id, v) => {
      const n = document.getElementById(id);
      if (n) n.textContent = String(v);
    };
    setVal("stat-total", items.length);
    setVal("stat-in", inCount);
    setVal("stat-out", outCount);
  }

  function renderList() {
    const list = document.getElementById("admin-list");
    if (!list) return;
    list.replaceChildren();

    const filtered = items.filter((item) => {
      const okStatus =
        filterStatus === "all" ||
        (filterStatus === "in" && item.in_stock) ||
        (filterStatus === "out" && !item.in_stock);
      const okSearch =
        !searchQuery ||
        item.name.toLowerCase().includes(searchQuery) ||
        (item.category || "").toLowerCase().includes(searchQuery);
      return okStatus && okSearch;
    });

    const countEl = document.getElementById("admin-count");
    if (countEl) countEl.textContent = `(${filtered.length})`;

    if (!filtered.length) {
      list.appendChild(
        el("p", "auth-sub", items.length ? "No matching bakes found." : "No bakes yet. Add your first creation.")
      );
      return;
    }

    filtered.forEach((item) => {
      const row = el(
        "div",
        `admin-row${item.in_stock ? "" : " is-soldout"}${editingId === item.id ? " is-editing" : ""}`
      );

      const cover =
        item.image_url ||
        (Array.isArray(item.media_urls) && item.media_urls[0]?.url) ||
        "";
      const isVid = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(cover);

      const thumb = document.createElement(isVid ? "video" : "img");
      thumb.className = "admin-thumb";
      if (isVid) thumb.muted = true;
      else thumb.alt = item.name;
      if (cover) thumb.src = cover;

      const mediaCount =
        Array.isArray(item.media_urls) && item.media_urls.length
          ? item.media_urls.length
          : item.image_url
            ? 1
            : 0;

      const info = el("div", "admin-info");
      info.append(
        el("strong", "", item.name),
        el("span", "admin-meta", `${item.category} • ${CONFIG.currency}${item.price} • ${mediaCount} media`)
      );

      const actions = el("div", "admin-actions");
      const sBtn = el("button", `chip-btn ${item.in_stock ? "in" : "out"}`, item.in_stock ? "In Stock" : "Sold Out");
      sBtn.type = "button";
      sBtn.dataset.action = "toggle";
      sBtn.dataset.id = item.id;

      const eBtn = el("button", "chip-btn", "Edit");
      eBtn.type = "button";
      eBtn.dataset.action = "edit";
      eBtn.dataset.id = item.id;

      const dBtn = el("button", "chip-btn danger", "Delete");
      dBtn.type = "button";
      dBtn.dataset.action = "delete";
      dBtn.dataset.id = item.id;

      actions.append(sBtn, eBtn, dBtn);
      row.append(thumb, info, actions);
      list.appendChild(row);
    });
  }

  async function uploadMediaFile(file) {
    const isImg = file.type.startsWith("image/");
    const isVid = file.type.startsWith("video/");
    if (!isImg && !isVid) throw new Error("Only images and videos are allowed.");

    const maxBytes = isVid ? 15 * 1024 * 1024 : 10 * 1024 * 1024;
    if (file.size > maxBytes) {
      throw new Error(isVid ? "Video must be under 15MB." : "Image must be under 10MB.");
    }

    let uploadBody = file;
    let ext = (file.name.split(".").pop() || (isVid ? "mp4" : "jpg")).replace(/[^a-zA-Z0-9]/g, "");
    let contentType = file.type;

    if (isImg) {
      uploadBody = await compressImage(file, 1000, 0.8);
      if (uploadBody.type === "image/webp") {
        ext = "webp";
        contentType = "image/webp";
      }
    }

    const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const { error } = await db.storage
      .from("product-images")
      .upload(path, uploadBody, {
        cacheControl: "31536000",
        contentType,
        upsert: false
      });

    if (error) throw error;
    return {
      url: db.storage.from("product-images").getPublicUrl(path).data.publicUrl,
      type: isVid ? "video" : "image"
    };
  }

  async function handleSave(e) {
    e.preventDefault();
    const btn = document.getElementById("save-btn");
    btn.disabled = true;
    btn.textContent = "Optimizing & Publishing...";

    try {
      const id = document.getElementById("prod-id").value;
      const finalMedia = [];

      for (const m of mediaQueue.slice(0, 6)) {
        if (m.kind === "existing") {
          finalMedia.push({ url: m.url, type: m.type });
        } else {
          finalMedia.push(await uploadMediaFile(m.file));
          URL.revokeObjectURL(m.url);
        }
      }

      const payload = {
        name: document.getElementById("prod-name").value.trim().slice(0, 90),
        category: document.getElementById("prod-category").value.trim().slice(0, 40) || "Cakes",
        price: Number(document.getElementById("prod-price").value),
        description: document.getElementById("prod-desc").value.trim().slice(0, 240),
        in_stock: document.getElementById("prod-stock").checked,
        image_url: finalMedia[0] ? finalMedia[0].url : "",
        media_urls: finalMedia
      };

      const { error } = id
        ? await db.from("products").update(payload).eq("id", id)
        : await db.from("products").insert(payload);

      if (error) throw error;
      resetForm();
      await loadItems();
      setMobileTab("menu");
      toast(id ? "Bake updated" : "Published to live menu");
    } catch (err) {
      toast(err.message || "Save failed");
    } finally {
      btn.disabled = false;
      btn.textContent = editingId ? "Update Bake" : "Publish to Live Menu";
    }
  }

  async function toggleStock(id) {
    const item = items.find((i) => i.id === id);
    if (!item) return;

    // Optimistic UI update
    const nextState = !item.in_stock;
    item.in_stock = nextState;
    updateStats();
    renderList();

    const { error } = await db.from("products").update({ in_stock: nextState }).eq("id", id);
    if (error) {
      item.in_stock = !nextState;
      updateStats();
      renderList();
      toast("Update failed");
      return;
    }
    toast(nextState ? "Marked In Stock" : "Marked Sold Out");
  }

  function startEdit(id) {
    const item = items.find((i) => i.id === id);
    if (!item) return;

    clearMediaQueueUrls();
    editingId = item.id;
    document.getElementById("prod-id").value = item.id;
    document.getElementById("prod-name").value = item.name;
    document.getElementById("prod-category").value = item.category;
    document.getElementById("prod-price").value = item.price;
    const descEl = document.getElementById("prod-desc");
    descEl.value = item.description || "";
    const charCnt = document.getElementById("desc-count");
    if (charCnt) charCnt.textContent = `${descEl.value.length} / 240`;
    document.getElementById("prod-stock").checked = item.in_stock;

    const existing =
      Array.isArray(item.media_urls) && item.media_urls.length
        ? item.media_urls
        : item.image_url
          ? [{ url: item.image_url, type: /\.(mp4|webm|mov|m4v)(\?|$)/i.test(item.image_url) ? "video" : "image" }]
          : [];

    mediaQueue = existing.map((m) => ({ kind: "existing", url: m.url, type: m.type || "image" }));
    renderMediaPreviews();
    syncLivePreview();

    document.getElementById("form-heading").textContent = "Edit Bake";
    document.getElementById("save-btn").textContent = "Update Bake";
    document.getElementById("cancel-edit-btn").classList.remove("hidden");
    const formTabBtn = document.getElementById("mtab-form");
    if (formTabBtn) formTabBtn.textContent = "Editing Bake";

    setMobileTab("form");
    renderList();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openDeleteDialog(id) {
    const item = items.find((i) => i.id === id);
    if (!item) return;

    const backdrop = el("div", "confirm-backdrop");
    const box = el("div", "confirm-box");
    box.append(
      el("h3", "", "Delete Bake?"),
      el("p", "", `Remove "${item.name}" and its uploaded media permanently from your live storefront?`)
    );

    const actions = el("div", "confirm-actions");
    const cancel = el("button", "btn-cancel-dlg", "Keep It");
    cancel.type = "button";
    const confirm = el("button", "btn-confirm-del", "Delete");
    confirm.type = "button";

    const close = () => backdrop.remove();
    cancel.addEventListener("click", close);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) close();
    });

    confirm.addEventListener("click", async () => {
      confirm.disabled = true;
      confirm.textContent = "Deleting...";
      await executeDelete(item);
      close();
    });

    actions.append(cancel, confirm);
    box.appendChild(actions);
    backdrop.appendChild(box);
    document.body.appendChild(backdrop);
  }

  async function executeDelete(item) {
    const { error } = await db.from("products").delete().eq("id", item.id);
    if (error) {
      toast("Delete failed");
      return;
    }

    const urls = (Array.isArray(item.media_urls) ? item.media_urls.map((m) => m.url) : []).concat(
      item.image_url ? [item.image_url] : []
    );
    const paths = [...new Set(urls)]
      .filter((u) => u && u.includes("/product-images/"))
      .map((u) => u.split("/product-images/")[1]);

    if (paths.length) {
      await db.storage.from("product-images").remove(paths);
    }

    if (editingId === item.id) resetForm();
    await loadItems();
    toast("Bake deleted");
  }

  function clearMediaQueueUrls() {
    mediaQueue.forEach((m) => {
      if (m.kind === "file") URL.revokeObjectURL(m.url);
    });
    mediaQueue = [];
  }

  function resetForm() {
    editingId = "";
    const form = document.getElementById("product-form");
    if (form) form.reset();
    document.getElementById("prod-id").value = "";
    const charCnt = document.getElementById("desc-count");
    if (charCnt) charCnt.textContent = "0 / 240";
    clearMediaQueueUrls();
    renderMediaPreviews();
    syncLivePreview();
    document.getElementById("form-heading").textContent = "Add New Bake";
    document.getElementById("save-btn").textContent = "Publish to Live Menu";
    document.getElementById("cancel-edit-btn").classList.add("hidden");
    const formTabBtn = document.getElementById("mtab-form");
    if (formTabBtn) formTabBtn.textContent = "+ Add Bake";
    renderList();
  }

  function toast(msg) {
    const elNode = document.getElementById("toast");
    if (!elNode) return;
    elNode.textContent = msg;
    elNode.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => elNode.classList.remove("show"), 2200);
  }
})();