import { db, F, $, el, add, btn, input, fail, shrink } from "./app.js?v=20";

const col = n => F.collection(db, n);
const card = (...k) => add(el("div", null, { className: "card" }), ...k);

const notice = input("Global Announcement Banner Text");
const f = [
  "Pack / Mod Name",
  "Category (Mod / Skin / Shader)",
  "Version (e.g. 1.20.4)",
  "Short Description",
  "Direct Download Link (https://)"
].map(p => input(p));
const modBanner = el("input", null, { type: "file", accept: "image/*" });
const vip = el("input", null, { type: "checkbox" });
const lists = ["notices", "packs", "vault", "guilds", "disputes", "walletTx"];

const vBrand = input("Brand (e.g. Google Play)");
const vTitle = input("Voucher Title (e.g. Google Play ₹30)");
const vPrice = input("Selling Price (₹)", "number");

const mailUid = input("Receiver User UID");
const mailSub = input("Mail Subject (e.g. Your ID Order is Confirmed)");
const mailBody = input("Message / Account Details");

const guildName = input("New Clan / Guild Name");
const guildTag = input("Clan Tag (2-5 chars)");

const shopId = input("Custom Cosmetic ID (e.g. cyber-gold)");
const shopName = input("Cosmetic Display Name");
const shopSlot = input("Slot (fx or frame)");
const shopPrice = input("Price (Points)", "number");

const giftUid = input("Receiver User UID");
const giftPoints = input("Gift Points", "number");
const giftWin = input("Gift Win Balance (₹)", "number");
const giftDep = input("Gift Deposit Balance (₹)", "number");
const giftNote = input("Gift Note / Reason");

$("x").append(
  card(
    el("h3", "🎟️ Add Voucher / Redeem Code Pack"),
    vBrand, vTitle, vPrice,
    btn("Add Voucher to Store", () => {
      if (!vTitle.value.trim() || !Number(vPrice.value)) return alert("Enter valid title and price.");
      F.addDoc(col("voucherPacks"), {
        brand: vBrand.value.trim() || "Google Play",
        title: vTitle.value.trim(),
        price: Number(vPrice.value)
      }).then(() => {
        vBrand.value = vTitle.value = vPrice.value = "";
        alert("Voucher added to Store!");
      }, fail);
    }),
    el("div", null, { id: "x-vpacks" })
  ),

  card(
    el("h3", "✉️ Send Direct Message to Player Inbox"),
    mailUid, mailSub, mailBody,
    btn("Send Message", () => {
      const uid = mailUid.value.trim();
      if (!uid || !mailBody.value.trim()) return alert("Enter Receiver UID and Message.");
      F.addDoc(F.collection(db, "users", uid, "mail"), {
        subject: mailSub.value.trim() || "SpyBoy Admin",
        body: mailBody.value.trim(),
        createdAt: F.serverTimestamp()
      }).then(() => {
        mailUid.value = mailSub.value = mailBody.value = "";
        alert("Message sent to player's Inbox!");
      }, fail);
    })
  ),

  card(
    el("h3", "🆔 ID Marketplace / Escrow Control"),
    el("div", null, { id: "x-idmarket" })
  ),

  card(
    el("h3", "📢 Post Global Notice"),
    notice,
    btn("Publish Notice", () => {
      if (!notice.value.trim()) return;
      F.addDoc(col("notices"), { text: notice.value.trim(), createdAt: F.serverTimestamp() }).then(() => notice.value = "", fail);
    })
  ),

  card(
    el("h3", "🎁 Admin Wallet & Points Gift Engine"),
    giftUid, giftPoints, giftWin, giftDep, giftNote,
    btn("Send Gift", async () => {
      const uid = giftUid.value.trim();
      const pts = Number(giftPoints.value) || 0;
      const win = Number(giftWin.value) || 0;
      const dep = Number(giftDep.value) || 0;
      if (!uid || (!pts && !win && !dep)) return alert("Enter UID and Points or Cash amount.");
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
          note: giftNote.value.trim() || "Admin Bonus",
          status: "completed",
          createdAt: F.serverTimestamp()
        });
        giftUid.value = giftPoints.value = giftWin.value = giftDep.value = giftNote.value = "";
        alert("Gift credited to user!");
      } catch (e) { fail(e); }
    })
  ),

  card(
    el("h3", "🧩 Add Mod / Skin / Shader / VIP Pack"),
    ...f,
    el("p", "Banner Image:"),
    modBanner,
    add(el("label", "VIP Vault Only "), vip),
    btn("Publish Mod/Pack", async () => {
      const [name, cat, ver, desc, url] = f.map(i => i.value.trim());
      if (!name || !url) return alert("Enter Mod Name and Direct Download Link.");
      try {
        const photo = modBanner.files[0] ? await shrink(modBanner.files[0], 700) : "";
        await F.addDoc(col(vip.checked ? "vault" : "packs"), { name, cat, ver, desc, url, photo });
        f.forEach(i => i.value = "");
        modBanner.value = "";
        alert("Mod/Pack published!");
      } catch (e) { fail(e); }
    })
  ),

  card(
    el("h3", "🛡️ Create Clan / Guild"),
    guildName, guildTag,
    btn("Create Clan", () => {
      const tag = guildTag.value.trim().toUpperCase();
      const name = guildName.value.trim();
      if (!tag || !name) return;
      F.setDoc(F.doc(db, "guilds", tag), { name, owner: "admin" }).then(() => guildName.value = guildTag.value = "", fail);
    })
  ),

  card(
    el("h3", "✨ Add Custom Cosmetic Item"),
    shopId, shopName, shopSlot, shopPrice,
    btn("Add Cosmetic", () => {
      const id = shopId.value.trim().toLowerCase();
      const name = shopName.value.trim();
      const slot = shopSlot.value.trim() === "frame" ? "frame" : "fx";
      const price = Number(shopPrice.value) || 0;
      if (!id || !name) return;
      F.setDoc(F.doc(db, "shopItems", id), { name, slot, price }).then(() => shopId.value = shopName.value = shopSlot.value = shopPrice.value = "", fail);
    }),
    el("div", null, { id: "x-shop" })
  ),

  ...lists.map(n => el("div", null, { id: "x-" + n }))
);

F.onSnapshot(col("voucherPacks"), s => $("x-vpacks").replaceChildren(...s.docs.map(d => {
  const x = d.data();
  return card(el("p", `${x.brand}: ${x.title} — ₹${x.price}`), btn("Delete", () => F.deleteDoc(d.ref).catch(fail)));
})), () => {});

F.onSnapshot(col("idMarket"), s => $("x-idmarket").replaceChildren(...s.docs.map(d => {
  const x = d.data();
  return card(
    el("p", `${x.title} (₹${x.price}) | Seller: ${x.sellerTag} | Status: ${x.status}${x.buyerTag ? " | Buyer: " + x.buyerTag : ""}`),
    x.status === "escrow_pending" && btn("✅ Release Payment to Seller (3% Fee)", () => {
      const sellerGet = Math.floor(Number(x.price) * 0.97);
      const b = F.writeBatch(db);
      b.update(d.ref, { status: "sold" });
      b.update(F.doc(db, "users", x.sellerUid), { winBalance: F.increment(sellerGet), cashBalance: F.increment(sellerGet) });
      b.commit().then(() => alert(`₹${sellerGet} released to seller (3% escrow fee retained).`), fail);
    }),
    btn(x.boosted ? "Unboost" : "⚡ Boost Listing", () => F.updateDoc(d.ref, { boosted: !x.boosted }).catch(fail)),
    btn("Delete", () => confirm("Delete listing?") && F.deleteDoc(d.ref).catch(fail))
  );
})), () => {});

lists.forEach(n => F.onSnapshot(col(n), s => $("x-" + n).replaceChildren(
  el("h3", n.toUpperCase()),
  ...s.docs.map(d => {
    const x = d.data();
    const label = x.text
      ? `${x.tag || ""} ${x.match || ""} ${x.text} ${x.proof || ""} (${x.status || ""})`
      : x.type
        ? `${x.uid}: ${x.type} | ⭐ ${x.points || 0} | ₹ ${x.cash || 0} (${x.status || ""})`
        : (x.name || d.id);
    return card(
      el("p", label),
      n === "disputes" && btn("Mark Resolved", () => F.updateDoc(d.ref, { status: "resolved" }).catch(fail)),
      btn("Delete", () => confirm("Delete entry?") && F.deleteDoc(d.ref).catch(fail))
    );
  })
), fail));

F.onSnapshot(col("shopItems"), s => $("x-shop").replaceChildren(...s.docs.map(d => {
  const x = d.data();
  return card(
    el("p", `${d.id}: ${x.name} (${x.slot}) — ⭐ ${x.price}`),
    btn("Delete", () => confirm("Delete item?") && F.deleteDoc(d.ref).catch(fail))
  );
})), fail);
