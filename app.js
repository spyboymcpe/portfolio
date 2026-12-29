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
    const b = btn(label, () => { names.forEach(([x]) => $(x).hidden = x !== id); [...$("nav").children].forEach(c => { c.classList.toggle("on", c === b); c.setAttribute("aria-selected", c === b); }); document.querySelector("dialog.mod[open]")?.close(); scrollTo({ top: 0 }); });
    b.setAttribute("role", "tab"); b.setAttribute("aria-selected", !i);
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
#nav{display:flex;gap:6px;overflow-x:auto;position:sticky;top:0;padding:10px 0;background:#0b0820;z-index:10}
.card{background:#1b1440;border:1px solid #4b39a8;border-radius:16px;padding:14px;margin:14px 0}
.card img{width:100%;border-radius:10px}
input,textarea,button{font:inherit;box-sizing:border-box;border:0;border-radius:10px;padding:11px;margin:4px 4px 4px 0}
input,textarea{width:100%;background:#fff;color:#141033}
button{background:#2d2266;color:#fff;font-weight:700;white-space:nowrap;cursor:pointer}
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
.frame-4{border-color:#22c55e;box-shadow:0 0 12px #22c55e}
.cat-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}
.cat-btn{padding:14px 10px;text-align:center;border:1px solid #4b39a8;background:#1b1440;border-radius:14px}
.cat-btn.active{border-color:#ffd23f;background:linear-gradient(135deg,#3b1d7a,#1b1440);box-shadow:0 0 14px #ffd23f55}
.voucher-box{border:1px dashed #00e5c0;border-radius:12px;padding:10px;margin:8px 0;background:#0d0924}
body{max-width:720px;background:radial-gradient(circle at 10% 0,#1c1150,transparent 45%),radial-gradient(circle at 100% 30%,#003b4a,transparent 45%),#05040c;background-attachment:fixed;font-variant-numeric:tabular-nums}
header{background:linear-gradient(135deg,#140c33,#2a0f4f 60%,#062f45);border:1px solid #00f0ff66;box-shadow:0 0 24px #00f0ff33,inset 0 -3px 0 #ff2e88}
h1{text-transform:uppercase;letter-spacing:1px}
.card{background:#120e2bcc;backdrop-filter:blur(12px);border:1px solid #ffffff1f;box-shadow:0 8px 30px #0008,inset 0 1px 0 #ffffff14}
.card:hover{transform:translateY(-2px);border-color:#00f0ff88;box-shadow:0 0 22px #00f0ff33}
#nav{background:#05040ce6;scrollbar-width:none}#nav button{flex:0 0 auto}
button{min-height:42px;border:1px solid #ffffff1a;transition:transform .12s,filter .2s,box-shadow .2s}
button:hover{filter:brightness(1.2)}button:active{transform:scale(.96)}
:focus-visible{outline:2px solid #00f0ff;outline-offset:2px}
input,textarea,select{background:#0b0820;color:#fff;border:1px solid #ffffff2b}
.cat-btn.active{border-color:#00f0ff;box-shadow:0 0 16px #00f0ff55}
.spotlight{border-color:#22c55e;background:linear-gradient(135deg,#0b3b2a,#120e2b);box-shadow:0 0 28px #22c55e44}
.grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(230px,1fr))}.grid .card{margin:0}
.card>img:not(.av){aspect-ratio:16/9;object-fit:cover}
.ph{aspect-ratio:16/9;display:grid;place-items:center;font-size:2.5rem;border-radius:10px;background:linear-gradient(135deg,#2a1b6b,#064e63)}
#ads{aspect-ratio:3/1}.ad-empty{flex:0 0 100%;display:grid;place-items:center;border:1px dashed #ffffff33;border-radius:16px;box-sizing:border-box}
#mail-bar.unread{border-color:#ffd23f;box-shadow:0 0 18px #ffd23f66}
#mailbox{position:fixed;top:0;bottom:0;right:0;width:min(90vw,380px);margin:0;overflow:auto;z-index:50;background:#0d0a22f7;transform:translateX(105%);visibility:hidden;transition:.25s}
#mailbox.open{transform:none;visibility:visible}
.preview{position:sticky;top:62px;z-index:5;display:flex;gap:12px;align-items:center;padding:8px;border-radius:12px;background:#0b0820f2}
.card img.av.neon,.card img.av.frame-1{border-color:#00f3ff}.card img.av.fire,.card img.av.frame-2{border-color:#ff3d81}.card img.av.frame-3{border-color:#ffd23f}.card img.av.frame-4{border-color:#22c55e}
.mod-cat-badge{display:inline-block;background:#00e5c022;color:#00e5c0;border:1px solid #00e5c055;border-radius:20px;padding:2px 10px;font-size:.78rem;font-weight:700;margin-bottom:6px}
.btn-download{display:inline-block;margin-top:8px;padding:8px 14px;border-radius:10px;background:linear-gradient(90deg,#ffd23f,#ff8a3d);color:#141033;font-weight:700;text-decoration:none}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`);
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

export const DEFAULT_MODS = [
  // MCPE & Minecraft Mods (25 Items),
    {
    "id": "anime-legends-v2",
    "name": "Anime Legends Ultimate Combat",
    "category": "Anime",
    "version": "v2.5.0",
    "author": "AnimeCraftTeam",
    "downloads": "420K",
    "size": "45MB",
    "description": "Adds 50+ custom anime abilities, custom animations, transformation auras, and iconic swords from popular series.",
    "features": [
      "Custom chakra and energy bars",
      "Over 50 unique weapon models",
      "Special transformation mechanics",
      "Boss raids with anime villains"
    ],
    "compatibility": "Bedrock 1.21+",
    "tags": ["Anime", "Combat", "Magic", "Custom UI"],
    "downloadUrl": "https://example.com/downloads/anime-legends-v2.mcaddon",
    "screenshots": [
      "https://example.com/images/anime1.jpg",
      "https://example.com/images/anime2.jpg"
    ]
  },
  {
    "id": "shadow-festival-realm",
    "name": "Shadow Festival & Dark Magic",
    "category": "Shadow/Magic",
    "version": "v1.8.2",
    "author": "ShadowStudio",
    "downloads": "285K",
    "size": "32MB",
    "description": "Transforms the night into a mysterious shadow festival with dark rituals, cursed artifacts, shadow armor sets, and spectral mobs.",
    "features": [
      "Dynamic shadow stealth system",
      "Festival event spawns every 5 nights",
      "Custom shadow boss encounters",
      "Curse crafting table and rituals"
    ],
    "compatibility": "Bedrock 1.20+",
    "tags": ["Shadow", "Magic", "Halloween", "Bosses"],
    "downloadUrl": "https://example.com/downloads/shadow-festival-v1.mcaddon",
    "screenshots": [
      "https://example.com/images/shadow1.jpg",
      "https://example.com/images/shadow2.jpg"
    ]
  },
  {
    "id": "stand-on-the-letter-bedrock",
    "name": "Stand On The Letter ! (Minigame)",
    "category": "Minigame",
    "version": "v1.1.0",
    "author": "BebuPlayz",
    "downloads": "64.5K",
    "size": "15MB",
    "description": "A ticking countdown where you must stand on a block matching the randomly chosen letter before the ground disappears! Features smart letter selection and full terrain restoration.",
    "features": [
      "Auto letter selection based on nearby blocks",
      "41x41 block area destruction & restoration",
      "Customizable round intervals (/sotl settings)",
      "Multiplayer & server compatible"
    ],
    "compatibility": "Bedrock 1.26+",
    "tags": ["Minigame", "Multiplayer", "Parkour", "Challenge"],
    "downloadUrl": "https://example.com/downloads/stand-on-the-letter.mcaddon",
    "screenshots": [
      "https://example.com/images/sotl1.jpg",
      "https://example.com/images/sotl2.jpg"
    ]
  }

  { id: "mod-01", name: "OptiFine HD", game: "Minecraft", category: "Mods", subcategory: "Performance", version: "1.21", status: "Active", featured: true, downloadUrl: "https://optifine.net/downloads", developer: "sp614x" },
  { id: "mod-02", name: "Sodium", game: "Minecraft", category: "Mods", subcategory: "Performance", version: "1.21", status: "Active", featured: true, downloadUrl: "https://modrinth.com/mod/sodium", developer: "JellySquid" },
  { id: "mod-03", name: "Iris Shaders", game: "Minecraft", category: "Mods", subcategory: "Graphics", version: "1.21", status: "Active", featured: true, downloadUrl: "https://modrinth.com/mod/iris", developer: "Coderbot" },
  { id: "mod-04", name: "Just Enough Items (JEI)", game: "Minecraft", category: "Mods", subcategory: "Utility", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/jei", developer: "mezz" },
  { id: "mod-05", name: "JourneyMap", game: "Minecraft", category: "Mods", subcategory: "Map", version: "1.21", status: "Active", featured: false, downloadUrl: "https://journeymap.info/Download", developer: "techbrew" },
  { id: "mod-06", name: "Biomes O' Plenty", game: "Minecraft", category: "Mods", subcategory: "Worldgen", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/biomes-oplenty", developer: "Forstride" },
  { id: "mod-07", name: "Create", game: "Minecraft", category: "Mods", subcategory: "Tech", version: "1.20.1", status: "Active", featured: true, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/create", developer: "simibubi" },
  { id: "mod-08", name: "Applied Energistics 2", game: "Minecraft", category: "Mods", subcategory: "Tech", version: "1.20.1", status: "Active", featured: false, downloadUrl: "https://appliedenergistics.org/", developer: "TeamAE" },
  { id: "mod-09", name: "Twilight Forest", game: "Minecraft", category: "Mods", subcategory: "Adventure", version: "1.20.1", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/the-twilight-forest", developer: "Benimatic" },
  { id: "mod-10", name: "Iron's Spells 'n Spellbooks", game: "Minecraft", category: "Mods", subcategory: "Magic", version: "1.20.1", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/irons-spells-n-spellbooks", developer: "Iron431" },
  { id: "mod-11", name: "Litematica", game: "Minecraft", category: "Mods", subcategory: "Building", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/litematica", developer: "masady" },
  { id: "mod-12", name: "Mouse Tweaks", game: "Minecraft", category: "Mods", subcategory: "QoL", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/mouse-tweaks", developer: "YaLTeR" },
  { id: "mod-13", name: "Waystones", game: "Minecraft", category: "Mods", subcategory: "Utility", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/waystones", developer: "BlayTheNinth" },
  { id: "mod-14", name: "Iron Chests", game: "Minecraft", category: "Mods", subcategory: "Storage", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/iron-chests", developer: "ProgWML6" },
  { id: "mod-15", name: "Botania", game: "Minecraft", category: "Mods", subcategory: "Magic", version: "1.20.1", status: "Active", featured: false, downloadUrl: "https://botaniamod.net/", developer: "Vazkii" },
  { id: "mod-16", name: "Chisels & Bits", game: "Minecraft", category: "Mods", subcategory: "Building", version: "1.20.1", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/chisels-bits", developer: "AlgorithmX2" },
  { id: "mod-17", name: "Pam's HarvestCraft 2", game: "Minecraft", category: "Mods", subcategory: "Food", version: "1.20.1", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/pams-harvestcraft-2-food-core", developer: "MatrexsVigil" },
  { id: "mod-18", name: "Storage Drawers", game: "Minecraft", category: "Mods", subcategory: "Storage", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/storage-drawers", developer: "Texelsaur" },
  { id: "mod-19", name: "SecurityCraft", game: "Minecraft", category: "Mods", subcategory: "Security", version: "1.20.1", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/securitycraft", developer: "Geforce132" },
  { id: "mod-20", name: "Farmer's Delight", game: "Minecraft", category: "Mods", subcategory: "Food", version: "1.21", status: "Active", featured: true, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/farmers-delight", developer: "vectorwing" },
  { id: "mod-21", name: "Curios API", game: "Minecraft", category: "Mods", subcategory: "Library", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/curios", developer: "TheIllusiveC4" },
  { id: "mod-22", name: "Terralith", game: "Minecraft", category: "Mods", subcategory: "Worldgen", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/terralith", developer: "Starmute" },
  { id: "mod-23", name: "Alex's Mobs", game: "Minecraft", category: "Mods", subcategory: "Mobs", version: "1.20.1", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/alexs-mobs", developer: "AlexThe666" },
  { id: "mod-24", name: "Create: Above and Beyond", game: "Minecraft", category: "Mods", subcategory: "Tech", version: "1.18.2", status: "Active", featured: false, downloadUrl: "https://www.modrinth.com/modpack/create-above-and-beyond", developer: "Simibubi" },
  { id: "mod-25", name: "JEHG (Just Enough HarvestCraft)", game: "Minecraft", category: "Mods", subcategory: "Utility", version: "1.20.1", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/mc-mods/jehg", developer: "ModDev" },

  // Shaders (20 Items)
  { id: "shader-01", name: "BSL Shaders", game: "Minecraft", category: "Shaders", subcategory: "Realistic", version: "v8.2", status: "Active", featured: true, downloadUrl: "https://bitslablab.com/", developer: "Capttatsu" },
  { id: "shader-02", name: "Complementary Reimagined", game: "Minecraft", category: "Shaders", subcategory: "Realistic", version: "r5.2", status: "Active", featured: true, downloadUrl: "https://www.complementary.dev/reimagined/", developer: "EminGT" },
  { id: "shader-03", name: "Sildur's Vibrant Shaders", game: "Minecraft", category: "Shaders", subcategory: "Vibrant", version: "v1.50", status: "Active", featured: false, downloadUrl: "https://sildurs-shaders.github.io/downloads/", developer: "Sildur" },
  { id: "shader-04", name: "SEUS Renewed", game: "Minecraft", category: "Shaders", subcategory: "Realistic", version: "v1.0.1", status: "Active", featured: false, downloadUrl: "https://www.sonicether.com/seus/", developer: "Sonic Ether" },
  { id: "shader-05", name: "SEUS PTGI HRR", game: "Minecraft", category: "Shaders", subcategory: "Raytracing", version: "v3", status: "Active", featured: true, downloadUrl: "https://www.patreon.com/sonicether", developer: "Sonic Ether" },
  { id: "shader-06", name: "Apollo RT", game: "Minecraft", category: "Shaders", subcategory: "Raytracing", version: "1.0", status: "Active", featured: false, downloadUrl: "https://www.patreon.com/RRe36", developer: "RRe36" },
  { id: "shader-07", name: "Kappa Shader", game: "Minecraft", category: "Shaders", subcategory: "Realistic", version: "5.1", status: "Active", featured: false, downloadUrl: "https://www.kappashaders.net/", developer: "RRe36" },
  { id: "shader-08", name: "Continuum Shaders", game: "Minecraft", category: "Shaders", subcategory: "Realistic", version: "2.0.5", status: "Active", featured: false, downloadUrl: "https://continuum.graphics/", developer: "Continuum Team" },
  { id: "shader-09", name: "Chocapic13' Shaders", game: "Minecraft", category: "Shaders", subcategory: "Performance", version: "9", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/customization/chocapic13-shaders", developer: "Chocapic13" },
  { id: "shader-10", name: "ProjectLUMA", game: "Minecraft", category: "Shaders", subcategory: "Realistic", version: "1.42", status: "Active", featured: false, downloadUrl: "https://dedelner.net/projectluma/", developer: "deDelner" },
  { id: "shader-11", name: "Lagless Shaders", game: "Minecraft", category: "Shaders", subcategory: "Performance", version: "1.0", status: "Active", featured: false, downloadUrl: "https://modrinth.com/shader/lagless", developer: "FPSBooster" },
  { id: "shader-12", name: "Astral Shaders", game: "Minecraft", category: "Shaders", subcategory: "Vibrant", version: "2.1", status: "Active", featured: false, downloadUrl: "https://modrinth.com/shader/astral", developer: "FilipMiljenovic" },
  { id: "shader-13", name: "Tea Shaders", game: "Minecraft", category: "Shaders", subcategory: "Cozy", version: "1.1", status: "Active", featured: false, downloadUrl: "https://modrinth.com/shader/tea-shaders", developer: "e1emi5" },
  { id: "shader-14", name: "Potato Shaders", game: "Minecraft", category: "Shaders", subcategory: "Performance", version: "1.0", status: "Active", featured: false, downloadUrl: "https://modrinth.com/shader/potato-shaders", developer: "Zing" },
  { id: "shader-15", name: "RedHat Shaders", game: "Minecraft", category: "Shaders", subcategory: "Realistic", version: "1.0", status: "Active", featured: false, downloadUrl: "https://modrinth.com/shader/redhat", developer: "RedHat" },
  { id: "shader-16", name: "Insanity Shader", game: "Minecraft", category: "Shaders", subcategory: "Dark", version: "3.2", status: "Active", featured: false, downloadUrl: "https://modrinth.com/shader/insanity-shader", developer: "Hezzer" },
  { id: "shader-17", name: "Vanilla Plus Shader", game: "Minecraft", category: "Shaders", subcategory: "Performance", version: "2.5", status: "Active", featured: false, downloadUrl: "https://modrinth.com/shader/vanilla-plus", developer: "Belmu" },
  { id: "shader-18", name: "KUDA Shaders", game: "Minecraft", category: "Shaders", subcategory: "Vibrant", version: "v6.5.56", status: "Active", featured: false, downloadUrl: "https://dedelner.net/kuda-shaders/", developer: "DeDelner" },
  { id: "shader-19", name: "Naelego's Cel Shaders", game: "Minecraft", category: "Shaders", subcategory: "Stylized", version: "1.0", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/customization/naelegos-cel-shaders", developer: "Naelego" },
  { id: "shader-20", name: "Ebin Shaders", game: "Minecraft", category: "Shaders", subcategory: "Vibrant", version: "1.2", status: "Active", featured: false, downloadUrl: "https://modrinth.com/shader/ebin", developer: "Cr0a5t" },

  // Skin Packs (15 Items)
  { id: "skin-01", name: "Technoblade Memorial Pack", game: "Minecraft", category: "Skins", subcategory: "PvP", version: "v1", status: "Active", featured: true, downloadUrl: "https://www.minecraftskins.com/", developer: "Community" },
  { id: "skin-02", name: "Dream SMP Members", game: "Minecraft", category: "Skins", subcategory: "Roleplay", version: "v5", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "SkinMasters" },
  { id: "skin-03", name: "Anime Heroes Pack", game: "Minecraft", category: "Skins", subcategory: "Anime", version: "v3", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "OtakuSkins" },
  { id: "skin-04", name: "Cyberpunk 2077 Pack", game: "Minecraft", category: "Skins", subcategory: "Futuristic", version: "v1", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "CyberTeam" },
  { id: "skin-05", name: "Agent & Hitman Pack", game: "Minecraft", category: "Skins", subcategory: "Tactical", version: "v2", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "Stealth" },
  { id: "skin-06", name: "Neon Hoodie Boys", game: "Minecraft", category: "Skins", subcategory: "Casual", version: "v1", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "Streetwear" },
  { id: "skin-07", name: "E-Girl Aesthetic Pack", game: "Minecraft", category: "Skins", subcategory: "Casual", version: "v4", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "Aesthetic" },
  { id: "skin-08", name: "Fantasy Knights & Kings", game: "Minecraft", category: "Skins", subcategory: "Fantasy", version: "v2", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "RoyalForge" },
  { id: "skin-09", name: "Space Astronauts", game: "Minecraft", category: "Skins", subcategory: "Futuristic", version: "v1", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "NASA_Fan" },
  { id: "skin-10", name: "Mob Hybrids Pack", game: "Minecraft", category: "Skins", subcategory: "Monsters", version: "v3", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "MonsterSkin" },
  { id: "skin-11", name: "Halloween Horrors", game: "Minecraft", category: "Skins", subcategory: "Monsters", version: "v2", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "SpookyTeam" },
  { id: "skin-12", name: "Christmas Festive Pack", game: "Minecraft", category: "Skins", subcategory: "Casual", version: "v1", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "Santa" },
  { id: "skin-13", name: "Streamer Legacy Pack", game: "Minecraft", category: "Skins", subcategory: "Roleplay", version: "v2", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "FanArt" },
  { id: "skin-14", name: "Pro PvP Capes Pack", game: "Minecraft", category: "Skins", subcategory: "PvP", version: "v5", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "PvP_God" },
  { id: "skin-15", name: "Gods of Olympus", game: "Minecraft", category: "Skins", subcategory: "Fantasy", version: "v1", status: "Active", featured: false, downloadUrl: "https://www.minecraftskins.com/", developer: "Mythos" },

  // Texture Packs (15 Items)
  { id: "tex-01", name: "Bare Bones Texture Pack", game: "Minecraft", category: "Texture Packs", subcategory: "Clean", version: "v1.20", status: "Active", featured: true, downloadUrl: "https://www.curseforge.com/minecraft/texture-packs/bare-bones", developer: "RobotPantaloons" },
  { id: "tex-02", name: "Faithful 32x", game: "Minecraft", category: "Texture Packs", subcategory: "Default+", version: "1.21", status: "Active", featured: true, downloadUrl: "https://faithful.team/", developer: "Faithful Team" },
  { id: "tex-03", name: "John Smith Legacy", game: "Minecraft", category: "Texture Packs", subcategory: "Medieval", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.johnsmithlegacy.co.uk/", developer: "JohnSmith Team" },
  { id: "tex-04", name: "Sphax PureBDcraft", game: "Minecraft", category: "Texture Packs", subcategory: "Cartoon", version: "1.21", status: "Active", featured: false, downloadUrl: "https://bdcraft.net/", developer: "Sphax" },
  { id: "tex-05", name: "Rodrigo's 8x8 Pack", game: "Minecraft", category: "Texture Packs", subcategory: "Performance", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/texture-packs/rodrigos-8x8-pack", developer: "Rodrigo" },
  { id: "tex-06", name: "Tightfault Revamp", game: "Minecraft", category: "Texture Packs", subcategory: "PvP", version: "1.8.9", status: "Active", featured: true, downloadUrl: "https://www.mediafire.com/", developer: "Tight" },
  { id: "tex-07", name: "Defscape 64x", game: "Minecraft", category: "Texture Packs", subcategory: "HD", version: "1.12", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/texture-packs/defscape", developer: "Duddle" },
  { id: "tex-08", name: "Epic Adventures", game: "Minecraft", category: "Texture Packs", subcategory: "Realistic", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/texture-packs/epic-adventures", developer: "Tempic" },
  { id: "tex-09", name: "Nightshade 16x", game: "Minecraft", category: "Texture Packs", subcategory: "PvP", version: "1.8.9", status: "Active", featured: false, downloadUrl: "https://www.mediafire.com/", developer: "Nightshade" },
  { id: "tex-10", name: "Depixel", game: "Minecraft", category: "Texture Packs", subcategory: "Default+", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/texture-packs/depixel", developer: "Exzipon" },
  { id: "tex-11", name: "ModernArch Realism", game: "Minecraft", category: "Texture Packs", subcategory: "Realistic", version: "1.20", status: "Active", featured: false, downloadUrl: "https://modernarch.net/", developer: "Packmaster" },
  { id: "tex-12", name: "Winthorig", game: "Minecraft", category: "Texture Packs", subcategory: "RPG", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/texture-packs/winthorig-pack", developer: "Thordy" },
  { id: "tex-13", name: "Dokucraft Light", game: "Minecraft", category: "Texture Packs", subcategory: "RPG", version: "1.20", status: "Active", featured: false, downloadUrl: "https://dokucraft.co.uk/", developer: "Dokucraft Team" },
  { id: "tex-14", name: "SenseCraft", game: "Minecraft", category: "Texture Packs", subcategory: "Clean", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/texture-packs/sensecraft", developer: "Sense" },
  { id: "tex-15", name: "FurfSky Reborn", game: "Minecraft", category: "Texture Packs", subcategory: "Hypixel", version: "1.8.9", status: "Active", featured: false, downloadUrl: "https://furfsky.net/", developer: "FurfSky Team" },

  // Clients (10 Items)
  { id: "client-01", name: "Lunar Client", game: "Minecraft", category: "Clients", subcategory: "PvP", version: "v3.1.2", status: "Active", featured: true, downloadUrl: "https://lunarclient.com/", developer: "Moonsworth" },
  { id: "client-02", name: "Badlion Client", game: "Minecraft", category: "Clients", subcategory: "PvP", version: "v3.17", status: "Active", featured: true, downloadUrl: "https://client.badlion.net/", developer: "Badlion" },
  { id: "client-03", name: "Fabric Loader", game: "Minecraft", category: "Clients", subcategory: "Modding", version: "0.16.0", status: "Active", featured: true, downloadUrl: "https://fabricmc.net/", developer: "Fabric Team" },
  { id: "client-04", name: "Forge Mod Loader", game: "Minecraft", category: "Clients", subcategory: "Modding", version: "47.2.20", status: "Active", featured: false, downloadUrl: "https://files.minecraftforge.net/", developer: "Forge Team" },
  { id: "client-05", name: "Feather Client", game: "Minecraft", category: "Clients", subcategory: "All-in-one", version: "v2.5", status: "Active", featured: false, downloadUrl: "https://featherclient.gg/", developer: "Feather" },
  { id: "client-06", name: "Hyperium Client", game: "Minecraft", category: "Clients", subcategory: "PvP", version: "v9.4", status: "Active", featured: false, downloadUrl: "https://hyperium.cc/", developer: "Hyperium" },
  { id: "client-07", name: "PvPLounge Client", game: "Minecraft", category: "Clients", subcategory: "PvP", version: "v2.1", status: "Active", featured: false, downloadUrl: "https://pvplounge.net/", developer: "PvPLounge" },
  { id: "client-08", name: "Labymod 4", game: "Minecraft", category: "Clients", subcategory: "All-in-one", version: "4.2.0", status: "Active", featured: false, downloadUrl: "https://labymod.net/", developer: "LabyMedia" },
  { id: "client-09", name: "Salwyrr Client", game: "Minecraft", category: "Clients", subcategory: "PvP", version: "v1.0", status: "Active", featured: false, downloadUrl: "https://salwyrr.com/", developer: "Salwyrr" },
  { id: "client-10", name: "Quilt Loader", game: "Minecraft", category: "Clients", subcategory: "Modding", version: "0.23.0", status: "Active", featured: false, downloadUrl: "https://quiltmc.org/", developer: "Quilt Team" },

  // MC Worlds (15 Items)
  { id: "world-01", name: "Survival Mega Base", game: "Minecraft", category: "Worlds", subcategory: "Survival", version: "1.20", status: "Active", featured: true, downloadUrl: "https://www.mediafire.com/", developer: "BuilderPro" },
  { id: "world-02", name: "Skyblock Ultimate", game: "Minecraft", category: "Worlds", subcategory: "Skyblock", version: "1.21", status: "Active", featured: true, downloadUrl: "https://www.curseforge.com/minecraft/worlds/skyblock", developer: "NoobCrew" },
  { id: "world-03", name: "Modern City Map", game: "Minecraft", category: "Worlds", subcategory: "City", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.planetminecraft.com/", developer: "CityBuilder" },
  { id: "world-04", name: "Parkour Paradise", game: "Minecraft", category: "Worlds", subcategory: "Parkour", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.planetminecraft.com/", developer: "JumpMaster" },
  { id: "world-05", name: "One Block Survival", game: "Minecraft", category: "Worlds", subcategory: "Survival", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.curseforge.com/minecraft/worlds/one-block", developer: "IJAMinecraft" },
  { id: "world-06", name: "Custom Terrain - Alpine", game: "Minecraft", category: "Worlds", subcategory: "Adventure", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.planetminecraft.com/", developer: "Terraform" },
  { id: "world-07", name: "Medieval Kingdom Map", game: "Minecraft", category: "Worlds", subcategory: "Roleplay", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.planetminecraft.com/", developer: "Kingdoms" },
  { id: "world-08", name: "Bedwars Practice Map", game: "Minecraft", category: "Worlds", subcategory: "Minigames", version: "1.8.9", status: "Active", featured: false, downloadUrl: "https://www.mediafire.com/", developer: "PvPer" },
  { id: "world-09", name: "Escape Room: Mystery", game: "Minecraft", category: "Worlds", subcategory: "Puzzle", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.minecraftmaps.com/", developer: "PuzzleMaster" },
  { id: "world-10", name: "Prison Server Spawn", game: "Minecraft", category: "Worlds", subcategory: "Server Hub", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.mc-market.org/", developer: "BuildTeam" },
  { id: "world-11", name: "Redstone Testing World", game: "Minecraft", category: "Worlds", subcategory: "Redstone", version: "1.21", status: "Active", featured: false, downloadUrl: "https://www.mediafire.com/", developer: "RedstonePro" },
  { id: "world-12", name: "Space Station Survival", game: "Minecraft", category: "Worlds", subcategory: "Survival", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.minecraftmaps.com/", developer: "Cosmo" },
  { id: "world-13", name: "Zombie Apocalypse City", game: "Minecraft", category: "Worlds", subcategory: "Adventure", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.planetminecraft.com/", developer: "Survivor" },
  { id: "world-14", name: "Creative Plot World", game: "Minecraft", category: "Worlds", subcategory: "Creative", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.spigotmc.org/", developer: "ServerOwner" },
  { id: "world-15", name: "Mega Rollercoaster Park", game: "Minecraft", category: "Worlds", subcategory: "Minigames", version: "1.20", status: "Active", featured: false, downloadUrl: "https://www.planetminecraft.com/", developer: "CoasterFan" }
];

export async function seedDefaultMods(firestoreDb = db, mods = DEFAULT_MODS) {
  const colRef = F.collection(firestoreDb, "packs");
  const batch = F.writeBatch(firestoreDb);
  for (const mod of mods) {
    batch.set(
      F.doc(colRef, mod.id),
      {
        name: mod.name,
        game: mod.game,
        cat: mod.category,
        subcat: mod.subcategory,
        ver: mod.version,
        status: mod.status,
        featured: mod.featured,
        url: mod.downloadUrl,
        desc: `${mod.subcategory} • Developed by ${mod.developer}`,
        developer: mod.developer,
        updatedAt: F.serverTimestamp()
      },
      { merge: true }
    );
  }
  await batch.commit();
}
