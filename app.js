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

export const add = (parent, ...kids) => {
  parent.append(...kids.filter(Boolean));
  return parent;
};

export const btn = (text, onclick) => el("button", text, { onclick });
export const input = (placeholder, type = "text") => el("input", null, { placeholder, type, maxLength: 300 });

export const fail = e => {
  if (e?.code === "auth/operation-not-allowed") {
    alert("Error: Google Sign-In is disabled in Firebase Console. Enable Google & Email/Password in Firebase Authentication -> Sign-in method.");
    return;
  }
  if (e?.code === "auth/unauthorized-domain") {
    alert("Error: Add spyboymcp.github.io to Firebase Console -> Authentication -> Settings -> Authorized domains.");
    return;
  }
  alert("Error: " + (e.code || e.message));
};

export const login = () => {
  const provider = new A.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  return A.signInWithPopup(auth, provider).catch(fail);
};

export const link = (text, url) => /^https:\/\//.test(url || "")
  ? el("a", text, { href: url, target: "_blank", rel: "noopener" })
  : null;

export function tabs(names) {
  names.forEach(([id, label], i) => {
    $(id).hidden = i > 0;
    const b = btn(label, () => {
      names.forEach(([x]) => $(x).hidden = x !== id);
      [...$("nav").children].forEach(c => c.classList.toggle("on", c === b));
    });
    if (!i) b.className = "on";
    $("nav").append(b);
  });
}

const css = el("style", `
@import url('https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@500;700&display=swap');
body{margin:auto;max-width:740px;padding:16px;background:radial-gradient(circle at 10% 0,#1c1150,transparent 45%),radial-gradient(circle at 100% 30%,#003b4a,transparent 45%),#05040c;background-attachment:fixed;color:#f4f2ff;font-family:'Chakra Petch',sans-serif;line-height:1.5;font-variant-numeric:tabular-nums}
header{display:flex;align-items:center;gap:12px;padding:16px;border-radius:18px;background:linear-gradient(135deg,#140c33,#2a0f4f 60%,#062f45);border:1px solid #00f0ff66;box-shadow:0 0 24px #00f0ff33,inset 0 -3px 0 #ff2e88}
header b{background:#ffd23f;color:#141033;border-radius:14px;padding:14px;font-size:1.5rem}
header img{width:64px;height:64px;border-radius:50%;object-fit:cover;border:3px solid #ffd23f}
h1{font-size:1.4rem;margin:0;text-transform:uppercase;letter-spacing:1px}
#nav{display:flex;gap:6px;overflow-x:auto;position:sticky;top:0;padding:10px 0;background:#05040ce6;z-index:10;scrollbar-width:none}
#nav button{flex:0 0 auto}
.card{background:#120e2bcc;backdrop-filter:blur(12px);border:1px solid #ffffff1f;border-radius:16px;padding:14px;margin:14px 0;box-shadow:0 8px 30px #0008,inset 0 1px 0 #ffffff14;transition:transform .2s,box-shadow .2s,border-color .2s}
.card:hover{transform:translateY(-2px);border-color:#00f0ff88;box-shadow:0 0 22px #00f0ff33}
.card img{width:100%;border-radius:10px}
.card>img:not(.av){aspect-ratio:16/9;object-fit:cover}
input,textarea,select,button{font:inherit;box-sizing:border-box;border-radius:10px;padding:11px;margin:4px 4px 4px 0}
input,textarea,select{width:100%;background:#0b0820;color:#fff;border:1px solid #ffffff2b}
button{min-height:42px;background:#2d2266;color:#fff;font-weight:700;white-space:nowrap;cursor:pointer;border:1px solid #ffffff1a;transition:transform .12s,filter .2s,box-shadow .2s}
button:hover{filter:brightness(1.2)}
button:active{transform:scale(.96)}
button.on,.go{background:linear-gradient(90deg,#ffd23f,#ff8a3d);color:#141033}
a{color:#00e5c0;display:inline-block;margin-right:12px}
.row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;border-top:1px solid #3a2d80;padding:8px 0}
.row span{flex:1}
.room{white-space:pre-line;border:2px dashed #00e5c0;border-radius:10px;padding:10px;margin-top:8px}
img.av,.card img.av{width:46px;height:46px;border-radius:50%;object-fit:cover;border:2px solid #00e5c0}
.tag{background:#00e5c0;color:#062b25;border-radius:20px;padding:2px 10px;font-size:.8rem;font-weight:700}
.gold,.rainbow{background:linear-gradient(90deg,#b8860b,#fff3a0,#ffd700,#b8860b);background-size:200%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:fx 3s linear infinite}
.rainbow{background-image:linear-gradient(90deg,red,orange,yellow,lime,cyan,violet,red)}
@keyframes fx{to{background-position:200%}}
.ring{width:60px;height:60px;border-radius:50%;display:grid;place-items:center;border:4px solid #555;font-size:1.6rem}
.neon,img.av.neon{border-color:#0ff;box-shadow:0 0 14px #0ff}
.fire,img.av.fire{border-color:#ff5a1f;box-shadow:0 0 14px #ff5a1f}
.fx-1{color:#00f3ff;text-shadow:0 0 10px #00f3ff}
.fx-2{color:#ff3d81;text-shadow:0 0 10px #ff3d81}
.fx-3{color:#ffd23f;text-shadow:0 0 10px #ffd23f}
.fx-4{color:#a855f7;text-shadow:0 0 10px #a855f7}
.frame-1{border-color:#00f3ff;box-shadow:0 0 12px #00f3ff}
.frame-2{border-color:#ff3d81;box-shadow:0 0 12px #ff3d81}
.frame-3{border-color:#ffd23f;box-shadow:0 0 12px #ffd23f}
.frame-4{border-color:#22c55e;box-shadow:0 0 12px #22c55e}
.cat-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}
.cat-btn{padding:14px 10px;text-align:center;border:1px solid #4b39a8;background:#1b1440;border-radius:14px}
.cat-btn.active{border-color:#00f0ff;background:linear-gradient(135deg,#3b1d7a,#1b1440);box-shadow:0 0 16px #00f0ff55}
.voucher-box{border:1px dashed #00e5c0;border-radius:12px;padding:10px;margin:8px 0;background:#0d0924}
.spotlight{border-color:#22c55e;background:linear-gradient(135deg,#0b3b2a,#120e2b);box-shadow:0 0 28px #22c55e44}
.grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(230px,1fr))}
.grid .card{margin:0}
.ph{aspect-ratio:16/9;display:grid;place-items:center;font-size:2.5rem;border-radius:10px;background:linear-gradient(135deg,#2a1b6b,#064e63)}
#ads{aspect-ratio:3/1}
.ad-empty{flex:0 0 100%;display:grid;place-items:center;border:1px dashed #ffffff33;border-radius:16px;box-sizing:border-box}
#mail-bar.unread{border-color:#ffd23f;box-shadow:0 0 18px #ffd23f66}
#mailbox{position:fixed;top:0;bottom:0;right:0;width:min(90vw,380px);margin:0;overflow:auto;z-index:50;background:#0d0a22f7;transform:translateX(105%);visibility:hidden;transition:.25s}
#mailbox.open{transform:none;visibility:visible}
.preview{position:sticky;top:62px;z-index:5;display:flex;gap:12px;align-items:center;padding:8px;border-radius:12px;background:#0b0820f2}
.pill-row{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.wallet-stat{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0}
.wallet-box{background:#0b0820;border:1px solid #3a2d80;border-radius:12px;padding:10px;text-align:center}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`);
document.head.append(css);

export const face = u => u?.photo
  ? el("img", null, { src: u.photo, className: "av " + (u.frame || ""), alt: "" })
  : el("span", "👤");

export const badge = text => text ? el("span", text, { className: "tag" }) : null;

export async function shrink(file, max) {
  const img = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(img.width, img.height));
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
    items.push({
      id: `cos-${i}`,
      name: `${theme} ${isFrame ? "Frame" : "Name"} #${i}`,
      tier,
      slot,
      cssClass,
      price
    });
  }
  return items;
}
const DEFAULT_MODS = [
  { id: "mod-01", name: "OptiFine HD", game: "Minecraft", category: "Performance", version: "1.21", status: "Active", featured: true, downloadUrl: "https://optifine.net/downloads" },
  { id: "mod-02", name: "Sodium", game: "Minecraft", category: "Performance", version: "1.21", status: "Active", featured: true, downloadUrl: "https://modrinth.com/mod/sodium" },
  { id: "mod-03", name: "Iris Shaders", game: "Minecraft", category: "Graphics", version: "1.21", status: "Active", featured: true, downloadUrl: "https://modrinth.com/mod/iris" },
  { id: "mod-04", name: "Just Enough Items (JEI)", game: "Minecraft", category: "Utility", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/jei" },
  { id: "mod-05", name: "JourneyMap", game: "Minecraft", category: "Map", version: "1.21", status: "Active", featured: false, downloadUrl: "https://journeymap.info/Download" },
  { id: "mod-06", name: "Biomes O' Plenty", game: "Minecraft", category: "Worldgen", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/biomes-oplenty" },
  { id: "mod-07", name: "Create", game: "Minecraft", category: "Tech", version: "1.20.1", status: "Active", featured: true, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/create" },
  { id: "mod-08", name: "Applied Energistics 2", game: "Minecraft", category: "Tech", version: "1.20.1", status: "Active", featured: false, downloadUrl: "https://appliedenergistics.org/" },
  { id: "mod-09", name: "Twilight Forest", game: "Minecraft", category: "Adventure", version: "1.20.1", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/the-twilight-forest" },
  { id: "mod-10", name: "Iron's Spells 'n Spellbooks", game: "Minecraft", category: "Magic", version: "1.20.1", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/irons-spells-n-spellbooks" },
  { id: "mod-11", name: "Litematica", game: "Minecraft", category: "Building", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/litematica" },
  { id: "mod-12", name: "Mouse Tweaks", game: "Minecraft", category: "QoL", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/mouse-tweaks" },
  { id: "mod-13", name: "Gloo Wall Pro HUD", game: "Free Fire", category: "HUD", version: "v20", status: "Active", featured: true, downloadUrl: "#" },
  { id: "mod-14", name: "Bermuda Tactical Radar", game: "Free Fire", category: "Map", version: "v20", status: "Active", featured: false, downloadUrl: "#" },
  { id: "mod-15", name: "Burst Bot AI Pack", game: "Free Fire", category: "Gameplay", version: "v20", status: "Active", featured: false, downloadUrl: "#" },
  { id: "mod-16", name: "Parachute Drop Assist", game: "Free Fire", category: "Gameplay", version: "v20", status: "Active", featured: false, downloadUrl: "#" },
  { id: "mod-17", name: "Low-End FPS Booster", game: "Free Fire", category: "Performance", version: "v20", status: "Active", featured: true, downloadUrl: "#" },
  { id: "mod-18", name: "SkyUI", game: "Skyrim", category: "UI", version: "SE/AE", status: "Active", featured: false, downloadUrl: "https://www.nexusmods.com/skyrimspecialedition/mods/12604" },
  { id: "mod-19", name: "Unofficial Patch", game: "Skyrim", category: "Fix", version: "SE/AE", status: "Active", featured: false, downloadUrl: "https://www.nexusmods.com/skyrimspecialedition/mods/266" },
  { id: "mod-20", name: "CBBE", game: "Skyrim", category: "Visuals", version: "SE/AE", status: "Active", featured: false, downloadUrl: "https://www.nexusmods.com/skyrimspecialedition/mods/198" },
  { id: "mod-21", name: "Better Vehicles", game: "GTA V", category: "Vehicles", version: "v1.68", status: "Active", featured: false, downloadUrl: "https://www.gta5-mods.com/" },
  { id: "mod-22", name: "Realism Dispatch", game: "GTA V", category: "Gameplay", version: "v1.68", status: "Active", featured: false, downloadUrl: "https://www.gta5-mods.com/" },
  { id: "mod-23", name: "SMAPI Core", game: "Stardew Valley", category: "Framework", version: "1.6", status: "Active", featured: false, downloadUrl: "https://smapi.io/" },
  { id: "mod-24", name: "Lookup Anything", game: "Stardew Valley", category: "Utility", version: "1.6", status: "Active", featured: false, downloadUrl: "https://www.nexusmods.com/stardewvalley/mods/541" },
  { id: "mod-25", name: "Expanded Farm", game: "Stardew Valley", category: "Worldgen", version: "1.6", status: "Active", featured: false, downloadUrl: "https://www.nexusmods.com/stardewvalley/mods/3753" }
];

async function seedDefaultMods(db, mods = DEFAULT_MODS) {
  const { collection, doc, setDoc, serverTimestamp } = await import(
    "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js"
  );
  const colRef = collection(db, "mods");

  for (const mod of mods) {
    await setDoc(
      doc(colRef, mod.id),
      { ...mod, updatedAt: serverTimestamp() },
      { merge: true }
    );
  }
}

function renderModsList(container, mods = DEFAULT_MODS) {
  if (!container) return;
  container.innerHTML = mods
    .map(
      (m) => `
      <div class="mod-card" data-id="${m.id}">
        <strong>${m.name}</strong>
        <span>${m.game} • ${m.category} • ${m.version}</span>
        <a href="${m.downloadUrl}" target="_blank" rel="noopener noreferrer" class="btn-download">Download</a>
      </div>
    `
    )
    .join("");
}
