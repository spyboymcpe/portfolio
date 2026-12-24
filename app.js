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
.room{white-space:pre-line;border:2px dashed #00e5c0;border-radius:10px;padding:10px}`);
document.head.append(css);
