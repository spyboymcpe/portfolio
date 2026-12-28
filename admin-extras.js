import { db, F, $, el, add, btn, input, fail, shrink } from "./app.js?v=10";

const col = n => F.collection(db, n);
const card = (...k) => add(el("div", null, { className: "card" }), ...k);

const notice = input("সবার জন্য notice");
const f = ["Pack / Mod নাম", "Category (Mod / Skin / Shader / Resource Pack)", "Version", "Description", "Direct Download Link (https://)"].map(p => input(p));
const modBanner = el("input", null, { type: "file", accept: "image/*" });
const vip = el("input", null, { type: "checkbox" });
const lists = ["notices", "packs", "vault", "guilds", "disputes"];

const mailUid = input("Receiver UID");
const mailSub = input("Mail Subject (যেমন: Welcome to SpyBoy Hub)");
const mailBody = input("Mail Message");

const guildName = input("নতুন Clan / Guild-এর নাম");
const guildTag = input("Clan Tag (2-5 অক্ষর)");
const shopId = input("Cosmetic ID (যেমন: cyber)");
const shopName = input("Cosmetic নাম");
const shopSlot = input("Slot (fx / frame)");
const shopPoints = input("Points Required", "number");

$("x").append(
  card(el("h3", "✉️ ইউজার মেইলবক্সে বার্তা পাঠান"), mailUid, mailSub, mailBody, btn("মেইল পাঠান", () => {
    const uid = mailUid.value.trim();
    if (!uid || !mailBody.value.trim()) return alert("UID এবং মেসেজ দিন");
    F.addDoc(F.collection(db, "users", uid, "mail"), {
      subject: mailSub.value.trim() || "SpyBoy Admin",
      body: mailBody.value.trim(),
      createdAt: F.serverTimestamp()
    }).then(() => { mailUid.value = mailSub.value = mailBody.value = ""; alert("মেইল পাঠানো হয়েছে!"); }, fail);
  }, "go")),

  card(el("h3", "📌 Community Hub Listings Control"), el("div", null, { id: "x-community" })),

  card(el("h3", "📢 Notice"), notice, btn("পাঠান", () => {
    if (!notice.value.trim()) return;
    F.addDoc(col("notices"), { text: notice.value.trim(), createdAt: F.serverTimestamp() }).then(() => notice.value = "", fail);
  }, "go")),

  card(el("h3", "🧩 Mod / Skin / Vault Pack (Banner + Direct Link)"), ...f, el("p", "Banner Photo:"), modBanner, add(el("label", "VIP Vault-এ রাখুন "), vip), btn("Add Mod/Pack", async () => {
    const [name, cat, ver, desc, url] = f.map(i => i.value.trim());
    if (!name || !url) return alert("নাম এবং Direct Download Link দিন");
    try {
      const photo = modBanner.files[0] ? await shrink(modBanner.files[0], 700) : "";
      await F.addDoc(col(vip.checked ? "vault" : "packs"), { name, cat, ver, desc, url, photo });
      f.forEach(i => i.value = "");
      modBanner.value = "";
      alert("যোগ হয়েছে!");
    } catch (e) { fail(e); }
  }, "go")),

  card(el("h3", "🛡️ Clan / Guild Control"), guildName, guildTag, btn("Clan যোগ করুন", () => {
    const tag = guildTag.value.trim().toUpperCase();
    const name = guildName.value.trim();
    if (!tag || !name) return;
    F.setDoc(F.doc(db, "guilds", tag), { name, owner: "admin" }).then(() => guildName.value = guildTag.value = "", fail);
  })),

  card(el("h3", "✨ Custom Cosmetic Control"), shopId, shopName, shopSlot, shopPoints, btn("Cosmetic যোগ করুন", () => {
    const id = shopId.value.trim().toLowerCase();
    const name = shopName.value.trim();
    const slot = shopSlot.value.trim() === "frame" ? "frame" : "fx";
    const points = Number(shopPoints.value) || 0;
    if (!id || !name) return;
    F.setDoc(F.doc(db, "shopItems", id), { name, slot, points }).then(() => shopId.value = shopName.value = shopSlot.value = shopPoints.value = "", fail);
  }), el("div", null, { id: "x-shop" })),

  ...lists.map(n => el("div", null, { id: "x-" + n }))
);

F.onSnapshot(col("communityListings"), s => $("x-community").replaceChildren(...s.docs.map(d => {
  const x = d.data();
  return card(
    el("p", `${x.title} | Author: ${x.authorTag} | Game: ${x.game}`),
    btn(x.featured ? "Unfeature" : "⚡ Feature", () => F.updateDoc(d.ref, { featured: !x.featured }).catch(fail)),
    btn("Delete", () => confirm("Delete listing?") && F.deleteDoc(d.ref).catch(fail))
  );
})), () => {});

lists.forEach(n => F.onSnapshot(col(n), s => $("x-" + n).replaceChildren(el("h3", n.toUpperCase()), ...s.docs.map(d => {
  const x = d.data();
  const label = x.text
    ? `${x.tag || ""} ${x.match || ""} ${x.text} ${x.proof || ""} ${x.status || ""}`
    : (x.name || d.id);
  return card(
    el("p", label),
    n === "disputes" && btn("Resolved", () => F.updateDoc(d.ref, { status: "resolved" }).catch(fail)),
    btn("Delete", () => confirm("Delete?") && F.deleteDoc(d.ref).catch(fail))
  );
})), fail));

F.onSnapshot(col("shopItems"), s => $("x-shop").replaceChildren(...s.docs.map(d => {
  const x = d.data();
  return card(
    el("p", `${d.id}: ${x.name} (${x.slot}) — ⭐ ${x.points ?? x.price ?? 0} pts`),
    btn("Delete", () => confirm("Delete item?") && F.deleteDoc(d.ref).catch(fail))
  );
})), fail);
