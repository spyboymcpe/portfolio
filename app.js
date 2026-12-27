import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import * as A from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import * as F from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
const app = initializeApp({ apiKey: "AIzaSyCglQVgvqo_YZ35hIGmEvK1cVxHrY9tCOw", authDomain: "tournament-37ae2.firebaseapp.com", projectId: "tournament-37ae2", appId: "1:330551232132:web:5ba611aa159b4f7352a4d1" });
export const auth = A.getAuth(app), db = F.getFirestore(app);
export { A, F };
export const $ = id => document.getElementById(id);
export function el(tag, text, props = {}) { const n = document.createElement(tag); if (text != null) n.textContent = text; return Object.assign(n, props); }
export const add = (parent, ...kids) => { parent.append(...kids.filter(Boolean)); return parent; };
export const btn = (text, onclick) => el("button", text, { onclick });
export const input = (placeholder, type = "text") => el("input", null, { placeholder, type, maxLength: 300 });
export const fail = e => alert("Error: " + (e.code || e.message));
export const login = () => A.signInWithPopup(auth, new A.GoogleAuthProvider()).catch(fail);
export const link = (text, url) => /^https:\/\//.test(url || "") ? el("a", text, { href: url, target: "_blank", rel: "noopener" }) : null;
export function tabs(names) {
  names.forEach(([id, label], i) => {
    $(id).hidden = i > 0;
    const b = btn(label, () => { names.forEach(([x]) => $(x).hidden = x !== id); [...$("nav").children].forEach(c => c.classList.toggle("on", c === b)); });
    if (!i) b.className = "on";
    $("nav").append(b);
  });
}
const css = el("style", `
@import url('https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;700&display=swap');
body{margin:auto;max-width:560px;padding:16px;background:radial-gradient(circle at top,#3b1d7a,#0b0820 60%) fixed;color:#f4f2ff;font-family:'Chakra Petch',sans-serif}
header{display:flex;align-items:center;gap:12px;padding:16px;border-radius:18px;background:linear-gradient(120deg,#ff3d81,#7b2ff7 55%,#00c2ff)}
header b{background:#ffd23f;color:#141033;border-radius:14px;padding:14px;font-size:1.5rem}
h1{font-size:1.4rem;margin:0}
#nav{display:flex;gap:6px;overflow-x:auto;position:sticky;top:0;padding:10px 0;background:#0b0820}
.card{background:#1b1440;border:1px solid #4b39a8;border-radius:16px;padding:14px;margin:14px 0}
.card img{width:100%;border-radius:10px}
input,textarea,button{font:inherit;box-sizing:border-box;border:0;border-radius:10px;padding:11px;margin:4px 4px 4px 0}
input,textarea{width:100%;background:#fff;color:#141033}
button{background:#2d2266;color:#fff;font-weight:700;white-space:nowrap}
button.on,.go{background:#ffd23f;color:#141033}
a{color:#00e5c0;display:inline-block;margin-right:12px}
.row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;border-top:1px solid #3a2d80;padding:8px 0}
.row span{flex:1}
.room{white-space:pre-line;border:2px dashed #00e5c0;border-radius:10px;padding:10px}
body{background:radial-gradient(circle at 10% 0,#2a1b6b,transparent 55%),radial-gradient(circle at 100% 35%,#064e63,transparent 50%),#07061a;background-attachment:fixed;line-height:1.5}
header{box-shadow:0 8px 30px #7b2ff766}
header img{width:68px;height:68px;border-radius:50%;object-fit:cover;border:3px solid #ffd23f}
.card{background:linear-gradient(160deg,#1d1748,#110d2c);box-shadow:0 8px 24px #0006}
.go,button.on{background:linear-gradient(90deg,#ffd23f,#ff8a3d)}
#nav button{flex:1}
img.av,.card img.av{width:46px;height:46px;border-radius:50%;object-fit:cover;border:2px solid #00e5c0}
.tag{background:#00e5c0;color:#062b25;border-radius:20px;padding:0 10px;font-size:.8rem;font-weight:700}
select{font:inherit;padding:10px;border-radius:10px}
.card{transition:transform .2s,box-shadow .2s}.card:hover{transform:translateY(-3px);box-shadow:0 0 20px #7b4dff99}
.gold,.rainbow{background:linear-gradient(90deg,#b8860b,#fff3a0,#ffd700,#b8860b);background-size:200%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:fx 3s linear infinite}
.rainbow{background-image:linear-gradient(90deg,red,orange,yellow,lime,cyan,violet,red)}
@keyframes fx{to{background-position:200%}}
.ring{width:60px;height:60px;border-radius:50%;display:grid;place-items:center;border:4px solid #555;font-size:1.6rem}
.neon,img.av.neon{border-color:#0ff;box-shadow:0 0 14px #0ff}.fire,img.av.fire{border-color:#ff5a1f;box-shadow:0 0 14px #ff5a1f}
.fx-1{color:#00f3ff;text-shadow:0 0 10px #00f3ff}
.fx-2{color:#ff3d81;text-shadow:0 0 10px #ff3d81}
.fx-3{color:#ffd23f;text-shadow:0 0 10px #ffd23f}
.fx-4{color:#a855f7;text-shadow:0 0 10px #a855f7}
.frame-1{border-color:#00f3ff;box-shadow:0 0 12px #00f3ff}
.frame-2{border-color:#ff3d81;box-shadow:0 0 12px #ff3d81}
.frame-3{border-color:#ffd23f;box-shadow:0 0 12px #ffd23f}
.frame-4{border-color:#22c55e;box-shadow:0 0 12px #22c55e}`);
document.head.append(css);
export const face = u => u?.photo ? el("img", null, { src: u.photo, className: "av " + (u.frame || ""), alt: "" }) : el("span", "👤");
export const badge = text => text ? el("span", text, { className: "tag" }) : null;
export async function shrink(file, max) {
  const img = await createImageBitmap(file), k = Math.min(1, max / Math.max(img.width, img.height));
  const c = el("canvas", null, { width: img.width * k, height: img.height * k });
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.7);
}
export function buildCosmeticsCatalog(total = 3050) {
  const styles = ["gold", "rainbow", "fx-1", "fx-2", "fx-3", "fx-4"];
  const frames = ["neon", "fire", "frame-1", "frame-2", "frame-3", "frame-4"];
  const themes = ["Cyber", "Royal", "Phantom", "Solar", "Void", "Pulse", "Nova", "Apex", "Drift", "Eclipse"];
  const items = [];
  for (let i = 1; i <= total; i++) {
    const isFrame = i % 2 === 0;
    const slot = isFrame ? "frame" : "fx";
    const cssClass = isFrame ? frames[i % frames.length] : styles[i % styles.length];
    const theme = themes[i % themes.length];
    const tier = i <= 500 ? "Starter" : i <= 1500 ? "Pro" : i <= 2500 ? "Elite" : "Mythic";
    const price = isFrame ? 25 + (i % 75) : 40 + (i % 120);
    items.push({ id: `cos-${i}`, name: `${theme} ${isFrame ? "Frame" : "Name"} #${i}`, tier, slot, cssClass, price });
  }
  return items;
}
