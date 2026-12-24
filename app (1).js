import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import * as A from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import * as F from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = initializeApp({
  apiKey: "AIzaSyCglQVgvqo_YZ35hIGmEvK1cVxHrY9tCOw",
  authDomain: "tournament-37ae2.firebaseapp.com",
  projectId: "tournament-37ae2",
  appId: "1:330551232132:web:5ba611aa159b4f7352a4d1"
});
export const auth = A.getAuth(app);
export const db = F.getFirestore(app);
export { A, F };

const css = document.createElement("style");
css.textContent = `
@import url('https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;700&display=swap');
body{background:#141033;color:#f4f2ff;font-family:'Chakra Petch',sans-serif;max-width:520px;margin:auto;padding:24px 16px}
h1{font-size:2rem;border-bottom:4px solid #ffb02e;padding-bottom:8px}
section{background:#221c4d;border-radius:12px;padding:16px;margin:20px 0}
h2,h3,p{margin:6px 0}
input,button,textarea{font:inherit;padding:12px;border-radius:8px;border:0;margin:4px 4px 4px 0}
input,textarea{width:100%;box-sizing:border-box;background:#fff;color:#141033}
button{background:#ffb02e;color:#141033;font-weight:700}
.row{display:flex;flex-wrap:wrap;align-items:center;gap:6px;border-top:1px solid #443b80;padding:8px 0}
.row span{flex:1}
.row button{padding:6px 10px;margin:0}
.me{color:#5ef2c2}
.room{white-space:pre-line;border:2px dashed #5ef2c2;border-radius:8px;padding:12px;margin:8px 0}
img{display:block;width:220px;max-width:100%;margin:10px auto;border-radius:8px}`;
document.head.append(css);

export function el(tag, text, props = {}) {
  const node = document.createElement(tag);
  if (text != null) node.textContent = text;
  return Object.assign(node, props);
}
export const fail = e => alert("Error: " + (e.code || e.message));
const icon = game => /mine/i.test(game) ? "⛏️" : /fire|ff/i.test(game) ? "🔥" : "🎮";
let stops = [];

export function watch(box, build, onAll) {
  const q = F.query(F.collection(db, "tournaments"), F.orderBy("createdAt", "desc"));
  F.onSnapshot(q, snap => {
    stops.forEach(stop => stop());
    stops = [];
    box.replaceChildren();
    const all = new Map();
    if (snap.empty) { box.append(el("p", "अभी कोई tournament नहीं है।")); onAll?.([]); }
    snap.forEach(d => {
      const t = d.data();
      const card = el("section"), title = el("h3", "Players"), list = el("div");
      card.append(el("h2", `${icon(t.game)} ${t.name}`), el("p", `${t.game}, ${t.date}`), el("p", t.details));
      box.append(card);
      const hooks = build(card, d.id, t, stop => stops.push(stop));
      card.append(title, list);
      stops.push(F.onSnapshot(F.collection(db, "tournaments", d.id, "players"), { includeMetadataChanges: true }, ps => {
        const players = ps.docs.map(p => ({ id: p.id, pending: p.metadata.hasPendingWrites, ...p.data() }))
          .sort((a, b) => b.points - a.points);
        title.textContent = `Players joined: ${players.length}${t.max ? " / " + t.max : ""}`;
        list.replaceChildren(...players.map((p, i) => {
          const row = el("div", null, { className: "row" });
          if (p.id === auth.currentUser?.uid) row.classList.add("me");
          row.append(el("span", `${i + 1}. ${p.tag}`), el("b", `${p.points} pts`));
          hooks.row?.(row, p);
          return row;
        }));
        hooks.list?.(players);
        all.set(d.id, players);
        onAll?.([...all.values()].flat());
      }, fail));
    });
  }, fail);
}
