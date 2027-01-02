import { db, F, $, el, add, btn, input, fail, shrink, seedDefaultMods, DEFAULT_MODS } from "./app.js?v=18";
import { publicProfile } from "./profile_ui.js?v=18";
import { settle, once } from "./money.js?v=14";
const col = n => F.collection(db, n);
const card = (...k) => add(el("div", null, { className: "card" }), ...k);
const notice = input("Notice for everyone");
const f = ["Pack / Mod name", "Category (Mod / Skin / Shader)", "Version", "Description", "Direct Download Link (https://)"].map(p => input(p));
const modBanner = el("input", null, { type: "file", accept: "image/*" });
const vip = el("input", null, { type: "checkbox" });
const more = ["Author", "Screenshot links (https://, comma separated)", "Key features (separate with ;)"].map(p => input(p));
more.forEach(i => i.maxLength = 2000);
const lists = ["notices", "packs", "vault", "guilds", "disputes", "walletTx"];

const vBrand = input("Brand (e.g. Google Play)");
const vTitle = input("Voucher title (e.g. Google Play ₹30)");
const vPrice = input("Selling Price (₹)", "number");

const mailUid = input("Receiver UID");
const mailSub = input("Mail subject (e.g. Your ID order is confirmed)");
const mailBody = input("Mail Message / ID Details");

const guildName = input("New clan / guild name");
const guildTag = input("Clan tag (2-5 characters)");
const shopId = input("Item ID (e.g. cyber)");
const shopName = input("Item name");
const shopSlot = input("Slot (fx / frame)");
const shopPrice = input("Price (points)", "number");

const giftUid = input("Gift Receiver UID");
const giftPoints = input("Gift Points", "number");
const giftWin = input("Gift Win Balance (₹)", "number");
const giftDep = input("Gift Deposit Balance (₹)", "number");
const giftNote = input("Gift Note / Reason");

const ESCROW_FEE_RATE = 0.045; // 4.5% platform escrow fee

$("x").append(
  card(el("h3", "🎟️ Add a voucher / redeem code item"), vBrand, vTitle, vPrice, btn("Add voucher pack", () => {
    if (!vTitle.value.trim() || !Number(vPrice.value)) return alert("Enter a name and price");
    F.addDoc(col("voucherPacks"), {
      brand: vBrand.value.trim() || "Google Play",
      title: vTitle.value.trim(),
      price: Number(vPrice.value)
    }).then(() => { vBrand.value = vTitle.value = vPrice.value = ""; alert("Voucher added to the store."); }, fail);
  }), el("div", null, { id: "x-vpacks" })),

  card(el("h3", "✉️ Send a message to a user mailbox"), mailUid, mailSub, mailBody, btn("Send mail", () => {
    const uid = mailUid.value.trim();
    if (!uid || !mailBody.value.trim()) return alert("Enter the UID and message");
    F.addDoc(F.collection(db, "users", uid, "mail"), {
      subject: mailSub.value.trim() || "SpyBoy Admin",
      body: mailBody.value.trim(),
      createdAt: F.serverTimestamp()
    }).then(() => { mailUid.value = mailSub.value = mailBody.value = ""; alert("Mail sent!"); }, fail);
  })),

  card(el("h3", "🆔 ID Selling / Escrow Control (4.5% Fee)"), el("div", null, { id: "x-idmarket" })),

  card(el("h3", "📢 Notice"), notice, btn("Send", () => {
    if (!notice.value.trim()) return;
    F.addDoc(col("notices"), { text: notice.value.trim(), createdAt: F.serverTimestamp() }).then(() => notice.value = "", fail);
  })),

  card(el("h3", "🎁 Admin Gift Engine (Win / Deposit / Points)"), giftUid, giftPoints, giftWin, giftDep, giftNote, btn("Send gift", () => once("gift", async () => {
    const uid = giftUid.value.trim();
    const pts = Number(giftPoints.value) || 0;
    const win = Number(giftWin.value) || 0;
    const dep = Number(giftDep.value) || 0;
    if (!uid || (!pts && !win && !dep)) return alert("Enter a UID and points or money");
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
      alert("Gift sent");
    } catch (e) { fail(e); }
  }))),

  card(el("h3", "🧩 Mod / Skin / Vault Pack (Banner + Direct Link)"), ...f, el("p", "Banner Photo:"), modBanner, ...more, add(el("label", "Add to VIP Vault "), vip), btn("Add Mod/Pack", async () => {
    const [name, cat, ver, desc, url] = f.map(i => i.value.trim());
    if (!name || !url) return alert("Enter a name and direct download link");
    try {
      const photo = modBanner.files[0] ? await shrink(modBanner.files[0], 700) : "";
      await F.addDoc(col(vip.checked ? "vault" : "packs"), { name, cat, ver, desc, url, photo, author: more[0].value.trim(), screenshots: more[1].value.split(",").map(s => s.trim()).filter(Boolean), features: more[2].value.split(";").map(s => s.trim()).filter(Boolean), createdAt: F.serverTimestamp() });
      more.forEach(i => i.value = "");
      f.forEach(i => i.value = "");
      modBanner.value = "";
      alert("Added!");
    } catch (e) { fail(e); }
  }), btn(`⚡ Seed ${DEFAULT_MODS.length} Default Mods & Packs`, async () => {
    if (!confirm(`Add ${DEFAULT_MODS.length} default Mods, Shaders, Skins, Texture Packs, Clients and Worlds to the database?`)) return;
    try {
      await seedDefaultMods(db, DEFAULT_MODS);
      alert("All 100 default mods and packs saved to the database!");
    } catch (e) { fail(e); }
  })),

  card(el("h3", "🛡️ Clan / Guild Control"), guildName, guildTag, btn("Add clan", () => {
    const tag = guildTag.value.trim().toUpperCase();
    const name = guildName.value.trim();
    if (!tag || !name) return;
    F.setDoc(F.doc(db, "guilds", tag), { name, owner: "admin" }).then(() => guildName.value = guildTag.value = "", fail);
  })),

  card(el("h3", "✨ Shop Item Control"), shopId, shopName, shopSlot, shopPrice, btn("Add shop item", () => {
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
  const contact = el("p");
  F.getDoc(F.doc(db, "idMarket", d.id, "private", "contact")).then(c => { contact.textContent = c.data()?.contact ? "Contact: " + c.data().contact : ""; }, () => {});
  const price = Number(x.price) || 0;
  const fee = Math.round(price * ESCROW_FEE_RATE * 100) / 100;
  const sellerGet = Math.round((price - fee) * 100) / 100;
  return card(
    el("p", `${x.title} (₹${price}) | Seller: ${x.sellerTag} | Status: ${x.status}${x.buyerTag ? " | Buyer: " + x.buyerTag : ""}`),
    contact,
    x.status === "escrow_pending" && btn(`✅ Release ₹${sellerGet} to Seller (4.5% Fee: ₹${fee})`, () => {
      if (!confirm(`Release ₹${sellerGet} to the seller? (4.5% escrow fee: ₹${fee})`)) return;
      settle(F, db, d.ref, l => l.status === "escrow_pending", b => {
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
      }).then(() => alert(`₹${sellerGet} released to the seller (4.5% escrow fee ₹${fee} kept)`), fail);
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
