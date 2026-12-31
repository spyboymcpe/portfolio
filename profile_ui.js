// profile_ui.js - Compact Avatar Trigger, Click-to-Open Profile Modal & Spam-Free Toast Manager
(function () {
  'use strict';

  const RECENT_ERRORS = new Map();
  const DEDUPE_MS = 6000;

  // 1. Clean Toast / Error Manager (Prevents screen flooding & overlapping)
  function ensureToastContainer() {
    let container = document.querySelector('.pui-notification-container');
    if (!container) {
      container = document.createElement('div');
      container.className = 'pui-notification-container';
      document.body.appendChild(container);
    }
    return container;
  }

  window.showGamingToast = function (message, type = 'info') {
    if (!message) return;
    const text = String(message).trim();

    // Suppress repeated permission-denied spam within 6 seconds
    const now = Date.now();
    if (RECENT_ERRORS.has(text) && now - RECENT_ERRORS.get(text) < DEDUPE_MS) {
      return;
    }
    RECENT_ERRORS.set(text, now);

    const container = ensureToastContainer();

    // Keep maximum 2 banners on screen so screen never fills up
    while (container.children.length >= 2) {
      container.removeChild(container.firstChild);
    }

    const banner = document.createElement('div');
    banner.className = `pui-notification-banner ${type === 'error' ? 'is-error' : ''}`;
    banner.textContent = text;
    container.appendChild(banner);

    setTimeout(() => {
      banner.style.opacity = '0';
      banner.style.transition = 'opacity 0.25s ease';
      setTimeout(() => banner.remove(), 260);
    }, 3500);
  };

  // 2. Compact Profile Avatar Trigger + Click-to-Open Modal
  function initProfileModalController() {
    const existingProfileCard = document.querySelector('.pui-profile-card');
    if (!existingProfileCard) return;

    // Wrap existing profile card inside modal backdrop if not already wrapped
    let backdrop = document.querySelector('.pui-profile-modal-backdrop');
    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'pui-profile-modal-backdrop';
      existingProfileCard.parentNode.insertBefore(backdrop, existingProfileCard);
      backdrop.appendChild(existingProfileCard);
    }

    // Add close button inside profile card
    if (!existingProfileCard.querySelector('.pui-profile-close')) {
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'pui-profile-close';
      closeBtn.innerHTML = '&times;';
      closeBtn.setAttribute('aria-label', 'Close Profile');
      closeBtn.addEventListener('click', () => backdrop.classList.remove('is-open'));
      existingProfileCard.appendChild(closeBtn);
    }

    // Close modal when tapping outside card
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        backdrop.classList.remove('is-open');
      }
    });

    // Attach click handler to any compact avatar trigger button
    document.querySelectorAll('.pui-avatar-trigger, [data-open-profile]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        backdrop.classList.add('is-open');
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProfileModalController);
  } else {
    initProfileModalController();
  }
})();
