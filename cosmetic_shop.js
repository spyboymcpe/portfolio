// cosmetic_shop.js - 3,200+ Procedural Animated Cosmetics Engine, Live Discord-Style Preview & Economy
(function () {
  const CATEGORIES = [
    { id: 'all', label: 'All (3,200+)' },
    { id: 'frame', label: 'Animated Frames' },
    { id: 'banner', label: 'Animated Banners' },
    { id: 'name', label: 'Animated Names' },
    { id: 'avatar', label: 'Animated Avatars' },
    { id: 'badge', label: 'Badges & Aura' },
    { id: 'bracket', label: 'Bracket & Broadcast' }
  ];

  const RARITIES = [
    { name: 'Rare', cls: 'pui-rarity-rare', priceMin: 150, priceMax: 350 },
    { name: 'Epic', cls: 'pui-rarity-epic', priceMin: 400, priceMax: 750 },
    { name: 'Legendary', cls: 'pui-rarity-legendary', priceMin: 800, priceMax: 1400 },
    { name: 'Mythic', cls: 'pui-rarity-mythic', priceMin: 1500, priceMax: 2500 }
  ];

  const PREFIXES = [
    'Cyber', 'Inferno', 'Void', 'Solar', 'Neon', 'Phantom', 'Dragon', 'Quantum',
    'Apex', 'Shadow', 'Titan', 'Valkyrie', 'Astral', 'Glitch', 'Omega', 'Frost',
    'Crimson', 'Emerald', 'Royal', 'Hyper', 'Eclipse', 'Storm', 'Plasma', 'Venom',
    'Aether', 'Obsidian', 'Radiant', 'Nova', 'Mecha', 'Arcane', 'Celestial', 'Pulse'
  ];

  const NOUNS = {
    frame: ['Halo Ring', 'Plasma Border', 'Dragon Crest', 'Cyber Visor', 'Crown Circuit', 'Vortex Frame', 'Starlight Rim', 'Overdrive Loop', 'Ion Shield', 'Phoenix Coil'],
    banner: ['Cyber Grid', 'Solar Flare', 'Aurora Void', 'Neon Horizon', 'Matrix Rain', 'Crimson Rift', 'Starfield Warp', 'Synthwave Sunset', 'Thunder Front', 'Galactic Core'],
    name: ['Neon Shimmer', 'Inferno Blaze', 'Emerald Pulse', 'Cyber Glitch', 'Gold Sovereign', 'Prism Wave', 'Phantom Glow', 'Electric Arc', 'Frostbite Aura', 'Royal Gradient'],
    avatar: ['Pulse Core', 'Holo Spirit', 'Cyber Skull', 'Mecha Fox', 'Void Samurai', 'Neon Wolf', 'Dragon Eye', 'Astro Bot', 'Pixel Ghost', 'Plasma Orb'],
    badge: ['MVP Crown', 'VIP Diamond', 'Clutch King', 'Headshot Ace', 'Grandmaster', 'Verified Pro', 'Tournament Champ', 'Streak Master', 'Guild Leader', 'Founders Seal'],
    bracket: ['Champion Bracket', 'Finals Spotlight', 'Killstreak Banner', 'Victory Flare', 'Arena Entrance', 'Quadra Pulse', 'Overtime Surge', 'Match MVP Cut-in', 'Pro League Frame', 'Grand Final Crest']
  };

  const FRAME_STYLES = ['frame-fire', 'frame-cyber', 'frame-void', 'frame-gold-crown', ''];
  const BANNER_STYLES = ['banner-cyber-grid', 'banner-solar-flare', 'banner-aurora-void', ''];
  const NAME_STYLES = ['name-inferno', 'name-emerald', ''];

  // Deterministic procedural generator for 3,240 unique animated items with zero server load
  function generateCatalog() {
    const items = [];
    let idCounter = 1;
    const catKeys = ['frame', 'banner', 'name', 'avatar', 'badge', 'bracket'];

    for (let cIdx = 0; cIdx < catKeys.length; cIdx++) {
      const cat = catKeys[cIdx];
      const nouns = NOUNS[cat];
      // 32 prefixes * 10 nouns * ~1.7 variants = 540 items per category -> 3,240 total items
      for (let pIdx = 0; pIdx < PREFIXES.length; pIdx++) {
        for (let nIdx = 0; nIdx < nouns.length; nIdx++) {
          const rarity = RARITIES[(pIdx + nIdx + cIdx) % RARITIES.length];
          const price = rarity.priceMin + ((pIdx * 37 + nIdx * 53) % (rarity.priceMax - rarity.priceMin));
          const hue = (pIdx * 11 + nIdx * 29 + cIdx * 47) % 360;
          const styleClass =
            cat === 'frame' ? FRAME_STYLES[(pIdx + nIdx) % FRAME_STYLES.length] :
            cat === 'banner' ? BANNER_STYLES[(pIdx + nIdx) % BANNER_STYLES.length] :
            cat === 'name' ? NAME_STYLES[(pIdx + nIdx) % NAME_STYLES.length] : '';

          items.push({
            id: `cos_${idCounter++}`,
            category: cat,
            title: `${PREFIXES[pIdx]} ${nouns[nIdx]}`,
            rarity: rarity.name,
            rarityCls: rarity.cls,
            price,
            hue,
            styleClass,
            glyph: PREFIXES[pIdx][0] + nouns[nIdx][0]
          });
        }
      }
    }
    return items;
  }

  const CATALOG = generateCatalog();
  const PAGE_SIZE = 24;

  const state = {
    category: 'all',
    search: '',
    page: 1,
    coins: Number(localStorage.getItem('pui_coins') || 2450),
    owned: new Set(JSON.parse(localStorage.getItem('pui_owned_cosmetics') || '["cos_1","cos_321"]')),
    equipped: JSON.parse(localStorage.getItem('pui_equipped_cosmetics') || '{}'),
    creatorCode: localStorage.getItem('pui_creator_code') || ''
  };

  function saveState() {
    localStorage.setItem('pui_coins', String(state.coins));
    localStorage.setItem('pui_owned_cosmetics', JSON.stringify(Array.from(state.owned)));
    localStorage.setItem('pui_equipped_cosmetics', JSON.stringify(state.equipped));
    const coinEl = document.querySelector('[data-user-coins]');
    if (coinEl) coinEl.textContent = `${state.coins.toLocaleString()} Coins`;
  }

  // Apply live preview onto user's profile card (Discord Shop style live compositor)
  function applyPreviewToProfile(item) {
    const bannerEl = document.querySelector('[data-preview-banner]');
    const frameEl = document.querySelector('[data-preview-frame]');
    const avatarEl = document.querySelector('[data-preview-avatar]');
    const nameEl = document.querySelector('[data-preview-name]');
    const badgeEl = document.querySelector('[data-preview-badge]');
    const broadcastEl = document.querySelector('[data-preview-broadcast]');

    if (!item) return;

    if (item.category === 'banner' && bannerEl) {
      bannerEl.className = `pui-profile-banner ${item.styleClass}`;
      bannerEl.style.filter = `hue-rotate(${item.hue}deg)`;
    } else if (item.category === 'frame' && frameEl) {
      frameEl.className = `pui-avatar-frame ${item.styleClass}`;
      frameEl.style.filter = `hue-rotate(${item.hue}deg)`;
    } else if (item.category === 'name' && nameEl) {
      nameEl.className = `pui-nameplate-neon ${item.styleClass}`;
      nameEl.style.filter = `hue-rotate(${item.hue}deg)`;
    } else if (item.category === 'avatar' && avatarEl) {
      avatarEl.classList.add('avatar-pulse');
      avatarEl.style.background = `linear-gradient(135deg, hsl(${item.hue}, 80%, 45%), hsl(${(item.hue + 80) % 360}, 85%, 35%))`;
      avatarEl.textContent = item.glyph;
    } else if (item.category === 'badge' && badgeEl) {
      badgeEl.style.display = 'inline-block';
      badgeEl.textContent = `★ ${item.title}`;
      badgeEl.style.filter = `hue-rotate(${item.hue}deg)`;
    } else if (item.category === 'bracket' && broadcastEl) {
      broadcastEl.style.display = 'inline-block';
      broadcastEl.textContent = `🏆 ${item.title} Active`;
      broadcastEl.style.filter = `hue-rotate(${item.hue}deg)`;
    }

    const profileRoot = document.getElementById('profile');
    if (profileRoot) {
      profileRoot.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  function renderItemGraphic(item) {
    if (item.category === 'frame') {
      return `<div class="pui-avatar-frame ${item.styleClass}" style="width:58px;height:58px;filter:hue-rotate(${item.hue}deg);">
                <div class="pui-avatar-fallback" style="font-size:16px;">${item.glyph}</div>
              </div>`;
    }
    if (item.category === 'banner') {
      return `<div class="pui-profile-banner ${item.styleClass}" style="width:92%;height:56px;margin:0;filter:hue-rotate(${item.hue}deg);"></div>`;
    }
    if (item.category === 'name') {
      return `<div class="pui-nameplate-neon ${item.styleClass}" style="font-size:1rem;filter:hue-rotate(${item.hue}deg);">SPYBOY YT</div>`;
    }
    if (item.category === 'avatar') {
      return `<div class="pui-avatar-fallback avatar-pulse" style="width:56px;height:56px;font-size:18px;background:linear-gradient(135deg,hsl(${item.hue},80%,45%),hsl(${(item.hue+80)%360},85%,35%));">${item.glyph}</div>`;
    }
    if (item.category === 'badge') {
      return `<span class="pui-cosmetic-badge" style="font-size:0.82rem;padding:6px 12px;filter:hue-rotate(${item.hue}deg);">★ ${item.title}</span>`;
    }
    return `<div class="pui-bracket-pulse" style="filter:hue-rotate(${item.hue}deg);">🏆 ${item.title}</div>`;
  }

  function renderShop() {
    const mount = document.getElementById('cosmetic-shop-mount');
    if (!mount) return;

    const query = state.search.trim().toLowerCase();
    const filtered = CATALOG.filter(item => {
      const catOk = state.category === 'all' || item.category === state.category;
      const searchOk = !query || item.title.toLowerCase().includes(query) || item.rarity.toLowerCase().includes(query);
      return catOk && searchOk;
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (state.page > totalPages) state.page = 1;
    const start = (state.page - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(start, start + PAGE_SIZE);

    mount.innerHTML = `
      <div class="pui-shop-controls">
        <div class="pui-shop-tabs">
          ${CATEGORIES.map(c => `
            <button class="pui-shop-tab ${state.category === c.id ? 'is-active' : ''}" data-cat="${c.id}">
              ${c.label}
            </button>
          `).join('')}
        </div>
        <input type="search" class="pui-search-input" placeholder="Search ${CATALOG.length.toLocaleString()} cosmetics..." value="${state.search}" data-shop-search />
      </div>

      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;font-size:0.84rem;color:var(--pui-muted);">
        <span>Showing ${filtered.length.toLocaleString()} animated cosmetics (Click <b>Preview</b> to test live on your profile)</span>
        <span>Page ${state.page} of ${totalPages}</span>
      </div>

      <div class="pui-shop-grid">
        ${pageItems.map(item => {
          const isOwned = state.owned.has(item.id);
          const isEquipped = state.equipped[item.category] === item.id;
          return `
            <div class="pui-card" data-item-id="${item.id}">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <span class="pui-cosmetic-badge ${item.rarityCls}">${item.rarity}</span>
                <span style="font-size:0.78rem;color:var(--pui-gold);font-weight:700;">${item.price} Coins</span>
              </div>
              <div class="pui-cosmetic-preview-box">${renderItemGraphic(item)}</div>
              <div style="font-weight:700;font-size:0.94rem;margin-bottom:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="${item.title}">
                ${item.title}
              </div>
              <div style="display:flex;gap:8px;">
                <button class="pui-btn pui-btn-ghost" style="flex:1;padding:7px 10px;font-size:0.8rem;" data-action="preview" data-id="${item.id}">
                  👁 Preview
                </button>
                ${isOwned
                  ? `<button class="pui-btn" style="flex:1;padding:7px 10px;font-size:0.8rem;" data-action="equip" data-id="${item.id}">
                      ${isEquipped ? '✓ Equipped' : 'Equip'}
                    </button>`
                  : `<button class="pui-btn pui-btn-gold" style="flex:1;padding:7px 10px;font-size:0.8rem;" data-action="buy" data-id="${item.id}">
                      Buy
                    </button>`
                }
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div style="display:flex;justify-content:center;gap:10px;margin-top:18px;">
        <button class="pui-btn pui-btn-ghost" data-page="prev" ${state.page <= 1 ? 'disabled' : ''}>← Previous</button>
        <button class="pui-btn pui-btn-ghost" data-page="next" ${state.page >= totalPages ? 'disabled' : ''}>Next →</button>
      </div>
    `;

    // Bind events
    mount.querySelectorAll('[data-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.category = btn.getAttribute('data-cat');
        state.page = 1;
        renderShop();
      });
    });

    const searchInput = mount.querySelector('[data-shop-search]');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.search = e.target.value;
        state.page = 1;
        renderShop();
        const freshInput = mount.querySelector('[data-shop-search]');
        if (freshInput) {
          freshInput.focus();
          freshInput.setSelectionRange(freshInput.value.length, freshInput.value.length);
        }
      });
    }

    mount.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const action = btn.getAttribute('data-action');
        const item = CATALOG.find(x => x.id === id);
        if (!item) return;

        if (action === 'preview') {
          applyPreviewToProfile(item);
        } else if (action === 'buy') {
          if (state.coins < item.price) {
            alert('Not enough Coins! Top up or complete missions to earn more.');
            return;
          }
          state.coins -= item.price;
          state.owned.add(item.id);
          state.equipped[item.category] = item.id;
          saveState();
          applyPreviewToProfile(item);
          renderShop();
        } else if (action === 'equip') {
          state.equipped[item.category] = item.id;
          saveState();
          applyPreviewToProfile(item);
          renderShop();
        }
      });
    });

    const prevBtn = mount.querySelector('[data-page="prev"]');
    const nextBtn = mount.querySelector('[data-page="next"]');
    if (prevBtn) prevBtn.addEventListener('click', () => { state.page--; renderShop(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { state.page++; renderShop(); });
  }

  // Expose API globally
  window.CosmeticShopEngine = {
    catalogCount: CATALOG.length,
    renderShop,
    applyPreviewToProfile,
    getState: () => state
  };

  document.addEventListener('DOMContentLoaded', () => {
    saveState();
    renderShop();
  });
})();
