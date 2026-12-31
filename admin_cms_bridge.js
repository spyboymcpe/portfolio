// admin_cms_bridge.js - Clean Error Handler (No Spam) + Full Admin CMS for Promo Banner, SMP, Tournaments, Gear, Sponsors & Toggles
(function () {
  const TOAST_COOLDOWN_MS = 4000;
  const recentErrors = new Map();

  function showCleanToast(message, type = 'error') {
    const key = `${type}:${message}`;
    const now = Date.now();
    if (recentErrors.has(key) && now - recentErrors.get(key) < TOAST_COOLDOWN_MS) {
      return;
    }
    recentErrors.set(key, now);

    let container = document.getElementById('pui-toast-stack');
    if (!container) {
      container = document.createElement('div');
      container.id = 'pui-toast-stack';
      container.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:99999;display:flex;flex-direction:column;gap:8px;max-width:340px;';
      document.body.appendChild(container);
    }

    while (container.children.length >= 2) {
      container.removeChild(container.firstChild);
    }

    const toast = document.createElement('div');
    toast.style.cssText = `
      background:${type === 'error' ? 'rgba(127,29,29,0.95)' : 'rgba(20,83,45,0.95)'};
      color:#fff;border:1px solid rgba(255,255,255,0.18);border-radius:10px;
      padding:10px 14px;font-size:0.84rem;display:flex;align-items:center;gap:10px;
      box-shadow:0 10px 25px rgba(0,0,0,0.45);
    `;
    const span = document.createElement('span');
    span.textContent = message;
    const btn = document.createElement('button');
    btn.textContent = 'Dismiss';
    btn.style.cssText = 'background:transparent;color:#fff;border:1px solid rgba(255,255,255,0.4);border-radius:6px;padding:3px 8px;cursor:pointer;font-size:0.75rem;';
    btn.onclick = () => toast.remove();
    toast.append(span, btn);
    container.appendChild(toast);

    setTimeout(() => { if (toast.parentNode) toast.remove(); }, 5000);
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  const DEFAULT_CMS = {
    toggles: {
      promoBanner: true,
      smpSection: true,
      tournamentsSection: true,
      gearSection: true,
      sponsorsSection: true,
      leaderboardSection: true,
      cosmeticShop: true,
      marketplace: true,
      vipSystem: true,
      escrowSystem: true
    },
    promoBanner: {
      title: 'SEASON 20 SMP & RANKED FINALS',
      subtitle: 'Join official SMP servers, tournaments, sponsors, and animated cosmetic shop.',
      ctaText: 'Join SMP',
      ctaLink: '#smp-section'
    },
    smpServers: [
      { id: 'smp_1', name: 'SPYBOY Survival SMP', ip: 'play.spyboymcpe.org', version: '1.21.x', status: 'Online' },
      { id: 'smp_2', name: 'Lifesteal Arena SMP', ip: 'ls.spyboymcpe.org', version: '1.21.x', status: 'Online' }
    ],
    tournaments: [
      { id: 'trn_1', title: 'Weekend Squad Cup', prize: '₹5,000', schedule: 'Sat 8:00 PM IST', status: 'Open' },
      { id: 'trn_2', title: 'Solo PvP Championship', prize: '₹2,500', schedule: 'Sun 6:00 PM IST', status: 'Registration' }
    ],
    gearItems: [
      { id: 'gear_1', name: 'Apex Pro Gaming Headset', price: '₹1,899', tag: 'Audio' },
      { id: 'gear_2', name: 'Zero-Latency Mechanical Pad', price: '₹999', tag: 'Desk' }
    ],
    sponsors: [
      { id: 'sp_1', name: 'NeonVolt Energy', tagline: 'Official Broadcast & Arena Partner', link: '#sponsors-section' },
      { id: 'sp_2', name: 'CloudNode Hosting', tagline: 'Low-Ping SMP Infrastructure', link: '#smp-section' }
    ]
  };

  function loadCMS() {
    try {
      const saved = JSON.parse(localStorage.getItem('pui_admin_cms_v2') || localStorage.getItem('pui_admin_cms_v1') || 'null');
      return {
        ...DEFAULT_CMS,
        ...(saved || {}),
        toggles: { ...DEFAULT_CMS.toggles, ...((saved && saved.toggles) || {}) },
        promoBanner: { ...DEFAULT_CMS.promoBanner, ...((saved && saved.promoBanner) || {}) },
        smpServers: Array.isArray(saved && saved.smpServers) ? saved.smpServers : DEFAULT_CMS.smpServers,
        tournaments: Array.isArray(saved && saved.tournaments) ? saved.tournaments : DEFAULT_CMS.tournaments,
        gearItems: Array.isArray(saved && saved.gearItems) ? saved.gearItems : DEFAULT_CMS.gearItems,
        sponsors: Array.isArray(saved && saved.sponsors) ? saved.sponsors : DEFAULT_CMS.sponsors
      };
    } catch (_) {
      return DEFAULT_CMS;
    }
  }

  function saveCMS(cms) {
    try {
      localStorage.setItem('pui_admin_cms_v2', JSON.stringify(cms));
      localStorage.setItem('pui_admin_cms_v1', JSON.stringify(cms));
    } catch (_) {}
    applyCMS(cms);
  }

  function applyCMS(cms) {
    const map = {
      promoBanner: '[data-cms-section="promoBanner"]',
      smpSection: '[data-cms-section="smpSection"]',
      tournamentsSection: '[data-cms-section="tournamentsSection"]',
      gearSection: '[data-cms-section="gearSection"]',
      sponsorsSection: '[data-cms-section="sponsorsSection"]',
      leaderboardSection: '[data-cms-section="leaderboardSection"]',
      cosmeticShop: '#shop',
      marketplace: '#marketplace',
      vipSystem: '[data-cms-card="vip"]',
      escrowSystem: '[data-cms-card="escrow"]'
    };
    Object.entries(map).forEach(([key, selector]) => {
      document.querySelectorAll(selector).forEach(el => {
        el.style.display = cms.toggles[key] === false ? 'none' : '';
      });
    });

    const bannerTitle = document.querySelector('[data-promo-title]');
    const bannerSub = document.querySelector('[data-promo-subtitle]');
    const bannerCta = document.querySelector('[data-promo-cta]');
    if (bannerTitle) bannerTitle.textContent = cms.promoBanner.title;
    if (bannerSub) bannerSub.textContent = cms.promoBanner.subtitle;
    if (bannerCta) {
      bannerCta.textContent = cms.promoBanner.ctaText || 'Open';
      bannerCta.setAttribute('href', cms.promoBanner.ctaLink || '#smp-section');
    }

    const smpMount = document.getElementById('smp-servers-mount');
    if (smpMount) {
      smpMount.innerHTML = cms.smpServers.map(s => `
        <div class="pui-card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="pui-pill-tag">${escapeHtml(s.status || 'Online')}</span>
            <span style="font-size:0.78rem;color:var(--pui-muted);">${escapeHtml(s.version || '1.21.x')}</span>
          </div>
          <h4 style="margin:10px 0 4px;">${escapeHtml(s.name)}</h4>
          <div style="font-size:0.84rem;color:var(--pui-accent);margin-bottom:10px;">IP: ${escapeHtml(s.ip)}</div>
          <button class="pui-btn pui-btn-ghost" style="width:100%;" data-copy-ip="${escapeHtml(s.ip)}">Copy Server IP</button>
        </div>
      `).join('');
      smpMount.querySelectorAll('[data-copy-ip]').forEach(btn => {
        btn.addEventListener('click', () => {
          const ip = btn.getAttribute('data-copy-ip');
          if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ip);
          showCleanToast('Copied IP: ' + ip, 'success');
        });
      });
    }

    const trnMount = document.getElementById('tournaments-mount');
    if (trnMount) {
      trnMount.innerHTML = cms.tournaments.map(t => `
        <div class="pui-card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="pui-cosmetic-badge pui-rarity-epic">${escapeHtml(t.status || 'Open')}</span>
            <span style="font-weight:700;color:var(--pui-gold);">${escapeHtml(t.prize)}</span>
          </div>
          <h4 style="margin:10px 0 4px;">${escapeHtml(t.title)}</h4>
          <div style="font-size:0.84rem;color:var(--pui-muted);">${escapeHtml(t.schedule)}</div>
        </div>
      `).join('');
    }

    const gearMount = document.getElementById('gear-mount');
    if (gearMount) {
      gearMount.innerHTML = cms.gearItems.map(g => `
        <div class="pui-card">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="pui-cosmetic-badge pui-rarity-rare">${escapeHtml(g.tag || 'Gear')}</span>
            <span style="font-weight:700;color:var(--pui-gold);">${escapeHtml(g.price)}</span>
          </div>
          <h4 style="margin:10px 0 4px;">${escapeHtml(g.name)}</h4>
        </div>
      `).join('');
    }

    const spMount = document.getElementById('sponsors-mount');
    if (spMount) {
      spMount.innerHTML = cms.sponsors.map(sp => `
        <div class="pui-card">
          <span class="pui-cosmetic-badge pui-rarity-legendary">Sponsor</span>
          <h4 style="margin:10px 0 4px;">${escapeHtml(sp.name)}</h4>
          <div style="font-size:0.84rem;color:var(--pui-muted);">${escapeHtml(sp.tagline)}</div>
        </div>
      `).join('');
    }
  }

  function renderAdminCMSPanel(cms) {
    const mount = document.getElementById('admin-cms-mount');
    if (!mount) return;

    mount.innerHTML = `
      <div class="pui-card" style="margin-bottom:16px;">
        <h3 style="margin:0 0 10px;">Feature Toggles (ON / OFF User Panel Sections)</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;">
          ${Object.entries(cms.toggles).map(([k, val]) => `
            <label style="display:flex;align-items:center;gap:8px;background:rgba(15,23,42,0.7);padding:10px;border-radius:10px;cursor:pointer;">
              <input type="checkbox" data-cms-toggle="${escapeHtml(k)}" ${val ? 'checked' : ''} />
              <span style="font-size:0.86rem;font-weight:600;">${escapeHtml(k)}</span>
            </label>
          `).join('')}
        </div>
      </div>

      <div class="pui-econ-grid" style="margin-bottom:16px;">
        <form id="admin-promo-form" class="pui-card" style="display:grid;gap:8px;">
          <h3 style="margin:0;">Edit Promo Banner</h3>
          <input name="title" class="pui-search-input" value="${escapeHtml(cms.promoBanner.title)}" placeholder="Banner Title" required />
          <input name="subtitle" class="pui-search-input" value="${escapeHtml(cms.promoBanner.subtitle)}" placeholder="Banner Subtitle" required />
          <input name="ctaText" class="pui-search-input" value="${escapeHtml(cms.promoBanner.ctaText)}" placeholder="Button Text" required />
          <button class="pui-btn" type="submit">Save Promo Banner</button>
        </form>

        <form id="admin-smp-form" class="pui-card" style="display:grid;gap:8px;">
          <h3 style="margin:0;">Add SMP Server</h3>
          <input name="name" class="pui-search-input" placeholder="SMP Name" required />
          <input name="ip" class="pui-search-input" placeholder="Server IP (e.g. play.smp.org)" required />
          <input name="version" class="pui-search-input" value="1.21.x" placeholder="Version" required />
          <button class="pui-btn pui-btn-gold" type="submit">+ Add SMP Server</button>
        </form>

        <form id="admin-tournament-form" class="pui-card" style="display:grid;gap:8px;">
          <h3 style="margin:0;">Add Tournament</h3>
          <input name="title" class="pui-search-input" placeholder="Tournament Title" required />
          <input name="prize" class="pui-search-input" placeholder="Prize Pool (e.g. ₹5,000)" required />
          <input name="schedule" class="pui-search-input" placeholder="Schedule (e.g. Sun 8 PM)" required />
          <button class="pui-btn" type="submit">+ Add Tournament</button>
        </form>

        <form id="admin-gear-form" class="pui-card" style="display:grid;gap:8px;">
          <h3 style="margin:0;">Add Gear Item</h3>
          <input name="name" class="pui-search-input" placeholder="Gear Name" required />
          <input name="price" class="pui-search-input" placeholder="Price (e.g. ₹1,499)" required />
          <input name="tag" class="pui-search-input" value="Pro Gear" placeholder="Category Tag" required />
          <button class="pui-btn" type="submit">+ Add Gear</button>
        </form>

        <form id="admin-sponsor-form" class="pui-card" style="display:grid;gap:8px;">
          <h3 style="margin:0;">Add Sponsor</h3>
          <input name="name" class="pui-search-input" placeholder="Sponsor Name" required />
          <input name="tagline" class="pui-search-input" placeholder="Sponsor Tagline" required />
          <button class="pui-btn pui-btn-gold" type="submit">+ Add Sponsor</button>
        </form>
      </div>

      <div class="pui-econ-grid">
        <div class="pui-card">
          <h4 style="margin:0 0 8px;">SMP List (${cms.smpServers.length})</h4>
          ${cms.smpServers.map(s => `<div style="display:flex;justify-content:space-between;align-items:center;padding:4px 0;font-size:0.84rem;"><span>${escapeHtml(s.name)}</span><button class="pui-btn pui-btn-ghost" style="padding:3px 8px;font-size:0.74rem;" data-del-list="smpServers" data-id="${escapeHtml(s.id)}">Delete</button></div>`).join('')}
        </div>
        <div class="pui-card">
          <h4 style="margin:0 0 8px;">Tournaments (${cms.tournaments.length})</h4>
          ${cms.tournaments.map(t => `<div style="display:flex;justify-content:space-between;align-items:center;padding:4px 0;font-size:0.84rem;"><span>${escapeHtml(t.title)}</span><button class="pui-btn pui-btn-ghost" style="padding:3px 8px;font-size:0.74rem;" data-del-list="tournaments" data-id="${escapeHtml(t.id)}">Delete</button></div>`).join('')}
        </div>
        <div class="pui-card">
          <h4 style="margin:0 0 8px;">Gear (${cms.gearItems.length})</h4>
          ${cms.gearItems.map(g => `<div style="display:flex;justify-content:space-between;align-items:center;padding:4px 0;font-size:0.84rem;"><span>${escapeHtml(g.name)}</span><button class="pui-btn pui-btn-ghost" style="padding:3px 8px;font-size:0.74rem;" data-del-list="gearItems" data-id="${escapeHtml(g.id)}">Delete</button></div>`).join('')}
        </div>
        <div class="pui-card">
          <h4 style="margin:0 0 8px;">Sponsors (${cms.sponsors.length})</h4>
          ${cms.sponsors.map(sp => `<div style="display:flex;justify-content:space-between;align-items:center;padding:4px 0;font-size:0.84rem;"><span>${escapeHtml(sp.name)}</span><button class="pui-btn pui-btn-ghost" style="padding:3px 8px;font-size:0.74rem;" data-del-list="sponsors" data-id="${escapeHtml(sp.id)}">Delete</button></div>`).join('')}
        </div>
      </div>
    `;

    mount.querySelectorAll('[data-cms-toggle]').forEach(cb => {
      cb.addEventListener('change', () => {
        const key = cb.getAttribute('data-cms-toggle');
        cms.toggles[key] = cb.checked;
        saveCMS(cms);
        showCleanToast(`Updated ${key}: ${cb.checked ? 'ON' : 'OFF'}`, 'success');
      });
    });

    const promoForm = document.getElementById('admin-promo-form');
    if (promoForm) {
      promoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(promoForm);
        cms.promoBanner = {
          title: String(fd.get('title') || '').trim(),
          subtitle: String(fd.get('subtitle') || '').trim(),
          ctaText: String(fd.get('ctaText') || 'Open').trim(),
          ctaLink: '#smp-section'
        };
        saveCMS(cms);
        showCleanToast('Promo Banner updated!', 'success');
      });
    }

    const bindAdd = (formId, key, builder, label) => {
      const form = document.getElementById(formId);
      if (!form) return;
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        cms[key].push(builder(new FormData(form)));
        saveCMS(cms);
        renderAdminCMSPanel(cms);
        showCleanToast(`${label} added!`, 'success');
      });
    };

    bindAdd('admin-smp-form', 'smpServers', fd => ({
      id: 'smp_' + Date.now(),
      name: String(fd.get('name') || '').trim(),
      ip: String(fd.get('ip') || '').trim(),
      version: String(fd.get('version') || '1.21.x').trim(),
      status: 'Online'
    }), 'SMP Server');

    bindAdd('admin-tournament-form', 'tournaments', fd => ({
      id: 'trn_' + Date.now(),
      title: String(fd.get('title') || '').trim(),
      prize: String(fd.get('prize') || '').trim(),
      schedule: String(fd.get('schedule') || '').trim(),
      status: 'Open'
    }), 'Tournament');

    bindAdd('admin-gear-form', 'gearItems', fd => ({
      id: 'gear_' + Date.now(),
      name: String(fd.get('name') || '').trim(),
      price: String(fd.get('price') || '').trim(),
      tag: String(fd.get('tag') || 'Gear').trim()
    }), 'Gear Item');

    bindAdd('admin-sponsor-form', 'sponsors', fd => ({
      id: 'sp_' + Date.now(),
      name: String(fd.get('name') || '').trim(),
      tagline: String(fd.get('tagline') || '').trim(),
      link: '#sponsors-section'
    }), 'Sponsor');

    mount.querySelectorAll('[data-del-list]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-del-list');
        const id = btn.getAttribute('data-id');
        if (!Array.isArray(cms[key])) return;
        cms[key] = cms[key].filter(item => item.id !== id);
        saveCMS(cms);
        renderAdminCMSPanel(cms);
        showCleanToast('Removed item!', 'success');
      });
    });
  }

  async function syncFirestoreCMS(cms) {
    try {
      if (!window.db || !window.db.collection) return;
      const snap = await window.db.collection('site_config').doc('cms').get();
      if (snap.exists) {
        const merged = { ...cms, ...snap.data() };
        saveCMS(merged);
        renderAdminCMSPanel(merged);
      }
    } catch (err) {
      const code = (err && (err.code || err.message || '')).toString();
      if (code.includes('permission-denied')) return;
    }
  }

  window.AdminCMSBridge = {
    showCleanToast,
    loadCMS,
    saveCMS,
    syncToFirestore: async function () {
      const cms = loadCMS();
      try {
        if (window.db && window.db.collection) {
          await window.db.collection('site_config').doc('cms').set(cms, { merge: true });
          showCleanToast('Synced Admin CMS to Firestore!', 'success');
        } else {
          showCleanToast('Saved locally (Firestore db not initialized).', 'success');
        }
      } catch (err) {
        showCleanToast('Firestore sync blocked: check Admin role in users/{uid}', 'error');
      }
    }
  };

  document.addEventListener('DOMContentLoaded', () => {
    const cms = loadCMS();
    applyCMS(cms);
    renderAdminCMSPanel(cms);
    syncFirestoreCMS(cms);
  });
})();
