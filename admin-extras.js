import { db, F, $, el, add, btn, input, fail } from "./app.js?v=7";
const col = n => F.collection(db, n);
const card = (...k) => add(el("div", null, { className: "card" }), ...k);
const notice = input("সবার জন্য notice"), f = ["Pack-এর নাম", "Category", "Version", "Download link (https://)"].map(p => input(p));
const vip = el("input", null, { type: "checkbox" });
const lists = ["notices", "packs", "vault", "guilds", "disputes"];
$("x").append(card(el("h3", "📢 Notice"), notice, btn("পাঠান", () => F.addDoc(col("notices"), { text: notice.value }).then(() => notice.value = "", fail))),
  card(el("h3", "Mod / Vault pack"), ...f, add(el("label", "VIP Vault-এ রাখুন "), vip), btn("Add", () => {
    const [name, cat, ver, url] = f.map(i => i.value.trim());
    F.addDoc(col(vip.checked ? "vault" : "packs"), { name, cat, ver, url }).then(() => f.forEach(i => i.value = ""), fail);
  })), ...lists.map(n => el("div", null, { id: "x-" + n })));
lists.forEach(n => F.onSnapshot(col(n), s => $("x-" + n).replaceChildren(el("h3", n), ...s.docs.map(d => {
  const x = d.data();
  return card(el("p", x.text ? `${x.tag || ""} ${x.match || ""} ${x.text} ${x.proof || ""} ${x.status || ""}` : x.name),
    n === "disputes" && btn("Resolved", () => F.updateDoc(d.ref, { status: "resolved" }).catch(fail)),
    btn("Delete", () => confirm("Delete?") && F.deleteDoc(d.ref).catch(fail)));
})), fail));
