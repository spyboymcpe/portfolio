// SPYBOY HUB Core State Engine (Shared across all pages)
const DEFAULT_STATE = {
  siteNotice: "SPYBOY HUB v3 LIVE — Season 4 Tournaments & Cosmic Shop Open!",
  user: null, // { username, email, role: 'player'|'staff', avatar, bio, guild, deposit: 120, win: 0, xp: 450, effect: 'fx-glow', inventory: ['fx-glow'], questsClaimed: [] }
  banners: [
    { id: 1, title: "MEGA FF & MINECRAFT CHAMPIONSHIP", sub: "Prize Pool ₹10,000 • Register Now", img: "", link: "tournaments.html", sponsor: "Official Event" },
    { id: 2, title: "DIAMOND & RANK TOP-UP STORE", sub: "Instant Delivery • 100% Trusted", img: "", link: "shop.html", sponsor: "Partner Offer" }
  ],
  tournaments: [
    { id: 101, category: "Battle Royale", mode: "4v4 Squad", game: "Free Fire", title: "FF Pro Squad Clash S4", entry: 20, prize: 500, img: "", link: "#join", rules: "No emulators, No hacks. Room ID 15 mins before match." },
    { id: 102, category: "1v1 Duel", mode: "1v1 PvP", game: "Minecraft", title: "Lifesteal Crystal PvP Duel", entry: 0, prize: 150, img: "", link: "#join", rules: "Vanilla 1.21, Standard Lifesteal kit." },
    { id: 103, category: "2v2 Arena", mode: "2v2 Duo", game: "Free Fire", title: "Clash Squad 2v2 Rush", entry: 30, prize: 400, img: "", link: "#join", rules: "Limited ammo, Gloo wall max 3." },
    { id: 104, category: "SMP Wars", mode: "6v6 Guild", game: "Minecraft SMP", title: "Spyboy SMP Castle Siege", entry: 50, prize: 1200, img: "", link: "#join", rules: "Guild roster locked 1 hour prior." }
  ],
  smpServers: [
    { id: 1, name: "SPYBOY Lifesteal SMP S3", ip: "play.spyboyhub.in", version: "1.20.4 - 1.21", status: "ONLINE • 84/100", desc: "Custom enchants, KOTH events, and seasonal heart wars." },
    { id: 2, name: "SPYBOY Practice PvP", ip: "pvp.spyboyhub.in", version: "1.21", status: "ONLINE • 42/80", desc: "Crystal, Netherite Pot, and Sword duel arenas." }
  ],
  marketplace: [
    { id: 201, title: "Starter Rank ID (Lv. 58)", game: "Free Fire", price: 250, seller: "ShadowX", status: "Escrow Ready", desc: "2 Elite Passes, Rare bundles, Full Gmail handover." },
    { id: 202, title: "MVP+ Hypixel & SMP Account", game: "Minecraft", price: 699, seller: "CraftKing", status: "Escrow Ready", desc: "Full access Microsoft account, clean ban history." }
  ],
  mods: [
    { id: 301, title: "FPS Booster Client Pack", type: "Client Mod", version: "1.21", downloads: "1.4K", price: 0, desc: "Sodium + Lithium optimized config for 4GB RAM mobile/PC.", link: "#download-mod" },
    { id: 302, title: "BSL Ultra Lite Shaders", type: "Shader", version: "1.20+", downloads: "980", price: 0, desc: "Realistic water and warm sunlight with zero lag.", link: "#download-mod" }
  ],
  vaultItems: [
    { id: 401, title: "Pro Tournament HUD & Sensitivity Pack", rarity: "VIP Vault", price: 25, desc: "Verified 4-finger claw layout + zero-recoil config.", link: "#vault-unlock" },
    { id: 402, title: "Private Lifesteal Server Setup Files", rarity: "Creator Vault", price: 99, desc: "Ready-to-upload plugins, scoreboards, and crate configs.", link: "#vault-unlock" }
  ],
  guilds: [
    { id: 1, name: "TEAM SPYBOY", tag: "SPYB", leader: "Spyboy", members: "24/30", points: 4850 },
    { id: 2, name: "NIGHT RAIDERS", tag: "NRX", leader: "Viper", members: "19/30", points: 4120 },
    { id: 3, name: "VOID SLAYERS", tag: "VOID", leader: "Kaze", members: "28/30", points: 3900 }
  ],
  disputes: [
    { id: 901, match: "FF Pro Squad #12", user: "Rohan_FF", reason: "Opponent used emulator in mobile lobby", status: "Under Review" }
  ]
};

function getHubState() {
  const saved = localStorage.getItem("spyboy_hub_v3");
  if (!saved) {
    localStorage.setItem("spyboy_hub_v3", JSON.stringify(DEFAULT_STATE));
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }
  return JSON.parse(saved);
}

function saveHubState(state) {
  localStorage.setItem("spyboy_hub_v3", JSON.stringify(state));
}

// Generate 3000+ Cosmic Shop Catalog dynamically
function getCosmicCatalog() {
  const basePresets = [
    { id: "fx-glow", name: "Cyber Nexus Glowing Name", type: "Name Effect", price: 50, css: "fx-glow" },
    { id: "fx-rainbow", name: "Prismatic Rainbow Name", type: "Name Effect", price: 120, css: "fx-rainbow" },
    { id: "fx-gold", name: "Royal Sovereign Gold Name", type: "Name Effect", price: 80, css: "fx-gold" }
  ];
  const themes = ["Cosmic", "Inferno", "Void", "Dragon", "Neon", "Phantom", "Celestial", "Apex", "Solar", "Frost"];
  const categories = ["Nameplate", "Avatar Frame", "Profile Badge", "Kill Banner", "Chat Aura", "Lobby Title"];
  const catalog = [...basePresets];
  let idx = 1;
  for (let t = 0; t < themes.length; t++) {
    for (let c = 0; c < categories.length; c++) {
      for (let tier = 1; tier <= 50; tier++) {
        catalog.push({
          id: `cos_${idx}`,
          name: `${themes[t]} ${categories[c]} #${tier}`,
          type: categories[c],
          price: 15 + (tier % 10) * 10,
          css: tier % 3 === 0 ? "fx-rainbow" : (tier % 2 === 0 ? "fx-glow" : "fx-gold")
        });
        idx++;
      }
    }
  }
  return catalog; // 3003 items
}

function renderNavbar(activePage) {
  const state = getHubState();
  const user = state.user;
  const navHTML = `
    <div class="navbar">
      <a href="index.html" class="brand">
        <span>SPYBOY HUB</span>
        <span class="brand-badge">PRO v3</span>
      </a>
      <div>
        ${user
          ? `<a href="profile.html" class="btn btn-outline btn-sm"><span class="${user.effect || ''}">${user.username}</span> • ₹${user.deposit + user.win}</a>
             <button onclick="logoutUser()" class="btn btn-danger btn-sm">Logout</button>`
          : `<a href="index.html#login" class="btn btn-primary btn-sm">Player Login</a>`
        }
      </div>
    </div>
    <div style="background:#172554;color:#93c5fd;font-size:0.8rem;padding:6px 16px;border-bottom:1px solid #1e40af;">
      📢 ${state.siteNotice}
    </div>
    <div class="nav-links">
      <a href="index.html" class="nav-pill ${activePage==='hub'?'active':''}">🏠 Hub & SMP</a>
      <a href="tournaments.html" class="nav-pill ${activePage==='tournaments'?'active':''}">🏆 Tournaments</a>
      <a href="shop.html" class="nav-pill ${activePage==='shop'?'active':''}">✨ Cosmic Shop (3000+)</a>
      <a href="marketplace.html" class="nav-pill ${activePage==='marketplace'?'active':''}">🛡️ Escrow Market & Wallet</a>
      <a href="mods.html" class="nav-pill ${activePage==='mods'?'active':''}">🧩 Mods & Shaders</a>
      <a href="vault.html" class="nav-pill ${activePage==='vault'?'active':''}">🔐 VIP Vault</a>
      <a href="community.html" class="nav-pill ${activePage==='community'?'active':''}">⚔️ Guilds & Leaderboard</a>
      <a href="profile.html" class="nav-pill ${activePage==='profile'?'active':''}">👤 My Profile</a>
    </div>
  `;
  document.getElementById("nav-mount").innerHTML = navHTML;
}

function logoutUser() {
  const state = getHubState();
  state.user = null;
  saveHubState(state);
  window.location.href = "index.html";
}
