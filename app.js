import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import * as A from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import * as F from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const app = initializeApp({
  apiKey: "AIzaSyCglQVgvqo_YZ35hIGmEvK1cVxHrY9tCOw",
  authDomain: "tournament-37ae2.firebaseapp.com",
  projectId: "tournament-37ae2",
  appId: "1:330551232132:web:5ba611aa159b4f7352a4d1"
});

export const auth = A.getAuth(app), db = F.getFirestore(app);
export { A, F };
export const $ = id => document.getElementById(id);
export function el(tag, text, props = {}) {
  const n = document.createElement(tag);
  if (text != null) n.textContent = text;
  return Object.assign(n, props);
}
export const add = (parent, ...kids) => { parent.append(...kids.filter(Boolean)); return parent; };
export const btn = (text, onclick) => el("button", text, { type: "button", onclick });
export const input = (placeholder, type = "text") => el("input", "", { placeholder, type, maxLength: 300 });
export const fail = e => alert("Error: " + (e?.code || e?.message || e));
export const login = () => A.signInWithPopup(auth, new A.GoogleAuthProvider()).catch(fail);
export const link = (text, url) => /^https:\/\//.test(url || "") ? el("a", text, { href: url, target: "_blank", rel: "noopener" }) : null;

export function tabs(names) {
  names.forEach(([id, label], i) => {
    const sec = $(id);
    if (sec) sec.hidden = i > 0;
    const b = btn(label, () => {
      names.forEach(([x]) => { const t = $(x); if (t) t.hidden = x !== id; });
      [...$("nav").children].forEach(c => c.classList.toggle("on", c === b));
    });
    if (!i) b.className = "on";
    $("nav").append(b);
  });
}

const css = el("style", `
@import url('https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;700&display=swap');
body{margin:auto;max-width:580px;padding:16px;background:radial-gradient(circle at 10% 0,#2a1b6b,transparent 55%),radial-gradient(circle at 100% 35%,#064e63,transparent 50%),#07061a;background-attachment:fixed;color:#f4f2ff;font-family:'Chakra Petch',sans-serif;line-height:1.5}
header{display:flex;align-items:center;gap:12px;padding:16px;border-radius:18px;background:linear-gradient(120deg,#ff3d81,#7b2ff7 55%,#00c2ff);background-size:200% 200%;animation:sbGlow 6s ease infinite;box-shadow:0 8px 30px #7b2ff766}
header b{background:#ffd23f;color:#141033;border-radius:14px;padding:14px;font-size:1.5rem;animation:sbPulse 2.4s ease-in-out infinite}
header img{width:68px;height:68px;border-radius:50%;object-fit:cover;border:3px solid #ffd23f;animation:sbWaveLogo 3.2s ease-in-out infinite}
h1{font-size:1.4rem;margin:0;background:linear-gradient(90deg,#fff,#ffd23f,#00e5c0,#fff);background-size:200% auto;-webkit-background-clip:text;-webkit-text-fill-color:transparent;animation:sbGlow 4s linear infinite}
@keyframes sbPulse{0%,100%{transform:scale(1);filter:drop-shadow(0 0 6px #ffd23f88)}50%{transform:scale(1.06);filter:drop-shadow(0 0 14px #00e5c0aa)}}
@keyframes sbWaveLogo{0%,100%{transform:translateY(0) rotate(0deg) scale(1);box-shadow:0 0 0 0 #ffd23f99}25%{transform:translateY(-3px) rotate(-6deg) scale(1.05)}50%{transform:translateY(0) rotate(6deg) scale(1.07);box-shadow:0 0 18px 3px #00e5c0aa}75%{transform:translateY(-2px) rotate(-4deg) scale(1.04)}}
@keyframes sbAvatarMotion{0%,100%{transform:translateY(0) rotate(0deg) scale(1)}20%{transform:translateY(-4px) rotate(-4deg) scale(1.04)}45%{transform:translateY(-1px) rotate(4deg) scale(1.06)}70%{transform:translateY(-3px) rotate(-2deg) scale(1.03)}}
@keyframes sbGlow{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}
#nav{display:flex;gap:6px;overflow-x:auto;position:sticky;top:0;z-index:10;padding:10px 0;background:#0b0820}
#nav button{flex:1}
.card{background:linear-gradient(160deg,#1d1748,#110d2c);border:1px solid #4b39a8;border-radius:16px;padding:14px;margin:14px 0;box-shadow:0 8px 24px #0006}
.card img{width:100%;border-radius:10px}
input,textarea,button,select{font:inherit;box-sizing:border-box;border:0;border-radius:10px;padding:11px;margin:4px 4px 4px 0}
input,textarea,select{width:100%;background:#fff;color:#141033}
button{background:#2d2266;color:#fff;font-weight:700;white-space:nowrap;cursor:pointer}
button.on,.go{background:linear-gradient(90deg,#ffd23f,#ff8a3d);color:#141033}
.danger{background:linear-gradient(90deg,#ff3d81,#d91b5c);color:#fff}
a{color:#00e5c0;display:inline-block;margin-right:12px}
.row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;border-top:1px solid #3a2d80;padding:8px 0}
.row span{flex:1}
.room{white-space:pre-line;border:2px dashed #00e5c0;border-radius:10px;padding:10px;margin:8px 0}
img.av,.card img.av{width:46px;height:46px;border-radius:50%;object-fit:cover;border:2px solid #00e5c0;animation:sbAvatarMotion 3.8s ease-in-out infinite}
.tag{background:#00e5c0;color:#062b25;border-radius:20px;padding:2px 10px;font-size:.8rem;font-weight:700}
.vip-tag{background:linear-gradient(90deg,#ffd23f,#ff8a3d);color:#141033;border-radius:20px;padding:2px 10px;font-size:.8rem;font-weight:700}
.stack{display:flex;flex-direction:column;gap:12px;margin:14px 0}
.slot-card{display:flex;align-items:center;gap:14px;background:linear-gradient(155deg,#251b5e,#120d30);border:2px solid #5943c2;border-radius:18px;padding:14px;cursor:pointer;transition:transform .15s,border-color .15s}
.slot-card:hover{transform:translateY(-2px);border-color:#ffd23f}
.slot-card img{width:68px;height:68px;object-fit:cover;border-radius:14px;border:2px solid #ffd23f;background:#0b0820;flex-shrink:0}
.slot-card .ico{width:68px;height:68px;display:flex;align-items:center;justify-content:center;font-size:2.2rem;background:#0b0820;border-radius:14px;border:2px solid #5943c2;flex-shrink:0}
.slot-meta{flex:1}
.slot-meta h3{margin:0;font-size:1.1rem;color:#ffd23f}
.slot-meta p{margin:3px 0 0;color:#d6d1ff;font-size:.9rem}
.pill{display:inline-block;background:#3a2d80;color:#00e5c0;padding:3px 10px;border-radius:12px;font-size:.8rem;margin-bottom:6px}
.qr-box{text-align:center;border:2px dashed #ffd23f;border-radius:14px;padding:12px;margin:10px 0;background:#0e0a26}
.qr-box img{max-width:240px;width:100%;border-radius:10px;margin:auto;display:block}
.profile-banner{height:84px;border-radius:14px;background:linear-gradient(120deg,#ff3d81,#7b2ff7 55%,#00c2ff);margin-bottom:-42px}
.profile-head{display:flex;align-items:flex-end;gap:12px;padding:0 10px}
.profile-av{width:84px;height:84px;border-radius:50%;object-fit:cover;border:4px solid #141033;background:#0b0820;display:flex;align-items:center;justify-content:center;font-size:2.2rem;flex-shrink:0;animation:sbAvatarMotion 3.2s ease-in-out infinite;box-shadow:0 0 18px #00e5c066}
.stats-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px}
.stat-box{background:#0e0a26;border:1px solid #3a2d80;border-radius:12px;padding:10px;text-align:center}
.stat-box b{display:block;font-size:1.1rem;color:#ffd23f}
.stat-box small{color:#c9c3ff}
.prof-chip{position:fixed;right:14px;bottom:16px;z-index:50;display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:999px;background:linear-gradient(120deg,#1d1748,#2d2266);border:2px solid #ffd23f;color:#fff;box-shadow:0 8px 24px #0009;cursor:pointer;font-weight:700;max-width:220px}
.prof-chip img{width:30px;height:30px;border-radius:50%;object-fit:cover;border:1.5px solid #00e5c0;flex-shrink:0;animation:sbWaveLogo 3.4s ease-in-out infinite}
.prof-chip .p-ico{width:30px;height:30px;border-radius:50%;background:#0b0820;display:flex;align-items:center;justify-content:center;font-size:1rem;flex-shrink:0}
.prof-chip span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.88rem}
.prof-modal{position:fixed;inset:0;z-index:60;background:#07061acc;backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:14px;overflow-y:auto}
.prof-modal[hidden]{display:none}
.prof-modal .card{width:100%;max-width:480px;max-height:88vh;overflow-y:auto;margin:auto;position:relative}
.prof-top{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
.site-footer{margin:24px 0 76px;padding:14px;border-radius:16px;background:linear-gradient(160deg,#151036,#0c0921);border:1px solid #3a2d80;font-size:.86rem;color:#c9c3ff;text-align:center}
.site-footer b{color:#ffd23f}
.bal-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0}
.bal-tile{display:flex;align-items:center;gap:10px;background:#0e0a26;border:1px solid #4b39a8;border-radius:14px;padding:12px}
.bal-ico{width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;font-size:1.3rem;background:#251b5e;border:1px solid #ffd23f;flex-shrink:0}
.bal-tile small{display:block;color:#c9c3ff;font-size:.76rem}
.bal-tile b{font-size:1.1rem;color:#00e5c0}
.mode-pill{display:inline-block;background:#261c5c;color:#ffd23f;border:1px solid #5943c2;border-radius:999px;padding:2px 10px;font-size:.78rem;margin-bottom:6px}
.timer-pill{display:inline-block;background:#ff3d81;color:#fff;padding:4px 12px;border-radius:999px;font-weight:700;font-size:.85rem;margin-bottom:8px}
.action-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
.vip-crown{border:2px solid #ffd23f;background:linear-gradient(145deg,#2c1e6e,#160f3d)}
.sub-tabs{display:flex;gap:6px;margin-bottom:10px}
.sub-tabs button{flex:1;padding:8px;font-size:.85rem}
.ss-thumb{max-height:220px;object-fit:contain;background:#080618;border:1px solid #4b39a8;margin:6px 0}
`);
document.head.append(css);

export const face = u => u?.photo ? el("img", "", { src: u.photo, className: "av", alt: "" }) : el("span", "👤");
export const badge = text => text ? el("span", text, { className: "tag" }) : null;
export async function shrink(file, max = 800) {
  const img = await createImageBitmap(file), k = Math.min(1, max / Math.max(img.width, img.height));
  const c = el("canvas", "", { width: img.width * k, height: img.height * k });
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.7);
}
