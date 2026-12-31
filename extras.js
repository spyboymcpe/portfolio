import { auth, db, F, A, $, el, add, btn, input, fail, link, shrink, buildCosmeticsCatalog, DEFAULT_MODS } from "./app.js?v=13";

const NORMALIZED_DEFAULT_MODS = DEFAULT_MODS.map(m => ({
  id: m.id,
  name: m.name,
  cat: m.category,
  subcat: m.subcategory,
  ver: m.version,
  desc: `${m.subcategory} • Developed by ${m.developer}`,
  url: m.downloadUrl,
  featured: m.featured
}));

const col = (...p) => F.collection(db, ...p), ref = (...p) => F.doc(db, ...p);
const card = (...k) => add(el("div", null, { className: "card" }), ...k);
const limiter = new window.CoreLayer.RateLimiter();
const notify = (msg, type = "info") => window.PremiumUI?.toast ? window.PremiumUI.toast(msg, type) : alert(msg);

const BASE_ITEMS = {
  gold: { name: "Gold Name", price: 50, slot: "fx", cssClass: "gold", tier: "Starter" },
  rainbow: { name: "Rainbow Name", price: 100, slot: "fx", cssClass: "rainbow", tier: "Pro" },
  neon: { name: "Neon Frame", price: 30, slot: "frame", cssClass: "neon", tier: "Starter" },
  fire: { name: "Fire Frame", price: 60, slot: "frame", cssClass: "fire", tier: "Pro" }
};
const COSMETICS = buildCosmeticsCatalog(3050);
let user = null, me = null, users = [], guilds = [], packs = [], vault = [], tickets = [], shopDocs = [], voucherPacks = [], myVouchers = [], txList = [], offs = [], tried = {}, shopPage = 0, shopQuery = "", shopTier = "ALL", shopTimer, modQ = "", modCat = "All";
const mine = data => F.updateDoc(ref("users", user.uid), data).catch(fail);
const need = () => card(el("p", "Sign in on the Arena page and create a profile first."));

function logTx(type, points, cash, note) {
  if (!user) return;
  F.addDoc(col("walletTx"), { uid: user.uid, type, points, cash, note, status: "completed", createdAt: F.serverTimestamp() }).catch(() => {});
}

async function buyVoucherWithWinFirst(pack) {
  const gate = limiter.allow("voucher-buy", 2, 8000);
  if (!gate.ok) return notify(`Please wait ${gate.retryAfterSec}s before ordering again.`, "error");
  const price = Number(pack.price) || 0;
  if (!user || !me) return notify("Please sign in first.", "error");
  try {
    await F.runTransaction(db, async tx => {
      const uRef = ref("users", user.uid);
      const snap = await tx.get(uRef);
      const d = snap.data() || {};
      let win = Number(d.winBalance ?? d.cashBalance ?? 0);
      let dep = Number(d.depositBalance ?? 0);
      if (win + dep < price) throw new Error("Insufficient balance (Win + Deposit Balance).");
      if (win >= price) {
        win = Math.round((win - price) * 100) / 100;
      } else {
        const rem = price - win;
        win = 0;
        dep = Math.round((dep - rem) * 100) / 100;
      }
      tx.update(uRef, { winBalance: win, depositBalance: dep, cashBalance: Math.round((win + dep) * 100) / 100 });
    });
    await F.addDoc(col("voucherOrders"), {
      uid: user.uid,
      tag: me.tag,
      packId: pack.id,
      title: pack.title,
      brand: pack.brand || "Google Play",
      price,
      code: "",
      status: "pending",
      createdAt: F.serverTimestamp()
    });
    logTx("voucher_buy", 0, -price, `Voucher: ${pack.title}`);
    notify("Voucher order placed! Your redeem code will appear automatically below once fulfilled by Admin.", "success");
  } catch (e) { fail(e); }
}

function style() {
  if (!me) return $("style").replaceChildren(need());
  const look = { ...me, ...tried };
  const file = el("input", null, { type: "file", accept: "image/jpeg,image/png,image/webp" });
  const stats = ["matches", "wins", "kills"].map(k => { const i = input(k, "number"); i.value = me[k] || 0; return [k, i]; });
  const customMap = Object.fromEntries(shopDocs.map(d => [d.id, { ...d, cssClass: d.id, tier: "Custom" }]));
  const catalogMap = Object.fromEntries(COSMETICS.map(c => [c.id, c]));
  const allEntries = [...Object.entries(BASE_ITEMS), ...Object.entries(customMap), ...Object.entries(catalogMap)];
  const filtered = allEntries.filter(([id, item]) => {
    const tierOk = shopTier === "ALL" || (item.tier || "Starter") === shopTier;
    const qOk = !shopQuery || `${id} ${item.name} ${item.slot}`.toLowerCase().includes(shopQuery.toLowerCase());
    return tierOk && qOk;
  });
  const pageSize = 24;
  const maxPage = Math.max(0, Math.ceil(filtered.length / pageSize) - 1);
  if (shopPage > maxPage) shopPage = 0;
  const pageItems = filtered.slice(shopPage * pageSize, (shopPage + 1) * pageSize);

  const searchBox = input("Search 3,000+ cosmetics (id, name, fx, frame)...");
  searchBox.value = shopQuery;
  searchBox.id = "shop-q";
  searchBox.oninput = () => {
    clearTimeout(shopTimer);
    shopTimer = setTimeout(() => {
      shopQuery = searchBox.value.trim();
      shopPage = 0;
      style();
      $("shop-q")?.focus();
    }, 300);
  };

  const tierBar = add(el("div", null, { className: "row" }),
    ...["ALL", "Starter", "Pro", "Elite", "Mythic", "Custom"].map(t => Object.assign(btn(t, () => { shopTier = t; shopPage = 0; style(); }), { className: shopTier === t ? "on" : "" }))
  );

  const pager = add(el("div", null, { className: "row" }),
    btn("◀ Prev", () => { if (shopPage > 0) { shopPage--; style(); } }),
    el("span", `Page ${shopPage + 1} / ${maxPage + 1} (Total: ${filtered.length})`),
    btn("Next ▶", () => { if (shopPage < maxPage) { shopPage++; style(); } })
  );

  const defaultVouchers = [
    { id: "gp-10", brand: "Google Play", title: "Google Play Redeem Code ₹10", price: 11 },
    { id: "gp-20", brand: "Google Play", title: "Google Play Redeem Code ₹20", price: 22 },
    { id: "gp-50", brand: "Google Play", title: "Google Play Redeem Code ₹50", price: 53 },
    { id: "gp-100", brand: "Google Play", title: "Google Play Redeem Code ₹100", price: 105 }
  ];
  const storeList = voucherPacks.length ? voucherPacks : defaultVouchers;

  const winBal = Number(me.winBalance ?? me.cashBalance ?? 0);
  const depBal = Number(me.depositBalance ?? 0);

  $("style").replaceChildren(
    card(
      el("h3", "🎁 Play Store & Gift Card Redeem Store"),
      el("p", `Winning Balance: ₹${winBal} | Deposit Balance: ₹${depBal} (Deducted from Winning Balance first)`),
      ...storeList.map(v => add(
        el("div", null, { className: "row" }),
        el("span", `🎟️ ${v.title} — ₹${v.price}`),
        btn(`Buy ₹${v.price}`, () => buyVoucherWithWinFirst(v))
      )),
      el("h4", "📦 Your Purchased Redeem Codes (Auto-Reveal)"),
      ...(myVouchers.length ? myVouchers.map(o => add(
        el("div", null, { className: "voucher-box" }),
        el("b", `▶ ${o.brand || "Google Play"} — ${o.title} (₹${o.price})`),
        o.code
          ? add(
              el("div", null, { className: "row" }),
              el("b", `🔑 Code: ${o.code}`, { style: "color:#00e5c0;font-size:1.1rem" }),
              btn("📋 Copy", () => navigator.clipboard.writeText(o.code).then(() => notify("Redeem code copied!", "success")))
            )
          : el("p", "⏳ Pending Admin Code... (Will appear automatically once issued by Admin)", { style: "color:#ffd23f;margin:4px 0 0" })
      )) : [el("p", "No vouchers purchased yet.")])
    ),
    card(
      me.banner && el("img", null, { src: me.banner, alt: "Profile banner", loading: "lazy" }),
      el("h2", me.tag, { className: look.fx || "" }),
      el("div", "🎮", { className: "ring " + (look.frame || "") }),
      el("p", `⭐ ${me.points || 0} points  |  🏆 ₹${winBal} Win  |  💳 ₹${depBal} Deposit  |  👑 ${me.vip || "Free Member"}`)
    ),
    card(el("h3", "Banner & Match Stats"), file, ...stats.map(([k, i]) => add(el("label", k), i)), btn("Save", async () => {
      try {
        const d = Object.fromEntries(stats.map(([k, i]) => [k, Math.max(0, Number(i.value) || 0)]));
        if (file.files[0]) d.banner = await shrink(file.files[0], 600);
        await mine(d);
        notify("Profile stats updated.", "success");
      } catch (e) { fail(e); }
    })),
    card(
      el("h3", "Cosmic Shop (3,050+ Cosmetics)"),
      add(
        el("div", null, { className: "preview" }),
        el("div", me.photo ? "" : "🎮", { className: "ring " + (look.frame || ""), style: me.photo ? `background:url("${me.photo}") center/cover` : "" }),
        el("h2", me.tag, { className: look.fx || "" })
      ),
      searchBox,
      tierBar,
      pager,
      ...pageItems.map(([id, item]) => {
        const own = me.owned?.includes(id);
        const equipCls = item.cssClass || id;
        return add(
          el("div", null, { className: "row" }),
          el("span", `${item.name} [${item.tier || "Starter"}] | ⭐ ${item.price}`),
          btn("Preview", () => { tried[item.slot] = equipCls; style(); }),
          btn(me[item.slot + "Id"] === id ? "✓ Equipped" : own ? "Equip" : "Buy", () => {
            tried = {};
            if (own) return mine({ [item.slot]: equipCls, [item.slot + "Id"]: id });
            if ((me.points || 0) < item.price) return notify("Insufficient points for this cosmetic.", "error");
            mine({ points: F.increment(-item.price), owned: F.arrayUnion(id), last: id });
            logTx("shop_buy", -item.price, 0, item.name);
            notify(`Unlocked ${item.name}!`, "success");
          })
        );
      })
    )
  );
}

document.head.append(el("style", `.mc{cursor:pointer}.mc img,.mc .ph{width:100%}.meta{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
dialog.mod{width:min(94vw,640px);max-height:90vh;padding:16px;border:1px solid #00f0ff88;border-radius:16px;background:#0f0b24;color:#f4f2ff}dialog.mod::backdrop{background:#000c}
.stage{width:100%;aspect-ratio:16/9;object-fit:contain;background:#000;border-radius:10px}.stage.zoom{object-fit:cover;aspect-ratio:4/3}
.thumbs{display:flex;gap:6px;overflow-x:auto}.thumbs img{width:76px;aspect-ratio:16/9;object-fit:cover;border-radius:6px;cursor:pointer;border:2px solid transparent}.thumbs img.on{border-color:#00f0ff}`));

let modSort = "Popular";
const ICONS = { Mods: "🧩", Shaders: "✨", Skins: "🧑", "Texture Packs": "🎨", Clients: "🖥️", Worlds: "🌍" };
const okImg = u => /^data:image\//.test(u || "") || (window.CoreLayer?.isSafeHttpsUrl ? window.CoreLayer.isSafeHttpsUrl(u) : /^https:\/\//.test(u || ""));
const full = p => ({ ...(DEFAULT_MODS.find(m => m.id === p.id) || {}), ...p });
const listOf = v => Array.isArray(v) ? v.filter(Boolean) : [];

function meta(p) {
  return add(
    el("div", null, { className: "meta" }),
    el("span", `${ICONS[p.cat] || "📦"} ${p.cat || "Pack"}`, { className: "tag" }),
    p.ver && el("span", "v" + p.ver, { className: "tag" }),
    el("span", p.compatibility || p.game || "All editions", { className: "tag" })
  );
}
const summary = p => p.desc || [p.subcat || p.subcategory, p.game].filter(Boolean).join(" for ") || "No description yet.";

function rich(text) {
  const box = el("div");
  let list = null;
  for (const line of String(text).split("\n").map(s => s.trim()).filter(Boolean)) {
    if (/^[-•*] /.test(line)) { if (!list) box.append(list = el("ul")); list.append(el("li", line.slice(2))); }
    else { list = null; box.append(el("p", line)); }
  }
  return box;
}

function openMod(p) {
  const d = el("dialog", null, { className: "mod" });
  const shots = [...new Set([...listOf(p.screenshots), p.photo].filter(okImg))];
  let at = 0;
  const stage = shots.length ? el("img", null, { className: "stage", alt: p.name + " screenshot", title: "Tap to zoom" }) : el("div", "🖼️ No screenshots yet", { className: "ph" });
  const thumbs = el("div", null, { className: "thumbs" });
  const show = i => {
    at = (i + shots.length) % shots.length;
    stage.src = shots[at];
    [...thumbs.children].forEach((c, n) => c.classList.toggle("on", n === at));
  };
  if (shots.length) {
    stage.onclick = () => stage.classList.toggle("zoom");
    thumbs.append(...shots.map((src, i) => el("img", null, { src, alt: "Screenshot " + (i + 1), loading: "lazy", onclick: () => show(i) })));
    show(0);
  }
  const features = listOf(p.features);
  d.append(
    btn("✕ Close", () => d.close()),
    el("h2", p.name),
    meta(p),
    el("p", `By ${p.author || p.developer || "Unknown author"}${p.downloads ? " | ⬇️ " + p.downloads + " downloads" : ""}`),
    stage
  );
  if (shots.length > 1) d.append(add(el("div"), btn("‹ Prev", () => show(at - 1)), btn("Next ›", () => show(at + 1))), thumbs);
  add(
    d,
    el("h3", "Description"), rich(summary(p)),
    el("h3", "Key Features"),
    features.length ? add(el("ul"), ...features.map(f => el("li", f))) : el("p", "No feature list provided."),
    p.changelog && el("h3", "Changelog"), p.changelog && rich(p.changelog),
    el("h3", "Installation"),
    rich(p.install || "- Download the file from the official link\n- Check that your game version matches\n- Back up your worlds before installing"),
    link("⬇️ Download", p.url || p.downloadUrl),
    link("🔁 Mirror", p.mirrorUrl),
    (p.url || p.downloadUrl) && btn("🔗 Copy Link", () => navigator.clipboard.writeText(p.url || p.downloadUrl).then(() => notify("Link copied!", "success"), fail))
  );
  d.onclose = () => d.remove();
  document.body.append(d);
  d.showModal();
}

function mods() {
  const packIds = new Set(packs.map(p => p.id));
  const allPacks = [...packs, ...NORMALIZED_DEFAULT_MODS.filter(m => !packIds.has(m.id))].map(full);
  const item = p => {
    const dl = link("⬇️ Download", p.url || p.downloadUrl);
    if (dl) dl.onclick = e => e.stopPropagation();
    const c = card(
      okImg(p.photo) ? el("img", null, { src: p.photo, alt: p.name, loading: "lazy" }) : el("div", ICONS[p.cat] || "📦", { className: "ph" }),
      el("h3", p.name),
      el("p", summary(p)),
      meta(p),
      el("p", `By ${p.author || p.developer || "Unknown"}${p.downloads ? " | ⬇️ " + p.downloads : ""}`),
      dl
    );
    c.classList.add("mc");
    c.tabIndex = 0;
    c.onclick = () => openMod(p);
    c.onkeydown = e => { if (e.key === "Enter" && e.target === c) openMod(p); };
    return c;
  };
  const grid = el("div", null, { className: "grid" });
  const by = {
    Popular: (a, b) => (b.downloads || 0) - (a.downloads || 0) || !!b.featured - !!a.featured,
    Latest: (a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0),
    Name: (a, b) => String(a.name).localeCompare(String(b.name))
  };
  const draw = () => {
    const found = allPacks.filter(p => (modCat === "All" || p.cat === modCat) && `${p.name} ${p.cat} ${p.subcat || ""} ${p.ver} ${p.desc} ${p.author || p.developer || ""}`.toLowerCase().includes(modQ)).sort(by[modSort]);
    grid.replaceChildren(...(found.length ? found.map(item) : [el("p", "Nothing found.")]));
  };
  const q = input("Search mods, shaders, skins, textures, clients, worlds...");
  q.value = modQ;
  q.oninput = () => { modQ = q.value.toLowerCase(); draw(); };
  const sort = add(el("select"), ...Object.keys(by).map(k => el("option", "Sort: " + k, { value: k })));
  sort.value = modSort;
  sort.onchange = () => { modSort = sort.value; draw(); };
  const cats = add(el("div"), ...["All", ...new Set(allPacks.map(p => p.cat).filter(Boolean))].map(c =>
    Object.assign(btn(c, () => { modCat = c; mods(); }), { className: modCat === c ? "on" : "" })));
  draw();
  $("mods").replaceChildren(
    el("h2", "🧩 Mods, Shaders, Skins & Worlds"),
    q, sort, cats, grid,
    el("h2", "👑 VIP Vault"),
    ...(me?.vip ? (vault.length ? vault.map(item) : [card(el("p", "No packs in the VIP Vault yet."))]) : [card(el("p", "🔒 VIP members only."))])
  );
}

function clans() {
  const name = input("Clan name"), tag = input("Clan tag (2-5 characters)");
  const points = g => users.filter(u => u.clan === g.id).reduce((s, u) => s + (u.points || 0), 0);
  $("clans").replaceChildren(
    card(el("h3", "Create New Clan"), name, tag, btn("Create", async () => {
      const id = tag.value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (!me) return notify("Please sign in first.", "error");
      if (id.length < 2 || id.length > 5 || !name.value.trim()) {
        return notify("Enter a clan name and 2-5 character tag.", "error");
      }
      try {
        await F.setDoc(ref("guilds", id), { name: name.value.trim(), owner: user.uid, createdAt: F.serverTimestamp() });
        await mine({ clan: id });
        notify("Clan created and joined!", "success");
      } catch (e) { fail(e); }
    })),
    ...[...guilds].sort((a, b) => points(b) - points(a)).map((g, i) => card(
      el("h3", `#${i + 1} [${g.id}] ${g.name}`),
      el("p", `${users.filter(u => u.clan === g.id).length} members, ⭐ ${points(g)}`),
      me && me.clan !== g.id && btn("Join Clan", () => mine({ clan: g.id }))
    ))
  );
}

function help() {
  if (!me) return $("help").replaceChildren(need());
  const match = input("Match name or ID"), proof = input("Proof link (https://)"), text = input("Describe what happened");
  $("help").replaceChildren(
    card(el("h3", "⚖️ Submit Dispute Ticket"), match, proof, text, btn("Send Ticket", () => {
      if (!match.value.trim() || !text.value.trim()) {
        return notify("Enter the match name and dispute details.", "error");
      }
      const pUrl = proof.value.trim();
      if (pUrl && !window.CoreLayer.isSafeHttpsUrl(pUrl)) {
        return notify("Proof link must start with https://", "error");
      }
      F.addDoc(col("disputes"), {
        uid: user.uid,
        tag: me.tag,
        match: match.value.trim(),
        proof: pUrl,
        text: text.value.trim(),
        status: "open",
        createdAt: F.serverTimestamp()
      }).then(() => {
        match.value = proof.value = text.value = "";
        notify("Dispute ticket submitted.", "success");
      }, fail);
    })),
    ...tickets.map(t => card(el("span", t.status, { className: "tag" }), el("p", `${t.match}: ${t.text}`)))
  );
}

function moneyLedger() {
  if (!$("wallet-ledger")) return;
  if (!me) return $("wallet-ledger").replaceChildren();
  const amt = input("Add Deposit Money (₹)", "number");
  const refCode = input("UPI / UTR Ref ID");
  const winBal = Number(me.winBalance ?? me.cashBalance ?? 0);
  const depBal = Number(me.depositBalance ?? 0);
  $("wallet-ledger").replaceChildren(card(
    el("h3", `💳 Add Deposit Balance (Current Deposit: ₹${depBal})`),
    amt,
    refCode,
    btn("Add Deposit Money", () => {
      const cash = Math.round(Number(amt.value) * 100) / 100;
      if (!cash || cash < 1 || cash > 50000) return notify("Enter a valid deposit amount (₹1 – ₹50,000).", "error");
      const newDep = Math.round((depBal + cash) * 100) / 100;
      mine({ depositBalance: newDep, cashBalance: Math.round((winBal + newDep) * 100) / 100 });
      logTx("deposit", 0, cash, refCode.value.trim() || "Manual Deposit");
      amt.value = refCode.value = "";
      notify(`₹${cash} added to Deposit Balance!`, "success");
    }),
    el("h4", "📜 Wallet Transaction History"),
    ...(txList.length ? txList.map(t => add(
      el("div", null, { className: "row" }),
      el("span", `${t.type} — ${t.note || ""}`),
      el("b", `⭐ ${t.points || 0} | ₹ ${t.cash || 0}`)
    )) : [el("p", "No wallet transactions recorded yet.")])
  ));
}

const all = () => { style(); mods(); clans(); help(); moneyLedger(); };
const list = (q, set, onErr = () => {}) => F.onSnapshot(q, s => { set(s.docs.map(d => ({ id: d.id, ...d.data() }))); all(); }, onErr);

list(F.query(col("users"), F.limit(100)), v => users = v);
list(F.query(col("guilds"), F.limit(50)), v => guilds = v);
list(F.query(col("packs"), F.limit(120)), v => packs = v);
list(F.query(col("shopItems"), F.limit(100)), v => shopDocs = v);
list(F.query(col("voucherPacks"), F.limit(50)), v => voucherPacks = v);
F.onSnapshot(F.query(col("notices"), F.limit(10)), s => $("notices").replaceChildren(...s.docs.map(d => card(el("b", "📢 " + d.data().text)))), () => {});

let unsubVault = null;
A.onAuthStateChanged(auth, u => {
  offs.forEach(x => x());
  offs = [];
  unsubVault?.();
  unsubVault = null;
  me = null; vault = []; tickets = []; myVouchers = []; txList = [];
  user = u && !u.isAnonymous ? u : null;
  all();
  if (!user) return;

  offs.push(F.onSnapshot(ref("users", user.uid), d => {
    me = d.data() || null;
    if (me?.vip) {
      if (!unsubVault) {
        unsubVault = list(F.query(col("vault"), F.limit(50)), v => vault = v, () => { vault = []; all(); });
      }
    } else if (unsubVault) {
      unsubVault();
      unsubVault = null;
      vault = [];
    }
    all();
  }, fail));

  offs.push(list(F.query(col("disputes"), F.where("uid", "==", user.uid), F.limit(30)), v => tickets = v));
  offs.push(list(F.query(col("voucherOrders"), F.where("uid", "==", user.uid), F.limit(30)), v => myVouchers = v));
  offs.push(list(F.query(col("walletTx"), F.where("uid", "==", user.uid), F.limit(40)), v => txList = v));
});
