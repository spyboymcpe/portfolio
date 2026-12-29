import { auth, db, F, A, $, el, add, btn, input, fail, link, shrink, buildCosmeticsCatalog, DEFAULT_MODS } from "./app.js?v=11";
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
const BASE_ITEMS = {
  gold: { name: "Gold name", price: 50, slot: "fx", cssClass: "gold", tier: "Starter" },
  rainbow: { name: "Rainbow name", price: 100, slot: "fx", cssClass: "rainbow", tier: "Pro" },
  neon: { name: "Neon frame", price: 30, slot: "frame", cssClass: "neon", tier: "Starter" },
  fire: { name: "Fire frame", price: 60, slot: "frame", cssClass: "fire", tier: "Pro" }
};
const COSMETICS = buildCosmeticsCatalog(3050);
let user = null, me = null, users = [], guilds = [], packs = [], vault = [], tickets = [], shopDocs = [], voucherPacks = [], myVouchers = [], txList = [], offs = [], tried = {}, shopPage = 0, shopQuery = "", shopTier = "ALL", shopTimer, modQ = "", modCat = "All";
const mine = data => F.updateDoc(ref("users", user.uid), data).catch(fail);
const need = () => card(el("p", "আগে Arena পেজে login করে profile বানান।"));

function logTx(type, points, cash, note) {
  if (!user) return;
  F.addDoc(col("walletTx"), { uid: user.uid, type, points, cash, note, status: "completed", createdAt: F.serverTimestamp() }).catch(() => {});
}

async function buyVoucherWithWinFirst(pack) {
  const price = Number(pack.price) || 0;
  if (!user || !me) return alert("আগে login করুন");
  try {
    await F.runTransaction(db, async tx => {
      const uRef = ref("users", user.uid);
      const snap = await tx.get(uRef);
      const d = snap.data() || {};
      let win = Number(d.winBalance ?? d.cashBalance ?? 0);
      let dep = Number(d.depositBalance ?? 0);
      if (win + dep < price) throw new Error("পর্যাপ্ত ব্যালেন্স (Win + Deposit) নেই!");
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
    alert("ভাউচার অর্ডার সফল হয়েছে! নিচে 'আপনার কেনা রিডিম কোড' সেকশনে অ্যাডমিন কোড দেওয়ার সাথে সাথে স্বয়ংক্রিয়ভাবে ভেসে উঠবে।");
  } catch (e) { fail(e); }
}

function style() {
  if (!me) return $("style").replaceChildren(need());
  const look = { ...me, ...tried };
  const file = el("input", null, { type: "file", accept: "image/*" });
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

  const searchBox = input("Search 3000+ cosmetics (id, name, fx, frame)...");
  searchBox.value = shopQuery;
  searchBox.id = "shop-q";
  searchBox.oninput = () => { clearTimeout(shopTimer); shopTimer = setTimeout(() => { shopQuery = searchBox.value.trim(); shopPage = 0; style(); $("shop-q")?.focus(); }, 350); };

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
      el("p", `উইন ব্যালেন্স: ₹${winBal} | ডিপোজিট ব্যালেন্স: ₹${depBal} (প্রথমে Win Balance থেকে কাটবে)`),
      ...storeList.map(v => add(el("div", null, { className: "row" }),
        el("span", `🎟️ ${v.title} — ₹${v.price}`),
        btn(`কিনুন ₹${v.price}`, () => buyVoucherWithWinFirst(v))
      )),
      el("h4", "📦 আপনার কেনা রিডিম কোড (Auto-Reveal)"),
      ...(myVouchers.length ? myVouchers.map(o => add(el("div", null, { className: "voucher-box" }),
        el("b", `▶ ${o.brand || "Google Play"} — ${o.title} (₹${o.price})`),
        o.code
          ? add(el("div", null, { className: "row" }),
              el("b", `🔑 কোড: ${o.code}`, { style: "color:#00e5c0;font-size:1.1rem" }),
              btn("📋 Copy", () => navigator.clipboard.writeText(o.code).then(() => alert("রিডিম কোড কপি হয়েছে!"))))
          : el("p", "⏳ Pending Admin Code... (অ্যাডমিন কোড বসালেই এখানে স্বয়ংক্রিয়ভাবে দেখাবে)", { style: "color:#ffd23f;margin:4px 0 0" })
      )) : [el("p", "এখনো কোনো ভাউচার কেনা হয়নি।")])
    ),
    card(
      me.banner && el("img", null, { src: me.banner, alt: "" }),
      el("h2", me.tag, { className: look.fx || "" }),
      el("div", "🎮", { className: "ring " + (look.frame || "") }),
      el("p", `⭐ ${me.points || 0} points  |  🏆 ₹${winBal} Win  |  💳 ₹${depBal} Deposit  |  👑 ${me.vip || "Free Member"}`)
    ),
    card(el("h3", "Banner ও match stats"), file, ...stats.map(([k, i]) => add(el("label", k), i)), btn("Save", async () => {
      const d = Object.fromEntries(stats.map(([k, i]) => [k, Number(i.value) || 0]));
      if (file.files[0]) d.banner = await shrink(file.files[0], 600);
      mine(d);
    })),
    card(
      el("h3", "Cosmic Shop (3050+ Cosmetics)"),
      add(el("div", null, { className: "preview" }), el("div", me.photo ? "" : "🎮", { className: "ring " + (look.frame || ""), style: me.photo ? `background:url("${me.photo}") center/cover` : "" }), el("h2", me.tag, { className: look.fx || "" })),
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
            if ((me.points || 0) < item.price) return alert("Points কম আছে");
            mine({ points: (me.points || 0) - item.price, owned: [...(me.owned || []), id], last: id });
            logTx("shop_buy", -item.price, 0, item.name);
          })
        );
      })
    )
  );
}

function mods() {
  const packIds = new Set(packs.map(p => p.id));
  const allPacks = [...packs, ...NORMALIZED_DEFAULT_MODS.filter(m => !packIds.has(m.id))];
  const item = p => card(
    p.photo ? el("img", null, { src: p.photo, alt: p.name }) : el("div", "🧩", { className: "ph" }),
    el("span", p.cat || "Mod / Pack", { className: "tag" }), p.ver && el("span", " v" + p.ver),
    el("h3", p.name), p.desc && el("p", p.desc), link("⬇️ Direct Download", p.url));
  const grid = el("div", null, { className: "grid" });
  const draw = () => {
    const found = allPacks.filter(p => (modCat === "All" || p.cat === modCat) && `${p.name} ${p.cat} ${p.subcat || ""} ${p.ver} ${p.desc}`.toLowerCase().includes(modQ));
    grid.replaceChildren(...(found.length ? found.map(item) : [el("p", "Nothing found.")]));
  };
  const q = input("Search mods, shaders, skins, textures, clients, worlds...");
  q.value = modQ; q.oninput = () => { modQ = q.value.toLowerCase(); draw(); };
  const cats = add(el("div"), ...["All", ...new Set(allPacks.map(p => p.cat).filter(Boolean))].map(c =>
    Object.assign(btn(c, () => { modCat = c; mods(); }), { className: modCat === c ? "on" : "" })));
  draw();
  $("mods").replaceChildren(el("h2", "🧩 Mods, Shaders, Skins & Worlds"), q, cats, grid, el("h2", "👑 VIP Vault"),
    ...(me?.vip ? (vault.length ? vault.map(item) : [card(el("p", "VIP Vault-এ এখনো কোনো প্যাক নেই।"))]) : [card(el("p", "🔒 শুধু VIP member-দের জন্য।"))]));
}

function clans() {
  const name = input("Clan-এর নাম"), tag = input("Clan tag (2-5 অক্ষর)");
  const points = g => users.filter(u => u.clan === g.id).reduce((s, u) => s + (u.points || 0), 0);
  $("clans").replaceChildren(card(el("h3", "নতুন clan"), name, tag, btn("Create", async () => {
    const id = tag.value.trim().toUpperCase();
    if (!me) return alert("আগে login করুন");
    try { await F.setDoc(ref("guilds", id), { name: name.value.trim(), owner: user.uid }); await mine({ clan: id }); } catch (e) { fail(e); }
  })), ...[...guilds].sort((a, b) => points(b) - points(a)).map((g, i) => card(el("h3", `#${i + 1} [${g.id}] ${g.name}`),
    el("p", `${users.filter(u => u.clan === g.id).length} members, ⭐ ${points(g)}`), me && me.clan !== g.id && btn("Join", () => mine({ clan: g.id })))));
}

function help() {
  if (!me) return $("help").replaceChildren(need());
  const match = input("Match-এর নাম বা ID"), proof = input("প্রমাণের link (https://)"), text = input("কী হয়েছে লিখুন");
  $("help").replaceChildren(card(el("h3", "⚖️ Dispute ticket"), match, proof, text, btn("পাঠান", () => {
    if (!match.value || !text.value) return alert("Match আর বিবরণ দিন");
    F.addDoc(col("disputes"), { uid: user.uid, tag: me.tag, match: match.value, proof: proof.value, text: text.value, status: "open" }).then(() => alert("পাঠানো হয়েছে"), fail);
  })), ...tickets.map(t => card(el("span", t.status, { className: "tag" }), el("p", `${t.match}: ${t.text}`))));
}

function moneyLedger() {
  if (!$("wallet-ledger")) return;
  if (!me) return $("wallet-ledger").replaceChildren();
  const amt = input("Add Deposit Money (₹)", "number");
  const refCode = input("UPI / UTR Ref ID");
  const winBal = Number(me.winBalance ?? me.cashBalance ?? 0);
  const depBal = Number(me.depositBalance ?? 0);
  $("wallet-ledger").replaceChildren(card(
    el("h3", `💳 Deposit Balance যোগ করুন (বর্তমান Deposit: ₹${depBal})`),
    amt,
    refCode,
    btn("Add Deposit Money", () => {
      const cash = Number(amt.value);
      if (!cash || cash < 1) return alert("সঠিক টাকা লিখুন");
      const newDep = Math.round((depBal + cash) * 100) / 100;
      mine({ depositBalance: newDep, cashBalance: Math.round((winBal + newDep) * 100) / 100 });
      logTx("deposit", 0, cash, refCode.value.trim() || "Manual Deposit");
      amt.value = refCode.value = "";
    }),
    el("h4", "📜 Wallet Transaction History"),
    ...txList.map(t => add(el("div", null, { className: "row" }), el("span", `${t.type} — ${t.note || ""}`), el("b", `⭐ ${t.points || 0} | ₹ ${t.cash || 0}`)))
  ));
}

const all = () => { style(); mods(); clans(); help(); moneyLedger(); };
const list = (q, set, onErr = () => {}) => F.onSnapshot(q, s => { set(s.docs.map(d => ({ id: d.id, ...d.data() }))); all(); }, onErr);

list(col("users"), v => users = v);
list(col("guilds"), v => guilds = v);
list(col("packs"), v => packs = v);
list(col("shopItems"), v => shopDocs = v);
list(col("voucherPacks"), v => voucherPacks = v);
F.onSnapshot(col("notices"), s => $("notices").replaceChildren(...s.docs.map(d => card(el("b", "📢 " + d.data().text)))), () => {});

let unsubVault = null;
A.onAuthStateChanged(auth, u => {
  offs.forEach(x => x()); offs = [];
  unsubVault?.(); unsubVault = null;
  me = null; vault = []; tickets = []; myVouchers = []; txList = [];
  user = u && !u.isAnonymous ? u : null;
  all();
  if (!user) return;

  offs.push(F.onSnapshot(ref("users", user.uid), d => {
    me = d.data() || null;
    if (me?.vip) {
      if (!unsubVault) {
        unsubVault = list(col("vault"), v => vault = v, () => { vault = []; all(); });
      }
    } else if (unsubVault) {
      unsubVault();
      unsubVault = null;
      vault = [];
    }
    all();
  }, fail));

  offs.push(list(F.query(col("disputes"), F.where("uid", "==", user.uid)), v => tickets = v));
  offs.push(list(F.query(col("voucherOrders"), F.where("uid", "==", user.uid)), v => myVouchers = v));
  offs.push(list(F.query(col("walletTx"), F.where("uid", "==", user.uid)), v => txList = v));
});
