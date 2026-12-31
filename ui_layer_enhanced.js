// ui_layer_enhanced.js - Gaming UI Interactions, Profile XP Bar, Escrow, Boosts, VIP & Creator Referral System
(function () {
  document.addEventListener('DOMContentLoaded', () => {
    // 1. GPU-Accelerated Sidebar Toggle
    const sidebar = document.querySelector('.pui-sidebar');
    const backdrop = document.querySelector('.pui-sidebar-backdrop');
    const toggleBtns = document.querySelectorAll('[data-toggle-sidebar]');

    function setSidebar(open) {
      if (!sidebar || !backdrop) return;
      sidebar.classList.toggle('is-open', open);
      backdrop.classList.toggle('is-open', open);
    }

    toggleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const isOpen = sidebar && sidebar.classList.contains('is-open');
        setSidebar(!isOpen);
      });
    });

    if (backdrop) {
      backdrop.addEventListener('click', () => setSidebar(false));
    }

    document.querySelectorAll('.pui-sidebar-item').forEach(link => {
      link.addEventListener('click', () => {
        document.querySelectorAll('.pui-sidebar-item').forEach(i => i.classList.remove('is-active'));
        link.classList.add('is-active');
        setSidebar(false);
      });
    });

    // 2. Smooth Profile XP Progress Bar Animation
    requestAnimationFrame(() => {
      document.querySelectorAll('.pui-level-fill[data-xp-percent]').forEach(bar => {
        const pct = Math.min(100, Math.max(0, Number(bar.getAttribute('data-xp-percent')) || 0));
        bar.style.width = `${pct}%`;
      });
    });

    // 3. Creator Referral Code Activation
    const creatorForm = document.getElementById('creator-code-form');
    const creatorStatus = document.getElementById('creator-code-status');
    const savedCode = localStorage.getItem('pui_creator_code');
    if (savedCode && creatorStatus) {
      creatorStatus.textContent = `Active Creator Code: ${savedCode.toUpperCase()} (5% Creator Share Enabled)`;
    }
    if (creatorForm) {
      creatorForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = creatorForm.querySelector('input[name="creatorCode"]');
        const code = (input ? input.value : '').trim().toUpperCase();
        if (!code || code.length < 3) return;
        localStorage.setItem('pui_creator_code', code);
        if (creatorStatus) {
          creatorStatus.textContent = `Active Creator Code: ${code} (5% Creator Share Enabled)`;
        }
      });
    }

    // 4. Listing Boost Simulation (Client Preview + Firestore Payload Ready)
    document.querySelectorAll('[data-boost-listing]').forEach(btn => {
      btn.addEventListener('click', () => {
        const card = btn.closest('.pui-card');
        if (!card) return;
        card.classList.add('is-boosted');
        btn.textContent = '⚡ Boosted (Top Slot)';
        btn.disabled = true;
      });
    });

    // 5. VIP Subscription Activation Handler
    const vipBtn = document.getElementById('activate-vip-btn');
    const vipBadge = document.getElementById('vip-status-badge');
    if (localStorage.getItem('pui_vip_active') === '1' && vipBadge) {
      vipBadge.textContent = 'VIP Active';
    }
    if (vipBtn) {
      vipBtn.addEventListener('click', () => {
        localStorage.setItem('pui_vip_active', '1');
        if (vipBadge) vipBadge.textContent = 'VIP Active';
        vipBtn.textContent = '✓ VIP Membership Active';
        vipBtn.disabled = true;
      });
    }

    // 6. Escrow Protection Calculator (5% Platform Fee)
    const escrowAmountInput = document.getElementById('escrow-amount-input');
    const escrowSummary = document.getElementById('escrow-fee-summary');
    if (escrowAmountInput && escrowSummary) {
      const updateEscrow = () => {
        const amt = Math.max(0, Number(escrowAmountInput.value) || 0);
        const fee = Math.round(amt * 0.05 * 100) / 100;
        const payout = Math.max(0, Math.round((amt - fee) * 100) / 100);
        escrowSummary.textContent = `Escrow Fee (5%): ₹${fee} • Seller Net Payout: ₹${payout}`;
      };
      escrowAmountInput.addEventListener('input', updateEscrow);
      updateEscrow();
    }
  });
})();
