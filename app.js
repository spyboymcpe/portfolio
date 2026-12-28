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
export const btn = (text, onclick, cls = "") => el("button", text, { onclick, className: cls });
export const input = (placeholder, type = "text") => el("input", null, { placeholder, type, maxLength: 300 });
export const fail = e => alert("Error: " + (e.code || e.message));
export const login = () => A.signInWithPopup(auth, new A.GoogleAuthProvider()).catch(fail);
export const link = (text, url) => /^https:\/\//.test(url || "") ? el("a", text, { href: url, target: "_blank", rel: "noopener", className: "dl-link" }) : null;

export function tabs(names) {
  names.forEach(([id, label], i) => {
    const target = $(id);
    if (!target) return;
    target.hidden = i > 0;
    const b = btn(label, () => {
      names.forEach(([x]) => { if ($(x)) $(x).hidden = x !== id; });
      [...$("nav").children].forEach(c => c.classList.toggle("on", c === b));
    });
    if (!i) b.className = "on";
    $("nav").append(b);
  });
}

const css = el("style", `
@import url('https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;600;700&family=Rajdhani:wght@600;700&display=swap');

:root {
  --bg-deep: #05050f;
  --bg-panel: rgba(16, 14, 38, 0.86);
  --bg-card: linear-gradient(155deg, rgba(26, 21, 64, 0.94), rgba(10, 9, 28, 0.98));
  --border-glow: rgba(123, 77, 255, 0.45);
  --neon-cyan: #00f3ff;
  --neon-pink: #ff2a7a;
  --neon-gold: #ffd23f;
  --neon-green: #00e5a8;
  --text-main: #f4f3ff;
  --text-dim: #a6a2cc;
}

* { box-sizing: border-box; }

body {
  margin: 0 auto;
  max-width: 600px;
  padding: 14px 14px 48px;
  background:
    radial-gradient(circle at 12% 0%, rgba(123, 47, 247, 0.28), transparent 48%),
    radial-gradient(circle at 92% 28%, rgba(0, 243, 255, 0.16), transparent 46%),
    radial-gradient(circle at 50% 100%, rgba(255, 42, 122, 0.14), transparent 52%),
    var(--bg-deep);
  background-attachment: fixed;
  color: var(--text-main);
  font-family: 'Chakra Petch', sans-serif;
  line-height: 1.5;
  overflow-x: hidden;
}

/* Header HUD */
header {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 16px 18px;
  border-radius: 18px;
  background: linear-gradient(125deg, #ff2a7a 0%, #6d28d9 52%, #0284c7 100%);
  border: 1px solid rgba(255, 255, 255, 0.22);
  box-shadow: 0 10px 34px rgba(109, 40, 217, 0.48), inset 0 1px 0 rgba(255,255,255,0.3);
  position: relative;
  overflow: hidden;
}
header::after {
  content: "";
  position: absolute;
  inset: 0;
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.12), transparent);
  pointer-events: none;
}
header b {
  background: var(--neon-gold);
  color: #0e0a24;
  border-radius: 14px;
  padding: 12px 15px;
  font-size: 1.45rem;
  font-weight: 700;
  box-shadow: 0 4px 14px rgba(0,0,0,0.35);
}
header img {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid var(--neon-gold);
  box-shadow: 0 0 16px rgba(255, 210, 63, 0.6);
}
h1 {
  font-family: 'Rajdhani', 'Chakra Petch', sans-serif;
  font-size: 1.55rem;
  font-weight: 700;
  letter-spacing: 0.6px;
  margin: 0;
  text-transform: uppercase;
  text-shadow: 0 2px 10px rgba(0,0,0,0.45);
}
h2 { font-size: 1.22rem; margin: 4px 0 8px; letter-spacing: 0.3px; }
h3 { font-size: 1.06rem; margin: 4px 0 8px; color: #fff; }
p { margin: 6px 0; color: #e2e0f7; }

/* Sticky Navigation Bar */
#nav {
  display: flex;
  gap: 7px;
  overflow-x: auto;
  position: sticky;
  top: 0;
  padding: 10px 4px;
  margin: 6px -4px;
  background: rgba(5, 5, 15, 0.92);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(123, 77, 255, 0.25);
  z-index: 20;
  scrollbar-width: none;
}
#nav::-webkit-scrollbar { display: none; }
#nav button {
  flex: 0 0 auto;
  padding: 9px 14px;
  border-radius: 11px;
  background: rgba(29, 23, 72, 0.85);
  border: 1px solid rgba(123, 77, 255, 0.32);
  color: var(--text-dim);
  font-size: 0.88rem;
  transition: all 0.18s ease;
}
#nav button:hover {
  border-color: var(--neon-cyan);
  color: #fff;
}
#nav button.on {
  background: linear-gradient(95deg, var(--neon-gold), #ff7b29);
  color: #0c0920;
  border-color: transparent;
  box-shadow: 0 0 16px rgba(255, 210, 63, 0.45);
}

/* Glassmorphism Cards */
.card {
  background: var(--bg-card);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid var(--border-glow);
  border-radius: 16px;
  padding: 15px;
  margin: 13px 0;
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.52), inset 0 1px 0 rgba(255, 255, 255, 0.08);
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
}
.card:hover {
  transform: translateY(-2px);
  border-color: rgba(0, 243, 255, 0.55);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.6), 0 0 18px rgba(123, 77, 255, 0.3);
}
.card img {
  width: 100%;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.1);
  display: block;
  margin-bottom: 10px;
}

/* SMP Spotlight Card */
.smp-spotlight {
  background: linear-gradient(135deg, rgba(6, 78, 59, 0.88), rgba(15, 23, 66, 0.95));
  border: 1px solid var(--neon-green);
  box-shadow: 0 0 22px rgba(0, 229, 168, 0.25);
  position: relative;
}

/* Mailbox Drawer & Bar */
.mail-trigger {
  background: linear-gradient(95deg, rgba(255, 210, 63, 0.16), rgba(255, 42, 122, 0.18));
  border: 1px solid var(--neon-gold);
  color: #fff;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
}
.mail-drawer {
  border: 1px solid var(--neon-cyan);
  background: rgba(11, 10, 32, 0.97);
  box-shadow: 0 14px 36px rgba(0, 243, 255, 0.2);
}

/* Inputs & Buttons */
input, textarea, select, button {
  font: inherit;
  border-radius: 11px;
  padding: 11px 13px;
  margin: 4px 5px 4px 0;
}
input, textarea, select {
  width: 100%;
  background: rgba(244, 243, 255, 0.96);
  color: #0f0c29;
  border: 1px solid transparent;
  outline: none;
}
input:focus, textarea:focus, select:focus {
  border-color: var(--neon-cyan);
  box-shadow: 0 0 0 3px rgba(0, 243, 255, 0.25);
}
button {
  background: linear-gradient(145deg, #2b2166, #1e164d);
  color: #fff;
  border: 1px solid rgba(123, 77, 255, 0.45);
  font-weight: 700;
  white-space: nowrap;
  cursor: pointer;
  transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
}
button:hover {
  border-color: var(--neon-cyan);
  box-shadow: 0 0 12px rgba(0, 243, 255, 0.35);
}
button:active { transform: scale(0.97); }
.go {
  background: linear-gradient(95deg, var(--neon-gold), #ff842b);
  color: #0c0920;
  border: none;
  box-shadow: 0 4px 16px rgba(255, 165, 43, 0.4);
}
.dl-link {
  display: inline-block;
  padding: 9px 15px;
  margin-top: 6px;
  border-radius: 10px;
  background: linear-gradient(95deg, #00e5a8, #00b8d4);
  color: #041d1a;
  font-weight: 700;
  text-decoration: none;
  box-shadow: 0 4px 14px rgba(0, 229, 168, 0.3);
}
a { color: var(--neon-cyan); }

/* Category Hub Grid */
.cat-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 8px;
  margin: 10px 0 12px;
}
.cat-btn {
  padding: 13px 10px;
  text-align: center;
  border: 1px solid rgba(123, 77, 255, 0.4);
  background: rgba(22, 17, 56, 0.9);
  border-radius: 13px;
  font-size: 0.92rem;
  margin: 0;
}
.cat-btn.active {
  border-color: var(--neon-cyan);
  background: linear-gradient(135deg, rgba(0, 243, 255, 0.2), rgba(123, 47, 247, 0.42));
  box-shadow: 0 0 16px rgba(0, 243, 255, 0.3);
  color: #fff;
}

.chip-bar {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding-bottom: 4px;
  scrollbar-width: none;
}
.chip-bar::-webkit-scrollbar { display: none; }
.chip-bar button { padding: 7px 12px; font-size: 0.82rem; }
.chip-bar button.active {
  background: var(--neon-cyan);
  color: #061326;
  border-color: var(--neon-cyan);
}

/* Rows, Tags & Room Box */
.row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  border-top: 1px solid rgba(123, 77, 255, 0.24);
  padding: 9px 0;
}
.row:first-child { border-top: 0; }
.row span { flex: 1; min-width: 140px; }
.room {
  white-space: pre-line;
  border: 1.5px dashed var(--neon-green);
  background: rgba(0, 229, 168, 0.08);
  border-radius: 12px;
  padding: 11px;
  margin: 8px 0;
}
img.av, .card img.av {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--neon-cyan);
  margin: 0;
}
.tag {
  display: inline-block;
  background: rgba(0, 229, 168, 0.18);
  color: var(--neon-green);
  border: 1px solid rgba(0, 229, 168, 0.45);
  border-radius: 20px;
  padding: 2px 10px;
  font-size: 0.78rem;
  font-weight: 700;
  margin-right: 6px;
}

/* Cosmetics FX & Frames */
.gold, .rainbow {
  background: linear-gradient(90deg, #b8860b, #fff3a0, #ffd700, #b8860b);
  background-size: 200%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: fx 3s linear infinite;
}
.rainbow { background-image: linear-gradient(90deg, #ff3d81, #ff9e00, #ffe600, #00e5a8, #00f3ff, #a855f7, #ff3d81); }
@keyframes fx { to { background-position: 200%; } }
.ring {
  width: 62px;
  height: 62px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  border: 4px solid #555;
  font-size: 1.6rem;
  margin: 8px 0;
}
.neon, img.av.neon { border-color: #00f3ff; box-shadow: 0 0 14px #00f3ff; }
.fire, img.av.fire { border-color: #ff5a1f; box-shadow: 0 0 14px #ff5a1f; }
.fx-1 { color: #00f3ff; text-shadow: 0 0 10px #00f3ff; }
.fx-2 { color: #ff3d81; text-shadow: 0 0 10px #ff3d81; }
.fx-3 { color: #ffd23f; text-shadow: 0 0 10px #ffd23f; }
.fx-4 { color: #a855f7; text-shadow: 0 0 10px #a855f7; }
.frame-1 { border-color: #00f3ff; box-shadow: 0 0 12px #00f3ff; }
.frame-2 { border-color: #ff3d81; box-shadow: 0 0 12px #ff3d81; }
.frame-3 { border-color: #ffd23f; box-shadow: 0 0 12px #ffd23f; }
.frame-4 { border-color: #22c55e; box-shadow: 0 0 12px #22c55e; }
`);
document.head.append(css);

export const face = u => u?.photo ? el("img", null, { src: u.photo, className: "av " + (u.frame || ""), alt: "" }) : el("span", "👤");
export const badge = text => text ? el("span", text, { className: "tag" }) : null;

export async function shrink(file, max) {
  const img = await createImageBitmap(file), k = Math.min(1, max / Math.max(img.width, img.height));
  const c = el("canvas", null, { width: img.width * k, height: img.height * k });
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.72);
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
    const cost = isFrame ? 25 + (i % 75) : 40 + (i % 120);
    items.push({ id: `cos-${i}`, name: `${theme} ${isFrame ? "Frame" : "Name"} #${i}`, tier, slot, cssClass, points: cost });
  }
  return items;
}
