import { auth, db, F, A, $, el, add, btn, input, fail, link, shrink, buildCosmeticsCatalog } from "./app.js?v=20";

const col = (...p) => F.collection(db, ...p), ref = (...p) => F.doc(db, ...p);
const card = (...k) => add(el("div", null, { className: "card" }), ...k);

const BASE_ITEMS = {
  gold: { name: "Gold Nameplate", price: 50, slot: "fx", cssClass: "gold", tier: "Starter" },
  rainbow: { name: "Rainbow Nameplate", price: 100, slot: "fx", cssClass: "rainbow", tier: "Pro" },
  neon: { name: "Neon Avatar Frame", price: 30, slot: "frame", cssClass: "neon", tier: "Starter" },
  fire: { name: "Inferno Avatar Frame", price: 60, slot: "frame", cssClass: "fire", tier: "Pro" }
};

const DEFAULT_MODS = [
  { id: "def-1", name: "Sodium (FPS Booster)", cat: "Mod", ver: "0.5.8", desc: "Massive FPS optimization and rendering engine overhaul for Minecraft.", url: "https://modrinth.com/mod/sodium", photo: "" },
  { id: "def-2", name: "Create Mod", cat: "Mod", ver: "0.5.1", desc: "Aesthetic engineering, kinetic machinery, and automated factories.", url: "https://www.curseforge.com/minecraft/mc-mods/create", photo: "" },
  { id: "def-3", name: "Just Enough Items (JEI)", cat: "Mod", ver: "15.3.0", desc: "View all crafting recipes, smelting items, and mod usages instantly.", url: "https://www.curseforge.com/minecraft/mc-mods/jei", photo: "" },
  { id: "def-4", name: "BSL Shaders Ultra", cat: "Shader", ver: "8.2.09", desc: "Real-time shadows, volumetric lighting, and crystal-clear water reflections.", url: "https://www.curseforge.com/minecraft/shaders/bsl-shaders", photo: "" },
  { id: "def-5", name: "Bare Bones Texture Pack", cat: "Skin", ver: "1.20", desc: "Clean, vibrant trailer-style plastic textures for smooth PvP & SMP.", url: "https://www.curseforge.com/minecraft/texture-packs/bare-bones-texture-pack", photo: "" },
  { id: "def-6", name: "Lifesteal SMP Core Pack", cat: "Mod", ver: "2.4", desc: "Steal hearts on player kills and craft custom Heart Beacons.", url: "https://modrinth.com/plugins", photo: "" }
];

const COSMETICS = buildCosmeticsCatalog(3050);
let user = null, me = null, users = [], guilds = [], packs = [], vault = [], tickets = [], shopDocs = [], voucherPacks = [], myVouchers = [], txList = [], offs = [], tried = {}, shopPage = 0, shopQuery = "", shopTier = "ALL", shopTimer, modQ = "", modCat = "All";

const mine = data => F.updateDoc(ref("users", user.uid), data).catch(fail);
const need = () => card(el("p", "Please sign in on the Arena tab to access this feature."));

function logTx(type, points, cash, note) {
  if (!user) return;
  F.addDoc(col("walletTx"), {
    uid: user.uid,
    type,
    points,
    cash,
    note,
    status: "completed",
    createdAt: F.serverTimestamp()
  }).catch(() => {});
}

async function buyVoucherWithWinFirst(pack) {
  const price = Number(pack.price) || 0;
  if (!user || !me) return alert("Please sign in first.");
  try {
    await F.runTransaction(db, async tx => {
      const uRef = ref("users", user.uid);
      const snap = await tx.get(uRef);
      const d = snap.data() || {};
      let win = Number(d.winBalance ?? d.cashBalance ?? 0);
      let dep = Number(d.depositBalance ?? 0);
      if (win + dep < price) throw new Error("Insufficient Balance (Win + Deposit). Please add cash in Wallet.");
      if (win >= price) {
        win -= price;
      } else {
        const rem = price - win;
        win = 0;
        dep -= rem;
      }
      tx.update(uRef, { winBalance: win, depositBalance: dep, cashBalance: win + dep });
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
    alert("Voucher ordered! Your redeem code will auto-reveal in 'Your Purchased Redeem Codes' as soon as Admin approves it.");
  } catch (e) { fail(e); }
}

function style() {
  if (!me) return $("style").replaceChildren(need());
  const look = { ...me, ...tried };
  const file = el("input", null, { type: "file", accept: "image/*" });
  const stats = ["matches", "wins", "kills"].map(k => {
    const i = input(k.toUpperCase(), "number");
    i.value = me[k] || 0;
    return [k, i];
  });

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

  const searchBox = input("Search 3050+ cosmetics (name, id, fx, frame)...");
  searchBox.value = shopQuery;
  searchBox.id = "shop-q";
  searchBox.oninput = () => {
    clearTimeout(shopTimer);
    shopTimer = setTimeout(() => {
      shopQuery = searchBox.value.trim();
      shopPage = 0;
      style();
      $("shop-q")?.focus();
    }, 350);
  };

  const tierBar = add(el("div", null, { className: "row" }),
    ...["ALL", "Starter", "Pro", "Elite", "Mythic", "Custom"].map(t =>
      Object.assign(btn(t, () => { shopTier = t; shopPage = 0; style(); }), { className: shopTier === t ? "on" : "" })
    )
  );

  const pager = add(el("div", null, { className: "row" }),
    btn("◀ Prev", () => { if (shopPage > 0) { shopPage--; style(); } }),
    el("span", `Page ${shopPage + 1} / ${maxPage + 1} (${filtered.length} items)`),
    btn("Next ▶", () => { if (shopPage < maxPage) { shopPage++; style(); } })
  );

  const defaultVouchers = [
    { id: "gp-10", brand: "Google Play", title: "Google Play Redeem Code ₹10", price: 10 },
    { id: "gp-30", brand: "Google Play", title: "Google Play Redeem Code ₹30", price: 30 },
    { id: "gp-50", brand: "Google Play", title: "Google Play Redeem Code ₹50", price: 50 },
    { id: "gp-100", brand: "Google Play", title: "Google Play Redeem Code ₹100", price: 100 }
  ];
  const storeList = voucherPacks.length ? voucherPacks : defaultVouchers;

  const winBal = Number(me.winBalance ?? me.cashBalance ?? 0);
  const depBal = Number(me.depositBalance ?? 0);

  $("style").replaceChildren(
    card(
      el("h3", "🎁 Play Store & Gift Card Redeem Store"),
      el("p", `Win Balance: ₹${winBal} | Deposit Balance: ₹${depBal} (Deducts from Win Balance first)`),
      ...storeList.map(v => add(el("div", null, { className: "row" }),
        el("span", `🎟️ ${v.title} — ₹${v.price}`),
        btn(`Buy ₹${v.price}`, () => buyVoucherWithWinFirst(v))
      )),
      el("h4", "📦 Your Purchased Redeem Codes (Auto-Reveal)"),
      ...(myVouchers.length ? myVouchers.map(o => add(el("div", null, { className: "voucher-box" }),
        el("b", `▶ ${o.brand || "Google Play"} — ${o.title} (₹${o.price})`),
        o.code
          ? add(el("div", null, { className: "row" }),
              el("b", `🔑 Code: ${o.code}`, { style: "color:#00e5c0;font-size:1.1rem" }),
              btn("📋 Copy", () => navigator.clipboard.writeText(o.code).then(() => alert("Redeem code copied!"))))
          : el("p", "⏳ Pending Admin Code... (Will reveal automatically once issued)", { style: "color:#ffd23f;margin:4px 0 0" })
      )) : [el("p", "No vouchers purchased yet.")])
    ),
    card(
      me.banner && el("img", null, { src: me.banner, alt: "" }),
      el("h2", me.tag, { className: look.fx || "" }),
      el("div", "🎮", { className: "ring " + (look.frame || "") }),
      el("p", `⭐ ${me.points || 0} Points  |  🏆 ₹${winBal} Win  |  💳 ₹${depBal} Deposit  |  👑 ${me.vip || "Standard Member"}`)
    ),
    card(
      el("h3", "🖼️ Profile Banner & Career Stats"),
      file,
      ...stats.map(([k, i]) => add(el("label", k.toUpperCase()), i)),
      btn("Save Stats & Banner", async () => {
        const d = Object.fromEntries(stats.map(([k, i]) => [k, Number(i.value) || 0]));
        if (file.files[0]) d.banner = await shrink(file.files[0], 600);
        mine(d);
        alert("Profile stats updated!");
      })
    ),
    card(
      el("h3", "✨ Cosmic Shop (3,050+ Cosmetics)"),
      add(el("div", null, { className: "preview" }),
        el("div", me.photo ? "" : "🎮", {
          className: "ring " + (look.frame || ""),
          style: me.photo ? `background:url("${me.photo}") center/cover` : ""
        }),
        el("h2", me.tag, { className: look.fx || "" })
      ),
      searchBox,
      tierBar,
      pager,
      ...pageItems.map(([id, item]) => {
        const own = me.owned?.includes(id);
        const equipCls = item.cssClass || id;
        return add(el("div", null, { className: "row" }),
          el("span", `${item.name} [${item.tier || "Starter"}] | ⭐ ${item.price}`),
          btn("Preview", () => { tried[item.slot] = equipCls; style(); }),
          btn(me[item.slot + "Id"] === id ? "✓ Equipped" : own ? "Equip" : "Buy", () => {
            tried = {};
            if (own) return mine({ [item.slot]: equipCls, [item.slot + "Id"]: id });
            if ((me.points || 0) < item.price) return alert("Not enough Tournament Points!");
            mine({ points: (me.points || 0) - item.price, owned: [...(me.owned || []), id], last: id });
            logTx("shop_buy", -item.price, 0, item.name);
          })
        );
      })
    )
  );
}

function mods() {
  const allPacks = [...packs, ...DEFAULT_MODS];
  const item = p => card(
    p.photo ? el("img", null, { src: p.photo, alt: p.name }) : el("div", "🧩", { className: "ph" }),
    el("span", p.cat || "Mod", { className: "tag" }),
    p.ver && el("span", " v" + p.ver),
    el("h3", p.name),
    p.desc && el("p", p.desc),
    link("⬇️ Direct Download", p.url)
  );
  const grid = el("div", null, { className: "grid" });
  const draw = () => {
    const found = allPacks.filter(p =>
      (modCat === "All" || (p.cat || "").toLowerCase() === modCat.toLowerCase()) &&
      `${p.name} ${p.cat} ${p.ver} ${p.desc}`.toLowerCase().includes(modQ)
    );
    grid.replaceChildren(...(found.length ? found.map(item) : [el("p", "No mods found matching your search.")]));
  };
  const q = input("Search mods, shaders, texture packs...");
  q.value = modQ;
  q.oninput = () => { modQ = q.value.toLowerCase(); draw(); };
  const cats = add(el("div", null, { className: "pill-row" }),
    ...["All", "Mod", "Shader", "Skin"].map(c =>
      Object.assign(btn(c, () => { modCat = c; mods(); }), { className: modCat === c ? "on" : "" })
    )
  );
  draw();
  $("mods").replaceChildren(
    el("h2", "🧩 Mods, Shaders & Texture Packs"),
    q,
    cats,
    grid,
    el("h2", "👑 VIP Vault"),
    ...(me?.vip ? (vault.length ? vault.map(item) : [card(el("p", "Exclusive VIP packs coming soon!"))]) : [card(el("p", "🔒 Exclusive to Bronze, Silver & Gold VIP members."))])
  );
}

function clans() {
  const name = input("Clan / Guild Name");
  const tag = input("Clan Tag (2-5 characters)");
  const points = g => users.filter(u => u.clan === g.id).reduce((s, u) => s + (u.points || 0), 0);

  $("clans").replaceChildren(
    card(
      el("h3", "🛡️ Create a New Clan"),
      name,
      tag,
      btn("Create Clan", async () => {
        const id = tag.value.trim().toUpperCase();
        if (!me) return alert("Please sign in first.");
        if (id.length < 2 || !name.value.trim()) return alert("Enter a valid Clan Name and 2-5 letter Tag.");
        try {
          await F.setDoc(ref("guilds", id), { name: name.value.trim(), owner: user.uid });
          await mine({ clan: id });
          name.value = tag.value = "";
          alert("Clan created!");
        } catch (e) { fail(e); }
      })
    ),
    ...[...guilds].sort((a, b) => points(b) - points(a)).map((g, i) => card(
      el("h3", `#${i + 1} [${g.id}] ${g.name}`),
      el("p", `${users.filter(u => u.clan === g.id).length} Members  |  ⭐ ${points(g)} Total Points`),
      me && me.clan !== g.id && btn("Join Clan", () => mine({ clan: g.id }))
    ))
  );
}

function help() {
  if (!me) return $("help").replaceChildren(need());
  const match = input("Match Name or ID");
  const proof = input("Screenshot / Video Proof Link (https://)");
  const text = input("Describe the issue in detail");

  $("help").replaceChildren(
    card(
      el("h3", "⚖️ Submit Match Dispute / Support Ticket"),
      match,
      proof,
      text,
      btn("Submit Ticket", () => {
        if (!match.value.trim() || !text.value.trim()) return alert("Please provide the Match Name and issue details.");
        F.addDoc(col("disputes"), {
          uid: user.uid,
          tag: me.tag,
          match: match.value.trim(),
          proof: proof.value.trim(),
          text: text.value.trim(),
          status: "open"
        }).then(() => {
          match.value = proof.value = text.value = "";
          alert("Dispute ticket submitted!");
        }, fail);
      })
    ),
    ...tickets.map(t => card(
      el("span", t.status.toUpperCase(), { className: "tag" }),
      el("p", `${t.match}: ${t.text}`)
    ))
  );
}

function moneyLedger() {
  if (!$("wallet-ledger")) return;
  if (!me) return $("wallet-ledger").replaceChildren();

  $("wallet-ledger").replaceChildren(card(
    el("h3", "📜 Wallet Transaction History"),
    ...(txList.length
      ? txList.map(t => add(el("div", null, { className: "row" }),
          el("span", `${t.type.toUpperCase()} — ${t.note || ""}`),
          el("b", `${t.points ? "⭐ " + t.points + " | " : ""}₹ ${t.cash || 0}`)
        ))
      : [el("p", "No transactions recorded yet.")])
  ));
}

const all = () => { style(); mods(); clans(); help(); moneyLedger(); };
const list = (q, set) => F.onSnapshot(q, s => { set(s.docs.map(d => ({ id: d.id, ...d.data() }))); all(); }, () => {});

list(col("users"), v => users = v);
list(col("guilds"), v => guilds = v);
list(col("packs"), v => packs = v);
list(col("shopItems"), v => shopDocs = v);
list(col("voucherPacks"), v => voucherPacks = v);

F.onSnapshot(col("notices"), s => $("notices").replaceChildren(...s.docs.map(d => card(el("b", "📢 " + d.data().text)))));

A.onAuthStateChanged(auth, u => {
  offs.forEach(x => x());
  offs = [];
  me = null;
  vault = [];
  tickets = [];
  myVouchers = [];
  txList = [];
  user = u && !u.isAnonymous ? u : null;
  all();
  if (!user) return;
  let vip;
  offs.push(F.onSnapshot(ref("users", user.uid), d => {
    me = d.data() || null;
    if (me?.vip && !vip) offs.push(vip = list(col("vault"), v => vault = v));
    all();
  }, fail));
  offs.push(list(F.query(col("disputes"), F.where("uid", "==", user.uid)), v => tickets = v));
  offs.push(list(F.query(col("voucherOrders"), F.where("uid", "==", user.uid)), v => myVouchers = v));
  offs.push(list(F.query(col("walletTx"), F.where("uid", "==", user.uid)), v => txList = v));
});
