import { auth, db, F, A, $, el, add, btn, input, fail, link, shrink, buildCosmeticsCatalog } from "./app.js?v=10";

const col = (...p) => F.collection(db, ...p), ref = (...p) => F.doc(db, ...p);
const card = (...k) => add(el("div", null, { className: "card" }), ...k);

const BASE_ITEMS = {
  gold: { name: "Gold Name", points: 50, slot: "fx", cssClass: "gold", tier: "Starter" },
  rainbow: { name: "Rainbow Name", points: 100, slot: "fx", cssClass: "rainbow", tier: "Pro" },
  neon: { name: "Neon Frame", points: 30, slot: "frame", cssClass: "neon", tier: "Starter" },
  fire: { name: "Fire Frame", points: 60, slot: "frame", cssClass: "fire", tier: "Pro" }
};

const COSMETICS = buildCosmeticsCatalog(3050);

let user = null, me = null, users = [], guilds = [], packs = [], vault = [], tickets = [], shopDocs = [], offs = [];
let tried = {}, shopPage = 0, shopQuery = "", shopTier = "ALL", modQuery = "", modCat = "ALL";

const mine = data => F.updateDoc(ref("users", user.uid), data).catch(fail);
const need = () => card(el("p", "আগে Arena পেজে login করে profile বানান।"));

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

  const searchBox = input("Search 3050+ cosmetics (id, name, fx, frame)...");
  searchBox.value = shopQuery;
  searchBox.onchange = () => { shopQuery = searchBox.value.trim(); shopPage = 0; style(); };

  const tierBar = add(el("div", null, { className: "chip-bar" }),
    ...["ALL", "Starter", "Pro", "Elite", "Mythic", "Custom"].map(t => {
      const b = btn(t, () => { shopTier = t; shopPage = 0; style(); });
      if (shopTier === t) b.className = "active";
      return b;
    })
  );

  const pager = add(el("div", null, { className: "row" }),
    btn("◀ Prev", () => { if (shopPage > 0) { shopPage--; style(); } }),
    el("span", `Page ${shopPage + 1} / ${maxPage + 1} (Items: ${filtered.length})`),
    btn("Next ▶", () => { if (shopPage < maxPage) { shopPage++; style(); } })
  );

  $("style").replaceChildren(
    card(
      me.banner && el("img", null, { src: me.banner, alt: "" }),
      el("h2", me.tag, { className: look.fx || "" }),
      el("div", "🎮", { className: "ring " + (look.frame || "") }),
      el("p", `⭐ ${me.points || 0} Points  |  👑 ${me.vip || "Standard Member"}`)
    ),
    card(
      el("h3", "🖼️ Profile Banner ও Match Stats"),
      file,
      ...stats.map(([k, i]) => add(el("label", k.toUpperCase()), i)),
      btn("Save Stats", async () => {
        const d = Object.fromEntries(stats.map(([k, i]) => [k, Number(i.value) || 0]));
        if (file.files[0]) d.banner = await shrink(file.files[0], 600);
        mine(d);
      }, "go")
    ),
    card(
      el("h3", "✨ Cosmic Cosmetics Vault (3050+ Items)"),
      searchBox,
      tierBar,
      pager,
      ...pageItems.map(([id, item]) => {
        const own = me.owned?.includes(id);
        const equipCls = item.cssClass || id;
        const reqPts = Number(item.points ?? item.price ?? 0);
        return add(el("div", null, { className: "row" }),
          el("span", `${item.name} [${item.tier || "Starter"}] • ⭐ ${reqPts}`),
          btn("Preview", () => { tried[item.slot] = equipCls; style(); }),
          btn(own ? "Equip" : "Unlock", () => {
            tried = {};
            if (own) return mine({ [item.slot]: equipCls });
            if ((me.points || 0) < reqPts) return alert("Points কম আছে");
            mine({ points: (me.points || 0) - reqPts, owned: [...(me.owned || []), id], last: id });
          }, own ? "" : "go")
        );
      })
    )
  );
}

function mods() {
  const mSearch = input("Search mods, skins, shaders, versions...");
  mSearch.value = modQuery;
  mSearch.onchange = () => { modQuery = mSearch.value.trim(); mods(); };

  const catBar = add(el("div", null, { className: "chip-bar" }),
    ...["ALL", "Mod", "Skin", "Shader", "Resource Pack"].map(c => {
      const b = btn(c, () => { modCat = c; mods(); });
      if (modCat === c) b.className = "active";
      return b;
    })
  );

  const matchPack = p => {
    const catOk = modCat === "ALL" || (p.cat || "").toLowerCase().includes(modCat.toLowerCase());
    const qOk = !modQuery || `${p.name} ${p.cat || ""} ${p.ver || ""} ${p.desc || ""}`.toLowerCase().includes(modQuery.toLowerCase());
    return catOk && qOk;
  };

  const renderPack = p => card(
    p.photo && el("img", null, { src: p.photo, alt: p.name }),
    el("div", null, { className: "row" },
      el("span", p.cat || "Mod / Pack", { className: "tag" }),
      p.ver && el("span", "v" + p.ver, { className: "tag" })
    ),
    el("h3", p.name),
    p.desc && el("p", p.desc),
    link("⬇️ Direct Download", p.url)
  );

  const visiblePacks = packs.filter(matchPack);
  const visibleVault = vault.filter(matchPack);

  $("mods").replaceChildren(
    card(el("h2", "🧩 Minecraft Mods, Skins & Shaders Hub"), mSearch, catBar),
    ...(visiblePacks.length ? visiblePacks.map(renderPack) : [card(el("p", "কোনো প্যাক পাওয়া যায়নি।"))]),
    el("h2", "👑 VIP Exclusive Vault"),
    ...(me?.vip ? (visibleVault.length ? visibleVault.map(renderPack) : [card(el("p", "VIP Vault-এ এখনো প্যাক যোগ হয়নি।"))]) : [card(el("p", "🔒 শুধু VIP member-দের জন্য সংরক্ষিত।"))])
  );
}

function clans() {
  const name = input("Clan-এর নাম"), tag = input("Clan tag (2-5 অক্ষর)");
  const points = g => users.filter(u => u.clan === g.id).reduce((s, u) => s + (u.points || 0), 0);
  $("clans").replaceChildren(
    card(el("h3", "🛡️ নতুন Clan তৈরি করুন"), name, tag, btn("Create Clan", async () => {
      const id = tag.value.trim().toUpperCase();
      if (!me) return alert("আগে login করুন");
      if (id.length < 2 || !name.value.trim()) return alert("সঠিক নাম ও ট্যাগ দিন");
      try {
        await F.setDoc(ref("guilds", id), { name: name.value.trim(), owner: user.uid });
        await mine({ clan: id });
      } catch (e) { fail(e); }
    }, "go")),
    ...[...guilds].sort((a, b) => points(b) - points(a)).map((g, i) => card(
      el("h3", `#${i + 1} [${g.id}] ${g.name}`),
      el("p", `👥 ${users.filter(u => u.clan === g.id).length} Members  |  ⭐ ${points(g)} Total Points`),
      me && me.clan !== g.id && btn("Join Clan", () => mine({ clan: g.id }))
    ))
  );
}

function help() {
  if (!me) return $("help").replaceChildren(need());
  const match = input("Match / Server-এর নাম"), proof = input("প্রমাণের link (https://)"), text = input("কী হয়েছে বিস্তারিত লিখুন");
  $("help").replaceChildren(
    card(el("h3", "⚖️ Support & Dispute Ticket"), match, proof, text, btn("Ticket পাঠান", () => {
      if (!match.value.trim() || !text.value.trim()) return alert("Match আর বিবরণ দিন");
      F.addDoc(col("disputes"), { uid: user.uid, tag: me.tag, match: match.value.trim(), proof: proof.value.trim(), text: text.value.trim(), status: "open" }).then(() => {
        match.value = proof.value = text.value = "";
        alert("পাঠানো হয়েছে");
      }, fail);
    }, "go")),
    ...tickets.map(t => card(el("span", t.status, { className: "tag" }), el("p", `${t.match}: ${t.text}`)))
  );
}

const all = () => { style(); mods(); clans(); help(); };
const list = (q, set) => F.onSnapshot(q, s => { set(s.docs.map(d => ({ id: d.id, ...d.data() }))); all(); }, () => {});

list(col("users"), v => users = v);
list(col("guilds"), v => guilds = v);
list(col("packs"), v => packs = v);
list(col("shopItems"), v => shopDocs = v);

F.onSnapshot(col("notices"), s => $("notices").replaceChildren(...s.docs.map(d => card(el("b", "📢 " + d.data().text)))));

A.onAuthStateChanged(auth, u => {
  offs.forEach(x => x()); offs = []; me = null; vault = []; tickets = [];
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
});
