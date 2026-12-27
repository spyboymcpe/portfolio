import { db, F, $, el, add, btn, input, fail } from "./app.js?v=9";
const col = n => F.collection(db, n);
const card = (...k) => add(el("div", null, { className: "card" }), ...k);
const notice = input("সবার জন্য notice"), f = ["Pack-এর নাম", "Category", "Version", "Download link (https://)"].map(p => input(p));
const vip = el("input", null, { type: "checkbox" });
const lists = ["notices", "packs", "vault", "guilds", "disputes", "walletTx"];

const guildName = input("নতুন Clan / Guild-এর নাম");
const guildTag = input("Clan Tag (2-5 অক্ষর)");
const shopId = input("Item ID (যেমন: cyber)");
const shopName = input("Item নাম");
const shopSlot = input("Slot (fx / frame)");
const shopPrice = input("Price (points)", "number");

const giftUid = input("Gift Receiver UID");
const giftPoints = input("Gift Points", "number");
const giftMoney = input("Gift Money (INR)", "number");
const giftNote = input("Gift Note / Reason");

$("x").append(
  card(el("h3", "📢 Notice"), notice, btn("পাঠান", () => {
    if (!notice.value.trim()) return;
    F.addDoc(col("notices"), { text: notice.value.trim(), createdAt: F.serverTimestamp() }).then(() => notice.value = "", fail);
  })),
  card(el("h3", "🎁 Admin Gift Engine"), giftUid, giftPoints, giftMoney, giftNote, btn("Gift পাঠান", async () => {
    const uid = giftUid.value.trim();
    const pts = Number(giftPoints.value) || 0;
    const cash = Number(giftMoney.value) || 0;
    if (!uid || (!pts && !cash)) return alert("UID এবং Points বা Money দিন");
    try {
      await F.updateDoc(F.doc(db, "users", uid), {
        points: F.increment(pts),
        cashBalance: F.increment(cash)
      });
      await F.addDoc(col("walletTx"), {
        uid,
        type: "admin_gift",
        points: pts,
        cash,
        note: giftNote.value.trim() || "Admin Gift",
        status: "completed",
        createdAt: F.serverTimestamp()
      });
      giftUid.value = giftPoints.value = giftMoney.value = giftNote.value = "";
      alert("Gift পাঠানো হয়েছে");
    } catch (e) { fail(e); }
  })),
  card(el("h3", "Mod / Vault pack"), ...f, add(el("label", "VIP Vault-এ রাখুন "), vip), btn("Add", () => {
    const [name, cat, ver, url] = f.map(i => i.value.trim());
    if (!name) return;
    F.addDoc(col(vip.checked ? "vault" : "packs"), { name, cat, ver, url }).then(() => f.forEach(i => i.value = ""), fail);
  })),
  card(el("h3", "🛡️ Clan / Guild Control"), guildName, guildTag, btn("Clan যোগ করুন", () => {
    const tag = guildTag.value.trim().toUpperCase();
    const name = guildName.value.trim();
    if (!tag || !name) return;
    F.setDoc(F.doc(db, "guilds", tag), { name, owner: "admin" }).then(() => guildName.value = guildTag.value = "", fail);
  })),
  card(el("h3", "✨ Shop Item Control"), shopId, shopName, shopSlot, shopPrice, btn("Shop item যোগ করুন", () => {
    const id = shopId.value.trim().toLowerCase();
    const name = shopName.value.trim();
    const slot = shopSlot.value.trim() === "frame" ? "frame" : "fx";
    const price = Number(shopPrice.value) || 0;
    if (!id || !name) return;
    F.setDoc(F.doc(db, "shopItems", id), { name, slot, price }).then(() => shopId.value = shopName.value = shopSlot.value = shopPrice.value = "", fail);
  }), el("div", null, { id: "x-shop" })),
  ...lists.map(n => el("div", null, { id: "x-" + n }))
);

lists.forEach(n => F.onSnapshot(col(n), s => $("x-" + n).replaceChildren(el("h3", n), ...s.docs.map(d => {
  const x = d.data();
  const label = x.text
    ? `${x.tag || ""} ${x.match || ""} ${x.text} ${x.proof || ""} ${x.status || ""}`
    : x.type
      ? `${x.uid}: ${x.type} | ⭐ ${x.points || 0} | ₹ ${x.cash || 0} (${x.status || ""})`
      : (x.name || d.id);
  return card(el("p", label),
    n === "disputes" && btn("Resolved", () => F.updateDoc(d.ref, { status: "resolved" }).catch(fail)),
    btn("Delete", () => confirm("Delete?") && F.deleteDoc(d.ref).catch(fail)));
})), fail));

F.onSnapshot(col("shopItems"), s => $("x-shop").replaceChildren(...s.docs.map(d => {
  const x = d.data();
  return card(el("p", `${d.id}: ${x.name} (${x.slot}) — ⭐ ${x.price}`),
    btn("Delete", () => confirm("Delete item?") && F.deleteDoc(d.ref).catch(fail)));
})), fail);
