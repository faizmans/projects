(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const title = CONFIG.displayTitle || CONFIG.brandName || "Bake Incare";
    const owner = CONFIG.ownerName || "Bushra Patel";
    const stats = CONFIG.statsBadge || "500+ Orders Completed";
    const phone = String(CONFIG.whatsappNumber || "").replace(/\D/g, "");
    const igHandle = String(CONFIG.instagramHandle || "bake_incare").replace(/^@/, "");

    document.title = `${title} — Links`;

    const nameEl = document.getElementById("bio-name");
    const metaEl = document.getElementById("bio-meta");
    const tagEl = document.getElementById("bio-tagline");
    if (nameEl) nameEl.textContent = title;
    if (metaEl) metaEl.textContent = `By ${owner} • ${stats}`;
    if (tagEl) tagEl.textContent = CONFIG.tagline || "Handcrafted eggless cakes, brownies & artisanal chocolates.";

    const waCustom = `https://wa.me/${phone}?text=${encodeURIComponent(
      `Hi ${title} (${owner}), I would like to inquire about a custom cake in Ahmedabad.`
    )}`;

    const links = [
      {
        num: "01",
        title: "Order from Live Menu",
        sub: "Browse cakes, check prices & pay via UPI",
        href: "index.html",
        primary: true,
        external: false
      },
      {
        num: "02",
        title: "Home Baker Training & Workshops",
        sub: `Hands-on & online mentorship by ${owner}`,
        href: "index.html#academy",
        primary: false,
        external: false
      },
      {
        num: "03",
        title: "Custom Cake Inquiry",
        sub: "Share your theme, weight & date on WhatsApp",
        href: waCustom,
        primary: false,
        external: true
      },
      {
        num: "04",
        title: `Instagram (@${igHandle})`,
        sub: "Daily bakes, customer reviews & reels",
        href: `https://instagram.com/${igHandle}`,
        primary: false,
        external: true
      }
    ];

    const list = document.getElementById("bio-list");
    if (list) {
      list.replaceChildren();
      links.forEach((item, idx) => {
        const a = document.createElement("a");
        a.href = item.href;
        a.className = `bio-card bio-anim-${idx + 1}${item.primary ? " primary" : ""}`;
        if (item.external) {
          a.target = "_blank";
          a.rel = "noopener noreferrer";
        }

        const num = document.createElement("span");
        num.className = "bio-num";
        num.textContent = item.num;

        const copy = document.createElement("div");
        copy.className = "bio-copy";
        const strong = document.createElement("strong");
        strong.textContent = item.title;
        const small = document.createElement("small");
        small.textContent = item.sub;
        copy.append(strong, small);

        const arrow = document.createElement("span");
        arrow.className = "bio-arrow";
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = item.external ? "↗" : "→";

        a.append(num, copy, arrow);
        list.appendChild(a);
      });
    }

    mountAgencyCredit("bio-footer");
  });

  function mountAgencyCredit(containerId) {
    if (!CONFIG.showAgencyCredit) return;
    const footer = document.getElementById(containerId);
    if (!footer) return;
    footer.replaceChildren();

    const ns = "http://www.w3.org/2000/svg";

    const badge = document.createElement("a");
    badge.className = "zyrac-badge";
    badge.href = "https://instagram.com/zyrac__";
    badge.target = "_blank";
    badge.rel = "noopener noreferrer";
    badge.setAttribute("aria-label", "Crafted by @zyrac__ on Instagram");

    // 1. Geometric Z Monogram
    const mark = document.createElement("span");
    mark.className = "zyrac-mark";
    mark.setAttribute("aria-hidden", "true");
    const zSvg = document.createElementNS(ns, "svg");
    zSvg.setAttribute("width", "13");
    zSvg.setAttribute("height", "13");
    zSvg.setAttribute("viewBox", "0 0 16 16");
    zSvg.setAttribute("fill", "none");
    const zPath = document.createElementNS(ns, "path");
    zPath.setAttribute("class", "zyrac-z-path");
    zPath.setAttribute("d", "M3.2 3.5H12.8L3.2 12.5H12.8");
    zPath.setAttribute("stroke", "currentColor");
    zPath.setAttribute("stroke-width", "2.1");
    zPath.setAttribute("stroke-linecap", "round");
    zPath.setAttribute("stroke-linejoin", "round");
    zSvg.appendChild(zPath);
    mark.appendChild(zSvg);

    // 2. Kinetic Rolling Handle
    const copy = document.createElement("span");
    copy.className = "zyrac-copy";
    const label = document.createElement("span");
    label.className = "zyrac-label";
    label.textContent = "Crafted by";

    const slot = document.createElement("span");
    slot.className = "zyrac-slot";
    const hMain = document.createElement("span");
    hMain.className = "zyrac-handle main";
    hMain.textContent = "@zyrac__";
    const hClone = document.createElement("span");
    hClone.className = "zyrac-handle clone";
    hClone.setAttribute("aria-hidden", "true");
    hClone.textContent = "@zyrac__";
    slot.append(hMain, hClone);
    copy.append(label, slot);

    // 3. Double-Arrow Portal
    const arrowWrap = document.createElement("span");
    arrowWrap.className = "zyrac-arrow";
    arrowWrap.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 2; i++) {
      const aSvg = document.createElementNS(ns, "svg");
      aSvg.setAttribute("width", "12");
      aSvg.setAttribute("height", "12");
      aSvg.setAttribute("viewBox", "0 0 16 16");
      aSvg.setAttribute("fill", "none");
      const aPath = document.createElementNS(ns, "path");
      aPath.setAttribute("d", "M4.5 11.5L11.5 4.5M11.5 4.5H5.5M11.5 4.5V10.5");
      aPath.setAttribute("stroke", "currentColor");
      aPath.setAttribute("stroke-width", "1.8");
      aPath.setAttribute("stroke-linecap", "round");
      aPath.setAttribute("stroke-linejoin", "round");
      aSvg.appendChild(aPath);
      arrowWrap.appendChild(aSvg);
    }

    badge.append(mark, copy, arrowWrap);
    footer.appendChild(badge);
  }
})();