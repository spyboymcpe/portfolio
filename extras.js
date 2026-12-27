import { auth, db, F, A, $, el, add, btn, input, fail, link, shrink, buildCosmeticsCatalog } from "./app.js?v=9";
const col = (...p) => F.collection(db, ...p), ref = (...p) => F.doc(db, ...p);
const card = (...k) => add(el("div", null, { className: "card" }), ...k);
const BASE_ITEMS = {
  gold: { name: "Gold name", price: 50, slot: "fx", cssClass: "gold", tier: "Starter" },
  rainbow: { name: "Rainbow name", price: 100, slot: "fx", cssClass: "rainbow", tier: "Pro" },
  neon: { name: "Neon frame", price: 30, slot: "frame", cssClass: "neon", tier: "Starter" },
  fire: { name: "Fire frame", price: 60, slot: "frame", cssClass: "fire", tier: "Pro" }
};
const COSMETICS = buildCosmeticsCatalog(3050);
let user = null, me = null, users = [], guilds = [], packs = [], vault = [], tickets = [], shopDocs = [], txList = [], offs = [], tried = {}, shopPage = 0, shopQuery = "", shopTier = "ALL";
const mine = data => F.updateDoc(ref("users", user.uid), data).catch(fail);
const need = () => card(el("p", "আগে Matches পেজে login করে profile বানান।"));

function logTx(type, points, cash, note) {
  if (!user) return;
  F.addDoc(col("walletTx"), { uid: user.uid, type, points, cash, note, status: "completed", createdAt: F.serverTimestamp() }).catch(() => {});
}

function style() {
  if (!me) return $("style").replaceChildren(need());
  const look = { ...me, ...tried };
  const file = el("input", null, { type: "file", accept: "image/*" });
  const stats = ["matches", "wins", "kills"].map(k => { const i = input(k, "number"); i.value = me[k] || 0; return [k, i]; });
  const customMap = Object.fromEntries(shopDocs.map(d => [d.id, { ...d.data(), cssClass: d.data().id, tier: "Custom" }]));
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
  searchBox.onchange = () => { shopQuery = searchBox.value.trim(); shopPage = 0; style(); };

  const tierBar = add(el("div", null, { className: "row" }),
    ...["ALL", "Starter", "Pro", "Elite", "Mythic", "Custom"].map(t => btn(t, () => { shopTier = t; shopPage = 0; style(); }))
  );

  const pager = add(el("div", null, { className: "row" }),
    btn("◀ Prev", () => { if (shopPage > 0) { shopPage--; style(); } }),
    el("span", `Page ${shopPage + 1} / ${maxPage + 1} (Total: ${filtered.length})`),
    btn("Next ▶", () => { if (shopPage < maxPage) { shopPage++; style(); } })
  );

  $("style").replaceChildren(
    card(
      me.banner && el("img", null, { src: me.banner, alt: "" }),
      el("h2", me.tag, { className: look.fx || "" }),
      el("div", "🎮", { className: "ring " + (look.frame || "") }),
      el("p", `⭐ ${me.points || 0} points  |  ₹ ${me.cashBalance || 0} wallet  |  👑 ${me.vip || "Free Member"}`)
    ),
    card(el("h3", "Banner ও match stats"), file, ...stats.map(([k, i]) => add(el("label", k), i)), btn("Save", async () => {
      const d = Object.fromEntries(stats.map(([k, i]) => [k, Number(i.value) || 0]));
      if (file.files[0]) d.banner = await shrink(file.files[0], 600);
      mine(d);
    })),
    card(
      el("h3", "Cosmic Shop (3050+ Cosmetics)"),
      searchBox,
      tierBar,
      pager,
      ...pageItems.map(([id, item]) => {
        const own = me.owned?.includes(id);
        const equipCls = item.cssClass || id;
        return add(el("div", null, { className: "row" }),
          el("span", `${item.name} [${item.tier || "Starter"}] | ⭐ ${item.price}`),
          btn("Preview", () => { tried[item.slot] = equipCls; style(); }),
          btn(own ? "Equip" : "Buy", () => {
            tried = {};
            if (own) return mine({ [item.slot]: equipCls });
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
  const item = p => card(el("span", p.cat, { className: "tag" }), el("h3", `${p.name} v${p.ver}`), link("⬇ Download", p.url));
  $("mods").replaceChildren(el("h2", "🧩 Mods ও Shaders"), ...packs.map(item), el("h2", "👑 VIP Vault"),
    ...(me?.vip ? vault.map(item) : [card(el("p", "🔒 শুধু VIP member-দের জন্য।"))]));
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
  const amt = input("Add money (₹)", "number");
  const refCode = input("UPI / Ref ID");
  $("wallet-ledger").replaceChildren(card(
    el("h3", `💵 Cash Balance: ₹ ${me.cashBalance || 0}`),
    amt,
    refCode,
    btn("Add Money (Ledger)", () => {
      const cash = Number(amt.value);
      if (!cash || cash < 1) return alert("সঠিক টাকা লিখুন");
      mine({ cashBalance: (me.cashBalance || 0) + cash });
      logTx("deposit", 0, cash, refCode.value.trim() || "Manual Deposit");
      amt.value = refCode.value = "";
    }),
    ...txList.map(t => add(el("div", null, { className: "row" }), el("span", `${t.type} — ${t.note || ""}`), el("b", `⭐ ${t.points || 0} | ₹ ${t.cash || 0}`)))
  ));
}
const all = () => { style(); mods(); clans(); help(); moneyLedger(); };
const list = (q, set) => F.onSnapshot(q, s => { set(s.docs.map(d => ({ id: d.id, ...d.data() }))); all(); }, () => {});
list(col("users"), v => users = v);
list(col("guilds"), v => guilds = v);
list(col("packs"), v => packs = v);
list(col("shopItems"), v => shopDocs = v);
F.onSnapshot(col("notices"), s => $("notices").replaceChildren(...s.docs.map(d => card(el("b", "📢 " + d.data().text)))));
A.onAuthStateChanged(auth, u => {
  offs.forEach(x => x()); offs = []; me = null; vault = []; tickets = []; txList = []; user = u && !u.isAnonymous ? u : null;
  all();
  if (!user) return;
  let vip;
  offs.push(F.onSnapshot(ref("users", user.uid), d => {
    me = d.data() || null;
    if (me?.vip && !vip) offs.push(vip = list(col("vault"), v => vault = v));
    all();
  }, fail));
  offs.push(list(F.query(col("disputes"), F.where("uid", "==", user.uid)), v => tickets = v));
  offs.push(list(F.query(col("walletTx"), F.where("uid", "==", user.uid)), v => txList = v));
});
