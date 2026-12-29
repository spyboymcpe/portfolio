import { db, F, $, el, add, btn, input, fail, shrink, seedDefaultMods, DEFAULT_MODS } from "./app.js?v=11";
const col = n => F.collection(db, n);
const card = (...k) => add(el("div", null, { className: "card" }), ...k);
const notice = input("সবার জন্য notice");
const f = ["Pack / Mod নাম", "Category (Mod / Skin / Shader)", "Version", "Description", "Direct Download Link (https://)"].map(p => input(p));
const modBanner = el("input", null, { type: "file", accept: "image/*" });
const vip = el("input", null, { type: "checkbox" });
const lists = ["notices", "packs", "vault", "guilds", "disputes", "walletTx"];

const vBrand = input("Brand (যেমন: Google Play)");
const vTitle = input("Voucher Title (যেমন: Google Play ₹30)");
const vPrice = input("Selling Price (₹)", "number");

const mailUid = input("Receiver UID");
const mailSub = input("Mail Subject (যেমন: আপনার ID অর্ডার কনফার্ম হয়েছে)");
const mailBody = input("Mail Message / ID Details");

const guildName = input("নতুন Clan / Guild-এর নাম");
const guildTag = input("Clan Tag (2-5 অক্ষর)");
const shopId = input("Item ID (যেমন: cyber)");
const shopName = input("Item নাম");
const shopSlot = input("Slot (fx / frame)");
const shopPrice = input("Price (points)", "number");

const giftUid = input("Gift Receiver UID");
const giftPoints = input("Gift Points", "number");
const giftWin = input("Gift Win Balance (₹)", "number");
const giftDep = input("Gift Deposit Balance (₹)", "number");
const giftNote = input("Gift Note / Reason");

const ESCROW_FEE_RATE = 0.045; // 4.5% platform escrow fee

$("x").append(
  card(el("h3", "🎟️ Voucher / Redeem Code Store Item যোগ করুন"), vBrand, vTitle, vPrice, btn("Voucher প্যাকেজ যোগ করুন", () => {
    if (!vTitle.value.trim() || !Number(vPrice.value)) return alert("সঠিক নাম ও দাম দিন");
    F.addDoc(col("voucherPacks"), {
      brand: vBrand.value.trim() || "Google Play",
      title: vTitle.value.trim(),
      price: Number(vPrice.value)
    }).then(() => { vBrand.value = vTitle.value = vPrice.value = ""; alert("ভাউচার স্টোরে যোগ হয়েছে!"); }, fail);
  }), el("div", null, { id: "x-vpacks" })),

  card(el("h3", "✉️ ইউজার মেইলবক্সে বার্তা পাঠান"), mailUid, mailSub, mailBody, btn("মেইল পাঠান", () => {
    const uid = mailUid.value.trim();
    if (!uid || !mailBody.value.trim()) return alert("UID এবং মেসেজ দিন");
    F.addDoc(F.collection(db, "users", uid, "mail"), {
      subject: mailSub.value.trim() || "SpyBoy Admin",
      body: mailBody.value.trim(),
      createdAt: F.serverTimestamp()
    }).then(() => { mailUid.value = mailSub.value = mailBody.value = ""; alert("মেইল পাঠানো হয়েছে!"); }, fail);
  })),

  card(el("h3", "🆔 ID Selling / Escrow Control (4.5% Fee)"), el("div", null, { id: "x-idmarket" })),

  card(el("h3", "📢 Notice"), notice, btn("পাঠান", () => {
    if (!notice.value.trim()) return;
    F.addDoc(col("notices"), { text: notice.value.trim(), createdAt: F.serverTimestamp() }).then(() => notice.value = "", fail);
  })),

  card(el("h3", "🎁 Admin Gift Engine (Win / Deposit / Points)"), giftUid, giftPoints, giftWin, giftDep, giftNote, btn("Gift পাঠান", async () => {
    const uid = giftUid.value.trim();
    const pts = Number(giftPoints.value) || 0;
    const win = Number(giftWin.value) || 0;
    const dep = Number(giftDep.value) || 0;
    if (!uid || (!pts && !win && !dep)) return alert("UID এবং Points বা টাকা দিন");
    try {
      await F.updateDoc(F.doc(db, "users", uid), {
        points: F.increment(pts),
        winBalance: F.increment(win),
        depositBalance: F.increment(dep),
        cashBalance: F.increment(win + dep)
      });
      await F.addDoc(col("walletTx"), {
        uid,
        type: "admin_gift",
        points: pts,
        cash: win + dep,
        note: giftNote.value.trim() || "Admin Gift",
        status: "completed",
        createdAt: F.serverTimestamp()
      });
      giftUid.value = giftPoints.value = giftWin.value = giftDep.value = giftNote.value = "";
      alert("Gift পাঠানো হয়েছে");
    } catch (e) { fail(e); }
  })),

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
  }), btn(`⚡ Seed ${DEFAULT_MODS.length} Default Mods & Packs`, async () => {
    if (!confirm(`${DEFAULT_MODS.length}টি ডিফল্ট Mods, Shaders, Skins, Texture Packs, Clients ও Worlds ডাটাবেসে যোগ করবেন?`)) return;
    try {
      await seedDefaultMods(db, DEFAULT_MODS);
      alert("সব ১০০টি ডিফল্ট মড ও প্যাক ডাটাবেসে সেভ হয়েছে!");
    } catch (e) { fail(e); }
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

F.onSnapshot(col("voucherPacks"), s => $("x-vpacks").replaceChildren(...s.docs.map(d => {
  const x = d.data();
  return card(el("p", `${x.brand}: ${x.title} — ₹${x.price}`), btn("Delete", () => F.deleteDoc(d.ref).catch(fail)));
})), () => {});

F.onSnapshot(col("idMarket"), s => $("x-idmarket").replaceChildren(...s.docs.map(d => {
  const x = d.data();
  const price = Number(x.price) || 0;
  const fee = Math.round(price * ESCROW_FEE_RATE * 100) / 100;
  const sellerGet = Math.round((price - fee) * 100) / 100;
  return card(
    el("p", `${x.title} (₹${price}) | Seller: ${x.sellerTag} | Status: ${x.status}${x.buyerTag ? " | Buyer: " + x.buyerTag : ""}`),
    x.status === "escrow_pending" && btn(`✅ Release ₹${sellerGet} to Seller (4.5% Fee: ₹${fee})`, () => {
      if (!confirm(`সেলারকে ₹${sellerGet} রিলিজ করবেন? (৪.৫% এসক্রো ফি: ₹${fee})`)) return;
      const b = F.writeBatch(db);
      b.update(d.ref, { status: "sold", escrowFee: fee, sellerPayout: sellerGet });
      b.update(F.doc(db, "users", x.sellerUid), { winBalance: F.increment(sellerGet), cashBalance: F.increment(sellerGet) });
      b.set(F.doc(col("walletTx")), {
        uid: x.sellerUid,
        type: "id_sale_payout",
        points: 0,
        cash: sellerGet,
        note: `ID Sold: ${x.title} (4.5% Escrow Fee ₹${fee})`,
        status: "completed",
        createdAt: F.serverTimestamp()
      });
      b.commit().then(() => alert(`সেলারকে ₹${sellerGet} পাঠানো হয়েছে (৪.৫% এসক্রো ফি ₹${fee} রাখা হয়েছে)`), fail);
    }),
    btn(x.boosted ? "Unboost" : "⚡ Boost Ad", () => F.updateDoc(d.ref, { boosted: !x.boosted }).catch(fail)),
    btn("Delete", () => confirm("Delete listing?") && F.deleteDoc(d.ref).catch(fail))
  );
})), () => {});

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
