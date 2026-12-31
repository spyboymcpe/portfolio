// profile_ui.js - Compact Avatar Trigger, Accessible Profile Modal & Spam-Free Toast Queue
(function () {
  'use strict';

  const RECENT_TOASTS = new Map();
  const DEDUPE_WINDOW_MS = 6000;
  const MAX_VISIBLE_TOASTS = 2;

  function t(path, fallback) {
    try {
      const parts = path.split('.');
      let cur = window.SPYBOY_I18N;
      for (const p of parts) {
        if (!cur || typeof cur !== 'object') return fallback;
        cur = cur[p];
      }
      return typeof cur === 'string' ? cur : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function ensureToastContainer() {
    let container = document.querySelector('.pui-notification-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'pui-notification-container';
      container.setAttribute('role', 'status');
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }
    return container;
  }

  window.showToast = window.showGamingToast = function (rawMessage, type = 'info') {
    if (!rawMessage) return;
    let text = String(rawMessage).trim();

    // Normalize Firebase permission-denied errors into clean English copy
    if (/permission[-_ ]denied|missing or insufficient permissions/i.test(text)) {
      text = t('errors.permissionDenied', 'Access restricted. Please sign in again or contact support.');
      type = 'error';
    }

    const now = Date.now();
    const lastShown = RECENT_TOASTS.get(text);
    if (lastShown && now - lastShown < DEDUPE_WINDOW_MS) {
      return;
    }
    RECENT_TOASTS.set(text, now);

    const container = ensureToastContainer();
    while (container.children.length >= MAX_VISIBLE_TOASTS) {
      container.removeChild(container.firstChild);
    }

    const banner = document.createElement('div');
    banner.className = 'pui-notification-banner' + (type === 'error' ? ' is-error' : type === 'success' ? ' is-success' : '');
    banner.textContent = text;
    container.appendChild(banner);

    setTimeout(() => {
      banner.style.opacity = '0';
      banner.style.transition = 'opacity 0.22s ease';
      setTimeout(() => banner.remove(), 240);
    }, 4000);
  };

  // Replace blocking native window.alert() with non-blocking toast notifications
  window.alert = function (msg) {
    const isErr = /error|fail|denied|invalid|insufficient|wrong/i.test(String(msg));
    window.showToast(msg, isErr ? 'error' : 'info');
  };

  function initProfileModal() {
    // Support both .pui-profile-card and legacy #me profile container
    const profileEl = document.querySelector('.pui-profile-card') || document.getElementById('me');
    if (!profileEl) return;

    profileEl.classList.add('pui-profile-card', 'pui-in-modal');

    let backdrop = document.querySelector('.pui-profile-modal-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'pui-profile-modal-backdrop';
      backdrop.setAttribute('role', 'dialog');
      backdrop.setAttribute('aria-modal', 'true');
      backdrop.setAttribute('aria-label', t('profile.openProfile', 'User Profile'));
      profileEl.parentNode.insertBefore(backdrop, profileEl);
      backdrop.appendChild(profileEl);
    }

    if (!profileEl.querySelector('.pui-profile-close')) {
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'pui-profile-close';
      closeBtn.textContent = '×';
      closeBtn.setAttribute('aria-label', t('profile.closeProfile', 'Close Profile'));
      closeBtn.addEventListener('click', closeModal);
      profileEl.appendChild(closeBtn);
    }

    let lastTrigger = null;

    function openModal(triggerEl) {
      lastTrigger = triggerEl || document.activeElement;
      backdrop.classList.add('is-open');
      const closeBtn = profileEl.querySelector('.pui-profile-close');
      if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
      backdrop.classList.remove('is-open');
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && backdrop.classList.contains('is-open')) {
        closeModal();
      }
    });

    document.querySelectorAll('.pui-avatar-trigger, [data-open-profile]').forEach((btn) => {
      btn.setAttribute('aria-label', t('profile.openProfile', 'Open Profile'));
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        openModal(btn);
      });
    });

    window.openUserProfileModal = openModal;
    window.closeUserProfileModal = closeModal;
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProfileModal);
  } else {
    initProfileModal();
  }
})();
