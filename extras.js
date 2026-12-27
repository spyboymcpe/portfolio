import { auth, db, F, A, $, el, add, btn, input, fail, link, shrink } from "./app.js?v=7";
const col = (...p) => F.collection(db, ...p), ref = (...p) => F.doc(db, ...p);
const card = (...k) => add(el("div", null, { className: "card" }), ...k);
const ITEMS = { gold: ["Gold name", 50, "fx"], rainbow: ["Rainbow name", 100, "fx"], neon: ["Neon frame", 30, "frame"], fire: ["Fire frame", 60, "frame"] };
let user = null, me = null, users = [], guilds = [], packs = [], vault = [], tickets = [], offs = [], tried = {};
const mine = data => F.updateDoc(ref("users", user.uid), data).catch(fail);
const need = () => card(el("p", "আগে Matches পেজে login করে profile বানান।"));

function style() {
  if (!me) return $("style").replaceChildren(need());
  const look = { ...me, ...tried };
  const file = el("input", null, { type: "file", accept: "image/*" });
  const stats = ["matches", "wins", "kills"].map(k => { const i = input(k, "number"); i.value = me[k] || 0; return [k, i]; });
  $("style").replaceChildren(
    card(me.banner && el("img", null, { src: me.banner, alt: "" }), el("h2", me.tag, { className: look.fx || "" }), el("div", "🎮", { className: "ring " + (look.frame || "") }), el("p", `⭐ ${me.points} points`)),
    card(el("h3", "Banner ও match stats"), file, ...stats.map(([k, i]) => add(el("label", k), i)), btn("Save", async () => {
      const d = Object.fromEntries(stats.map(([k, i]) => [k, Number(i.value) || 0]));
      if (file.files[0]) d.banner = await shrink(file.files[0], 600);
      mine(d);
    })),
    card(el("h3", "Cosmic Shop"), ...Object.entries(ITEMS).map(([id, [name, price, slot]]) => {
      const own = me.owned?.includes(id);
      return add(el("div", null, { className: "row" }), el("span", `${name} | ⭐ ${price}`), btn("Preview", () => { tried[slot] = id; style(); }),
        btn(own ? "Equip" : "Buy", () => { tried = {}; own ? mine({ [slot]: id }) : me.points < price ? alert("Points কম আছে") : mine({ points: me.points - price, owned: [...(me.owned || []), id], last: id }); }));
    })));
}
function mods() {
  const item = p => card(el("span", p.cat, { className: "tag" }), el("h3", `${p.name} v${p.ver}`), link("⬇ Download", p.url));
  $("mods").replaceChildren(el("h2", "🧩 Mods ও Shaders"), ...packs.map(item), el("h2", "👑 VIP Vault"),
    ...(me?.vip ? vault.map(item) : [card(el("p", "🔒 শুধু VIP member-দের জন্য।"))]));
}
function clans() {
  const name = input("Clan-এর নাম"), tag = input("Clan tag (2-5 অক্ষর)");
  const points = g => users.filter(u => u.clan === g.id).reduce((s, u) => s + u.points, 0);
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
const all = () => { style(); mods(); clans(); help(); };
const list = (q, set) => F.onSnapshot(q, s => { set(s.docs.map(d => ({ id: d.id, ...d.data() }))); all(); }, () => {});
list(col("users"), v => users = v);
list(col("guilds"), v => guilds = v);
list(col("packs"), v => packs = v);
F.onSnapshot(col("notices"), s => $("notices").replaceChildren(...s.docs.map(d => card(el("b", "📢 " + d.data().text)))));
A.onAuthStateChanged(auth, u => {
  offs.forEach(x => x()); offs = []; me = null; vault = []; tickets = []; user = u && !u.isAnonymous ? u : null;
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
