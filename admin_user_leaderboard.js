// admin_user_leaderboard.js
// Admin User Management (view, add, edit, +/- points & coins, delete players)
// + Fixed Live Leaderboard Display for User Panel
// Keeps all existing UI updates and firestore.rules security intact.

(function () {
  const STORAGE_KEY = 'pui_players_db_v1';

  const DEFAULT_PLAYERS = [
    { id: 'u_1', name: 'SPYBOY YT', points: 4850, coins: 2450, role: 'player', level: 24, status: 'Active' },
    { id: 'u_2', name: 'ShadowKiller', points: 4320, coins: 1890, role: 'player', level: 21, status: 'Active' },
    { id: 'u_3', name: 'CreeperKing', points: 3980, coins: 1520, role: 'player', level: 19, status: 'Active' },
    { id: 'u_4', name: 'PixelNinja', points: 3610, coins: 1200, role: 'player', level: 17, status: 'Active' },
    { id: 'u_5', name: 'RedstonePro', points: 2940, coins: 980, role: 'player', level: 14, status: 'Active' }
  ];

  function showToast(msg, type = 'success') {
    if (window.AdminCMSBridge && typeof window.AdminCMSBridge.showCleanToast === 'function') {
      window.AdminCMSBridge.showCleanToast(msg, type);
      return;
    }
    let stack = document.getElementById('pui-toast-stack');
    if (!stack) {
      stack = document.createElement('div');
      stack.id = 'pui-toast-stack';
      stack.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:99999;display:flex;flex-direction:column;gap:8px;max-width:340px;';
      document.body.appendChild(stack);
    }
    const toast = document.createElement('div');
    toast.style.cssText =
      'background:' + (type === 'error' ? 'rgba(127,29,29,0.95)' : 'rgba(20,83,45,0.95)') +
      ';color:#fff;border:1px solid rgba(255,255,255,0.18);border-radius:10px;padding:10px 14px;font-size:0.84rem;box-shadow:0 10px 25px rgba(0,0,0,0.45);';
    toast.textContent = msg;
    stack.appendChild(toast);
    setTimeout(() => { if (toast.parentNode) toast.remove(); }, 4000);
  }

  function loadPlayers() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (Array.isArray(saved) && saved.length > 0) return saved;
    } catch (_) {}
    return DEFAULT_PLAYERS.map(p => ({ ...p }));
  }

  function savePlayers(players) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(players));
    } catch (_) {}
    renderLeaderboard(players);
    renderAdminUserManager(players);
  }

  function getSortedPlayers(players) {
    return [...players].sort((a, b) => (Number(b.points) || 0) - (Number(a.points) || 0));
  }

  async function syncPlayerToFirestore(player, action) {
    try {
      if (!window.db || !window.db.collection) return;
      const ref = window.db.collection('users').doc(player.id);
      if (action === 'delete') {
        await ref.delete();
      } else {
        await ref.set({
          displayName: player.name,
          points: Number(player.points) || 0,
          coins: Number(player.coins) || 0,
          level: Number(player.level) || 1,
          status: player.status || 'Active',
          updatedAt: new Date()
        }, { merge: true });
      }
    } catch (err) {
      const code = (err && (err.code || err.message || '')).toString();
      if (code.includes('permission-denied')) {
        showToast('Firestore sync blocked: admin privileges required by security rules.', 'error');
      }
    }
  }

  function renderLeaderboard(players) {
    const mount = document.getElementById('leaderboard-mount') || document.getElementById('user-leaderboard');
    if (!mount) return;
    const sorted = getSortedPlayers(players);

    if (sorted.length === 0) {
      mount.innerHTML = '<div class="pui-card" style="text-align:center;color:var(--pui-muted);">No players on the leaderboard yet.</div>';
      return;
    }

    const rows = sorted.map((p, idx) => {
      const rank = idx + 1;
      const badge = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : '#' + rank;
      const accent = rank <= 3 ? 'color:var(--pui-gold);font-weight:800;' : 'color:var(--pui-muted);';
      return `
        <tr style="border-bottom:1px solid rgba(148,163,184,0.14);">
          <td style="padding:10px 8px;${accent}">${badge}</td>
          <td style="padding:10px 8px;font-weight:600;">${escapeHtml(p.name)}</td>
          <td style="padding:10px 8px;color:var(--pui-accent);font-weight:700;">${Number(p.points || 0).toLocaleString()} pts</td>
          <td style="padding:10px 8px;color:var(--pui-gold);font-weight:600;">${Number(p.coins || 0).toLocaleString()} coins</td>
          <td style="padding:10px 8px;color:var(--pui-muted);">Lv. ${Number(p.level || 1)}</td>
        </tr>
      `;
    }).join('');

    mount.innerHTML = `
      <div class="pui-card" style="overflow-x:auto;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <h3 style="margin:0;">🏆 Live Leaderboard</h3>
          <span style="font-size:0.78rem;color:var(--pui-muted);">${sorted.length} players</span>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:0.9rem;text-align:left;">
          <thead>
            <tr style="border-bottom:1px solid rgba(148,163,184,0.28);color:var(--pui-muted);font-size:0.78rem;text-transform:uppercase;">
              <th style="padding:8px;">Rank</th>
              <th style="padding:8px;">Player</th>
              <th style="padding:8px;">Points</th>
              <th style="padding:8px;">Coins</th>
              <th style="padding:8px;">Level</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    `;
  }

  function renderAdminUserManager(players) {
    const mount = document.getElementById('admin-users-mount') || document.getElementById('admin-user-management');
    if (!mount) return;
    const sorted = getSortedPlayers(players);

    const rows = sorted.map(p => `
      <tr data-player-id="${escapeHtml(p.id)}" style="border-bottom:1px solid rgba(148,163,184,0.14);">
        <td style="padding:8px;font-weight:600;">${escapeHtml(p.name)}</td>
        <td style="padding:8px;color:var(--pui-accent);">${Number(p.points || 0).toLocaleString()}</td>
        <td style="padding:8px;color:var(--pui-gold);">${Number(p.coins || 0).toLocaleString()}</td>
        <td style="padding:8px;">Lv. ${Number(p.level || 1)}</td>
        <td style="padding:8px;">
          <div style="display:flex;flex-wrap:wrap;gap:4px;">
            <button class="pui-btn pui-btn-ghost" data-act="add-pts" data-id="${escapeHtml(p.id)}" data-val="100">+100 pts</button>
            <button class="pui-btn pui-btn-ghost" data-act="sub-pts" data-id="${escapeHtml(p.id)}" data-val="100">-100 pts</button>
            <button class="pui-btn pui-btn-ghost" data-act="add-coins" data-id="${escapeHtml(p.id)}" data-val="50">+50 coins</button>
            <button class="pui-btn pui-btn-ghost" data-act="sub-coins" data-id="${escapeHtml(p.id)}" data-val="50">-50 coins</button>
            <button class="pui-btn" style="background:#dc2626;" data-act="delete" data-id="${escapeHtml(p.id)}">Delete</button>
          </div>
        </td>
      </tr>
    `).join('');

    mount.innerHTML = `
      <div class="pui-card" style="margin-bottom:16px;">
        <h3 style="margin:0 0 10px;">➕ Add New Player</h3>
        <form id="admin-add-player-form" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
          <input name="name" class="pui-search-input" placeholder="Player Name" required style="flex:1;min-width:150px;" />
          <input name="points" type="number" class="pui-search-input" placeholder="Points" value="0" min="0" style="width:100px;" />
          <input name="coins" type="number" class="pui-search-input" placeholder="Coins" value="0" min="0" style="width:100px;" />
          <input name="level" type="number" class="pui-search-input" placeholder="Level" value="1" min="1" style="width:80px;" />
          <button class="pui-btn" type="submit">Add Player</button>
        </form>
      </div>

      <div class="pui-card" style="overflow-x:auto;">
        <h3 style="margin:0 0 12px;">👥 Manage Players (${sorted.length})</h3>
        <table style="width:100%;border-collapse:collapse;font-size:0.88rem;text-align:left;">
          <thead>
            <tr style="border-bottom:1px solid rgba(148,163,184,0.28);color:var(--pui-muted);font-size:0.78rem;text-transform:uppercase;">
              <th style="padding:8px;">Player</th>
              <th style="padding:8px;">Points</th>
              <th style="padding:8px;">Coins</th>
              <th style="padding:8px;">Level</th>
              <th style="padding:8px;">Actions</th>
            </tr>
          </thead>
          <tbody>${rows || '<tr><td colspan="5" style="padding:12px;color:var(--pui-muted);">No players found.</td></tr>'}</tbody>
        </table>
      </div>
    `;

    const addForm = document.getElementById('admin-add-player-form');
    if (addForm) {
      addForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fd = new FormData(addForm);
        const name = String(fd.get('name') || '').trim();
        if (!name) return;
        const newPlayer = {
          id: 'u_' + Date.now(),
          name,
          points: Math.max(0, Number(fd.get('points')) || 0),
          coins: Math.max(0, Number(fd.get('coins')) || 0),
          level: Math.max(1, Number(fd.get('level')) || 1),
          role: 'player',
          status: 'Active'
        };
        const current = loadPlayers();
        current.push(newPlayer);
        savePlayers(current);
        syncPlayerToFirestore(newPlayer, 'upsert');
        showToast('Added player: ' + name, 'success');
      });
    }

    mount.querySelectorAll('button[data-act]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const act = btn.getAttribute('data-act');
        const val = Number(btn.getAttribute('data-val')) || 0;
        let current = loadPlayers();
        const idx = current.findIndex(p => p.id === id);
        if (idx === -1) return;

        if (act === 'delete') {
          const removed = current.splice(idx, 1)[0];
          savePlayers(current);
          syncPlayerToFirestore(removed, 'delete');
          showToast('Deleted player: ' + removed.name, 'success');
          return;
        }

        const p = current[idx];
        if (act === 'add-pts') p.points = Math.max(0, (Number(p.points) || 0) + val);
        if (act === 'sub-pts') p.points = Math.max(0, (Number(p.points) || 0) - val);
        if (act === 'add-coins') p.coins = Math.max(0, (Number(p.coins) || 0) + val);
        if (act === 'sub-coins') p.coins = Math.max(0, (Number(p.coins) || 0) - val);

        savePlayers(current);
        syncPlayerToFirestore(p, 'upsert');
        showToast('Updated ' + p.name + ': ' + p.points + ' pts, ' + p.coins + ' coins', 'success');
      });
    });
  }

  function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  window.AdminUserLeaderboard = {
    loadPlayers,
    savePlayers,
    renderLeaderboard,
    renderAdminUserManager
  };

  document.addEventListener('DOMContentLoaded', () => {
    const players = loadPlayers();
    renderLeaderboard(players);
    renderAdminUserManager(players);
  });
})();
