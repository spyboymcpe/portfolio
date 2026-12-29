// SpyBoy Hub v12 Patch for extras.js
// 1) Mod card rendering with category badge, featured tag, version & direct download
export const renderModCard = (p, { card, el, add, badge }) => card(
  p.photo ? el("img", null, { src: p.photo, alt: p.name }) : el("div", "🧩", { className: "ph" }),
  add(el("div", null, { style: "display:flex;gap:6px;flex-wrap:wrap;align-items:center" }),
    el("span", p.cat || "Mod / Pack", { className: "mod-cat-badge" }),
    p.featured && badge("⭐ Featured"),
    p.ver && el("span", "v" + p.ver, { style: "font-size:.82rem;opacity:.85" })
  ),
  el("h3", p.name),
  p.desc && el("p", p.desc),
  /^https:\/\//.test(p.url || "")
    ? el("a", "⬇️ Direct Download", { href: p.url, target: "_blank", rel: "noopener", className: "btn-download" })
    : null
);

// 2) Atomic Cosmic Shop purchase helper
export const buyShopItemAtomic = (mine, F, id, price) => mine({
  points: F.increment(-price),
  owned: F.arrayUnion(id),
  last: id
});
