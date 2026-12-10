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
        sub: "Hands-on & online mentorship by Bushra Patel",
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

    if (CONFIG.showAgencyCredit) {
      const footer = document.getElementById("bio-footer");
      if (footer) {
        footer.textContent = "Crafted by ";
        const credit = document.createElement("a");
        credit.href = "https://instagram.com/zyrac__";
        credit.target = "_blank";
        credit.rel = "noopener noreferrer";
        credit.textContent = "@zyrac__";
        footer.appendChild(credit);
      }
    }
  });
})();