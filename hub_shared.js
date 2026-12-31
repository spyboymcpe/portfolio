/**
 * hub_shared.js - Shared state, safe navbar & XSS-free helpers for standalone pages
 */
(function (global) {
  'use strict';

  const DEFAULT_STATE = {
    user: {
      username: 'Spyboy',
      email: 'player@spyboy.gg',
      guild: 'SB-ELITE',
      xp: 1250,
      bio: 'Competitive FF & MCPE Arena Player.',
      deposit: 500,
      win: 250,
      effect: 'fx-glow',
      inventory: []
    },
    tournaments: [
      { id: 101, title: 'FF 4v4 Clash Squad Cup', game: 'Free Fire', mode: '4v4', category: 'Battle Royale', prize: 500, entry: 20, rules: 'No emulator, max 4 per squad, room ID shared 10m prior.', link: 'tournament.html' },
      { id: 102, title: 'MCPE 1v1 Crystal PvP Duel', game: 'Minecraft', mode: '1v1', category: '1v1 Duel', prize: 300, entry: 10, rules: 'Standard kit, 3 rounds, no external macros.', link: 'tournament.html' },
      { id: 103, title: 'SpyBoy Lifesteal SMP War', game: 'Minecraft SMP', mode: 'SMP', category: 'SMP Wars', prize: 1000, entry: 0, rules: 'Season 4 guild conquest, verified accounts only.', link: 'tournament.html' }
    ],
    marketplace: [
      { id: 201, title: 'FF Level 72 Evo Max Account', game: 'Free Fire', status: 'Verified', price: 1499, desc: 'Full bind transfer via Admin Escrow (4.5% fee).' },
      { id: 202, title: 'Minecraft Java + Bedrock Cape ID', game: 'Minecraft', status: 'Verified', price: 899, desc: 'Clean migration history, instant inbox delivery.' }
    ],
    mods: [
      { id: 301, title: 'Sodium + Iris 1.21 FPS Pack', type: 'Modpack', version: '1.21', downloads: '14.2K', price: 0, desc: 'Boosts FPS up to 2.5x with lightweight shaders.', link: 'https://modrinth.com/mod/sodium' },
      { id: 302, title: 'Bare Bones PvP 16x Texture', type: 'Texture Pack', version: '1.20+', downloads: '9.8K', price: 0, desc: 'Clean low-fire PvP textures for competitive play.', link: 'https://www.curseforge.com/minecraft/texture-packs/bare-bones' }
    ],
    guilds: [
      { name: 'SpyBoy Vanguard', tag: 'SBVG', leader: 'Spyboy', members: 24, points: 4850 },
      { name: 'Nether Knights', tag: 'NTHK', leader: 'Kuro', members: 19, points: 3920 },
      { name: 'Apex Raiders', tag: 'APXR', leader: 'Vex', members: 16, points: 3410 }
    ],
    disputes: [
      { id: 1, match: 'FF Clash #14', user: 'Kuro', reason: 'Opponent used unauthorized third-party tool in Round 3.', status: 'Under Review' }
    ],
    vaultItems: [
      { id: 401, title: 'Custom Lifesteal SMP Server Setup', rarity: 'Mythic VIP', price: 199, desc: 'Pre-configured plugins, anti-cheat & tournament arena.' },
      { id: 402, title: 'Pro FF Tournament Overlay & HUD', rarity: 'Gold VIP', price: 99, desc: '4K stream widgets and low-latency HUD preset.' }
    ]
  };

  function getHubState() {
    try {
      const raw = localStorage.getItem('spyboy_hub_state_v1');
      if (raw) {
        const parsed = JSON.parse(raw);
        return { ...DEFAULT_STATE, ...parsed };
      }
    } catch {}
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  function saveHubState(state) {
    try {
      localStorage.setItem('spyboy_hub_state_v1', JSON.stringify(state));
    } catch {}
  }

  function renderNavbar(active) {
    const mount = document.getElementById('nav-mount');
    if (!mount) return;
    mount.replaceChildren();
    const nav = document.createElement('div');
    nav.className = 'nav-links';
    nav.setAttribute('role', 'navigation');
    nav.setAttribute('aria-label', 'Main navigation');
    const items = [
      ['tournament.html', 'Arena Hub', 'arena'],
      ['tournaments.html', 'Tournaments', 'tournaments'],
      ['shop.html', 'Cosmic Shop', 'shop'],
      ['marketplace.html', 'Escrow Market', 'marketplace'],
      ['mods.html', 'Mods', 'mods'],
      ['community.html', 'Community', 'community'],
      ['vault.html', 'VIP Vault', 'vault'],
      ['profile.html', 'Profile', 'profile']
    ];
    items.forEach(([href, label, key]) => {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = label;
      a.className = 'nav-pill' + (active === key ? ' active' : '');
      if (active === key) a.setAttribute('aria-current', 'page');
      nav.appendChild(a);
    });
    mount.appendChild(nav);
  }

  global.getHubState = getHubState;
  global.saveHubState = saveHubState;
  global.renderNavbar = renderNavbar;
})(typeof window !== 'undefined' ? window : globalThis);
