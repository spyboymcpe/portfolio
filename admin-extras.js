import { auth, db, F, $, el, add, btn, input, fail, shrink, seedDefaultMods, DEFAULT_MODS } from "./app.js?v=13";

const col = n => F.collection(db, n);
const card = (...k) => add(el("div", null, { className: "card" }), ...k);
const notice = input("Announcement notice for all players");
const f = [
  "Pack / Mod name",
  "Category (Mods / Shaders / Skins / Texture Packs / Clients / Worlds)",
  "Version",
  "Description",
  "Direct Download Link (https://)"
].map(p => input(p));
const modBanner = el("input", null, { type: "file", accept: "image/jpeg,image/png,image/webp" });
const vip = el("input", null, { type: "checkbox" });
const more = [
  "Author",
  "Screenshot links (https://, comma separated)",
  "Key features (separate with ;)"
].map(p => input(p));
more.forEach(i => i.maxLength = 2000);
const lists = ["notices", "packs", "vault", "guilds", "disputes", "walletTx"];

const vBrand = input("Brand (e.g. Google Play)");
const vTitle = input("Voucher Title (e.g. Google Play ₹30)");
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

async function logExtraAction(action, target, metadata = {}) {
  try {
    if (!window.CoreLayer?.createAuditPayload) return;
    const uid = auth.currentUser?.uid || "admin";
    const payload = await window.CoreLayer.createAuditPayload({ actorUid: uid, action, target, metadata });
    await F.addDoc(col("auditLogs"), payload);
  } catch {}
}

const isSafeUrl = u => window.CoreLayer?.isSafeHttpsUrl ? window.CoreLayer.isSafeHttpsUrl(u) : /^https:\/\//.test(u || "");

$("x").append(
  card(
    el("h3", "🎟️ Add Voucher / Redeem Code Store Item"),
    vBrand, vTitle, vPrice,
    btn("Add Voucher Package", () => {
      const price = Number(vPrice.value);
      if (!vTitle.value.trim() || !price || price < 1) {
        return window.PremiumUI?.toast?.("Enter a valid voucher title and price.", "error");
      }
      F.addDoc(col("voucherPacks"), {
        brand: vBrand.value.trim() || "Google Play",
        title: vTitle.value.trim(),
        price
      }).then(async docRef => {
        await logExtraAction("CREATE_VOUCHER_PACK", `voucherPacks/${docRef.id}`, { title: vTitle.value.trim(), price });
        vBrand.value = vTitle.value = vPrice.value = "";
        window.PremiumUI?.toast?.("Voucher package added to store.", "success");
      }, fail);
    }),
    el("div", null, { id: "x-vpacks" })
  ),

  card(
    el("h3", "✉️ Send Message to User Mailbox"),
    mailUid, mailSub, mailBody,
    btn("Send Mail", () => {
      const uid = mailUid.value.trim();
      if (!uid || !mailBody.value.trim()) {
        return window.PremiumUI?.toast?.("Enter both Receiver UID and message.", "error");
      }
      F.addDoc(F.collection(db, "users", uid, "mail"), {
        subject: mailSub.value.trim() || "SpyBoy Admin",
        body: mailBody.value.trim(),
        createdAt: F.serverTimestamp()
      }).then(async () => {
        await logExtraAction("SEND_USER_MAIL", `users/${uid}/mail`, { subject: mailSub.value.trim() });
        mailUid.value = mailSub.value = mailBody.value = "";
        window.PremiumUI?.toast?.("Mail sent to player inbox.", "success");
      }, fail);
    })
  ),

  card(el("h3", "🆔 ID Selling / Escrow Control (4.5% Fee)"), el("div", null, { id: "x-idmarket" })),

  card(
    el("h3", "📢 Global Announcement Notice"),
    notice,
    btn("Publish Notice", () => {
      if (!notice.value.trim()) return;
      F.addDoc(col("notices"), { text: notice.value.trim(), createdAt: F.serverTimestamp() }).then(async () => {
        await logExtraAction("PUBLISH_NOTICE", "notices", { text: notice.value.trim() });
        notice.value = "";
        window.PremiumUI?.toast?.("Announcement published.", "success");
      }, fail);
    })
  ),

  card(
    el("h3", "🎁 Admin Gift Engine (Win / Deposit / Points)"),
    giftUid, giftPoints, giftWin, giftDep, giftNote,
    btn("Send Gift", async () => {
      const uid = giftUid.value.trim();
      const pts = Math.trunc(Number(giftPoints.value) || 0);
      const win = Math.round((Number(giftWin.value) || 0) * 100) / 100;
      const dep = Math.round((Number(giftDep.value) || 0) * 100) / 100;
      if (!uid || (!pts && !win && !dep)) {
        return window.PremiumUI?.toast?.("Enter Receiver UID and at least one gift amount.", "error");
      }
      try {
        await F.updateDoc(F.doc(db, "users", uid), {
          points: F.increment(pts),
          winBalance: F.increment(win),
          depositBalance: F.increment(dep),
          cashBalance: F.increment(Math.round((win + dep) * 100) / 100)
        });
        await F.addDoc(col("walletTx"), {
          uid,
          type: "admin_gift",
          points: pts,
          cash: Math.round((win + dep) * 100) / 100,
          note: giftNote.value.trim() || "Admin Gift",
          status: "completed",
          createdAt: F.serverTimestamp()
        });
        await logExtraAction("ADMIN_GIFT", `users/${uid}`, { pts, win, dep });
        giftUid.value = giftPoints.value = giftWin.value = giftDep.value = giftNote.value = "";
        window.PremiumUI?.toast?.("Gift credited to player account.", "success");
      } catch (e) { fail(e); }
    })
  ),

  card(
    el("h3", "🧩 Mod / Skin / Vault Pack (Banner + Direct Link)"),
    ...f,
    el("p", "Banner Photo (JPEG/PNG/WebP):"),
    modBanner,
    ...more,
    add(el("label", "Add to VIP Vault "), vip),
    btn("Add Mod / Pack", async () => {
      const [name, cat, ver, desc, url] = f.map(i => i.value.trim());
      if (!name || !isSafeUrl(url)) {
        return window.PremiumUI?.toast?.("Enter a valid pack name and public https:// download link.", "error");
      }
      try {
        const photo = modBanner.files[0] ? await shrink(modBanner.files[0], 700) : "";
        const screenshots = more[1].value.split(",").map(s => s.trim()).filter(isSafeUrl);
        const features = more[2].value.split(";").map(s => s.trim()).filter(Boolean);
        const targetCol = vip.checked ? "vault" : "packs";
        const docRef = await F.addDoc(col(targetCol), {
          name, cat, ver, desc, url, photo,
          author: more[0].value.trim(),
          screenshots,
          features,
          createdAt: F.serverTimestamp()
        });
        await logExtraAction("CREATE_PACK", `${targetCol}/${docRef.id}`, { name, cat });
        more.forEach(i => i.value = "");
        f.forEach(i => i.value = "");
        modBanner.value = "";
        window.PremiumUI?.toast?.("Pack published successfully.", "success");
      } catch (e) { fail(e); }
    }),
    btn(`⚡ Seed ${DEFAULT_MODS.length} Default Mods & Packs`, async () => {
      if (!confirm(`Add ${DEFAULT_MODS.length} default Mods, Shaders, Skins, Texture Packs, Clients and Worlds to the database?`)) return;
      try {
        await seedDefaultMods(db, DEFAULT_MODS);
        await logExtraAction("SEED_DEFAULT_MODS", "packs", { count: DEFAULT_MODS.length });
        window.PremiumUI?.toast?.(`All ${DEFAULT_MODS.length} default mods and packs saved.`, "success");
      } catch (e) { fail(e); }
    })
  ),

  card(
    el("h3", "🛡️ Clan / Guild Control"),
    guildName, guildTag,
    btn("Add Clan", () => {
      const tag = guildTag.value.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
      const name = guildName.value.trim();
      if (tag.length < 2 || tag.length > 5 || !name) {
        return window.PremiumUI?.toast?.("Enter a clan name and 2-5 character alphanumeric tag.", "error");
      }
      F.setDoc(F.doc(db, "guilds", tag), { name, owner: "admin", createdAt: F.serverTimestamp() }).then(async () => {
        await logExtraAction("CREATE_GUILD", `guilds/${tag}`, { name });
        guildName.value = guildTag.value = "";
        window.PremiumUI?.toast?.("Clan created.", "success");
      }, fail);
    })
  ),

  card(
    el("h3", "✨ Shop Item Control"),
    shopId, shopName, shopSlot, shopPrice,
    btn("Add Shop Item", () => {
      const id = shopId.value.trim().toLowerCase().replace(/[^a-z0-9-_]/g, "");
      const name = shopName.value.trim();
      const slot = shopSlot.value.trim() === "frame" ? "frame" : "fx";
      const price = Math.max(0, Number(shopPrice.value) || 0);
      if (!id || !name) {
        return window.PremiumUI?.toast?.("Enter a valid Item ID and name.", "error");
      }
      F.setDoc(F.doc(db, "shopItems", id), { name, slot, price }).then(async () => {
        await logExtraAction("CREATE_SHOP_ITEM", `shopItems/${id}`, { name, slot, price });
        shopId.value = shopName.value = shopSlot.value = shopPrice.value = "";
        window.PremiumUI?.toast?.("Shop item saved.", "success");
      }, fail);
    }),
    el("div", null, { id: "x-shop" })
  ),

  ...lists.map(n => el("div", null, { id: "x-" + n }))
);

F.onSnapshot(F.query(col("voucherPacks"), F.limit(50)), s => $("x-vpacks").replaceChildren(...s.docs.map(d => {
  const x = d.data();
  return card(el("p", `${x.brand}: ${x.title} — ₹${x.price}`), btn("Delete", () => F.deleteDoc(d.ref).catch(fail)));
})), () => {});

F.onSnapshot(F.query(col("idMarket"), F.limit(50)), s => $("x-idmarket").replaceChildren(...s.docs.map(d => {
  const x = d.data();
  const price = Number(x.price) || 0;
  const fee = Math.round(price * ESCROW_FEE_RATE * 100) / 100;
  const sellerGet = Math.round((price - fee) * 100) / 100;

  const releaseBtn = x.status === "escrow_pending" && btn(`✅ Hold to Release ₹${sellerGet}`, null);
  if (releaseBtn && window.PremiumUI?.bindHoldConfirm) {
    window.PremiumUI.bindHoldConfirm(releaseBtn, {
      label: `✅ Hold to Release ₹${sellerGet} (4.5% Fee: ₹${fee})`,
      onConfirm: async () => {
        const b = F.writeBatch(db);
        b.update(d.ref, { status: "sold", escrowFee: fee, sellerPayout: sellerGet, releasedAt: F.serverTimestamp() });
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
        await b.commit();
        await logExtraAction("RELEASE_ESCROW", `idMarket/${d.id}`, { sellerUid: x.sellerUid, sellerGet, fee });
        window.PremiumUI?.toast?.(`Released ₹${sellerGet} to seller (4.5% fee ₹${fee} retained).`, "success");
      }
    });
  }

  return card(
    el("p", `${x.title} (₹${price}) | Seller: ${x.sellerTag} | Status: ${x.status}${x.buyerTag ? " | Buyer: " + x.buyerTag : ""}`),
    releaseBtn,
    btn(x.boosted ? "Unboost" : "⚡ Boost Ad", () => F.updateDoc(d.ref, { boosted: !x.boosted }).catch(fail)),
    btn("Delete", () => confirm("Delete listing?") && F.deleteDoc(d.ref).catch(fail))
  );
})), () => {});

lists.forEach(n => F.onSnapshot(F.query(col(n), F.limit(40)), s => $("x-" + n).replaceChildren(el("h3", n), ...s.docs.map(d => {
  const x = d.data();
  const label = x.text
    ? `${x.tag || ""} ${x.match || ""} ${x.text} ${x.proof || ""} ${x.status || ""}`
    : x.type
      ? `${x.uid}: ${x.type} | ⭐ ${x.points || 0} | ₹ ${x.cash || 0} (${x.status || ""})`
      : (x.name || d.id);
  return card(
    el("p", label),
    n === "disputes" && btn("Mark Resolved", () => F.updateDoc(d.ref, { status: "resolved" }).catch(fail)),
    btn("Delete", () => confirm("Delete item?") && F.deleteDoc(d.ref).catch(fail))
  );
})), fail));

F.onSnapshot(F.query(col("shopItems"), F.limit(50)), s => $("x-shop").replaceChildren(...s.docs.map(d => {
  const x = d.data();
  return card(
    el("p", `${d.id}: ${x.name} (${x.slot}) — ⭐ ${x.price}`),
    btn("Delete", () => confirm("Delete item?") && F.deleteDoc(d.ref).catch(fail))
  );
})), fail);
