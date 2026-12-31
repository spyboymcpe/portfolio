/**
 * ui_layer.js - Premium UI & Tactile Motion Layer (100% English)
 */
(function (global) {
  'use strict';

  const PremiumUI = {};
  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 0. Live Toast Notifications */
  PremiumUI.toast = function (message, type = 'info', persist = false) {
    let host = document.getElementById('pui-toast-host');
    if (!host) {
      host = document.createElement('div');
      host.id = 'pui-toast-host';
      host.setAttribute('aria-live', 'polite');
      host.style.cssText = 'position:fixed;bottom:16px;right:16px;z-index:10050;display:flex;flex-direction:column;gap:8px;max-width:min(360px,92vw);';
      document.body.appendChild(host);
    }
    const item = document.createElement('div');
    const bg = type === 'error' ? '#7f1d1d' : type === 'success' ? '#064e3b' : '#111827';
    const border = type === 'error' ? '#ef4444' : type === 'success' ? '#10b981' : '#00f0ff';
    item.style.cssText = `background:${bg};color:#fff;border:1px solid ${border};border-radius:10px;padding:10px 14px;font-size:13px;box-shadow:0 10px 25px rgba(0,0,0,.45);display:flex;align-items:center;justify-content:space-between;gap:10px;`;
    const span = document.createElement('span');
    span.textContent = message;
    const close = document.createElement('button');
    close.type = 'button';
    close.textContent = 'Dismiss';
    close.style.cssText = 'background:transparent;border:1px solid rgba(255,255,255,.3);color:#fff;padding:4px 8px;min-height:32px;border-radius:6px;cursor:pointer;font-size:12px;';
    close.onclick = () => item.remove();
    item.append(span, close);
    host.appendChild(item);
    if (!persist && type !== 'error') {
      setTimeout(() => item.remove(), 3500);
    }
  };

  /* 1. Ctrl+K Command Palette */
  PremiumUI.CommandPalette = class {
    constructor(commands = []) {
      this.commands = commands;
      this.isOpen = false;
      this.lastFocus = null;
      this._initDOM();
      this._bindKeys();
    }

    _initDOM() {
      const overlay = document.createElement('div');
      overlay.className = 'pui-palette-overlay';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.6);display:none;align-items:flex-start;justify-content:center;padding-top:12vh;z-index:9999;';

      const box = document.createElement('div');
      box.style.cssText = 'width:min(560px,92vw);background:#120e2b;color:#f4f2ff;border:1px solid #00f0ff66;border-radius:12px;box-shadow:0 20px 50px rgba(0,0,0,.55);overflow:hidden;';

      const input = document.createElement('input');
      input.type = 'text';
      input.placeholder = 'Type a command or search...';
      input.setAttribute('aria-label', 'Command palette search');
      input.style.cssText = 'width:100%;padding:14px 16px;border:0;border-bottom:1px solid #2a344a;background:#0b0820;color:#fff;font-size:15px;outline:none;box-sizing:border-box;margin:0;border-radius:0;';

      const list = document.createElement('ul');
      list.style.cssText = 'list-style:none;margin:0;padding:8px 0;max-height:320px;overflow-y:auto;';

      box.append(input, list);
      overlay.appendChild(box);
      document.body.appendChild(overlay);

      overlay.addEventListener('click', (e) => { if (e.target === overlay) this.close(); });
      input.addEventListener('input', () => this.render(input.value));

      this.overlay = overlay;
      this.input = input;
      this.list = list;
    }

    _bindKeys() {
      document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          this.isOpen ? this.close() : this.open();
        } else if (e.key === 'Escape' && this.isOpen) {
          this.close();
        }
      });
    }

    register(command) {
      this.commands.push(command);
    }

    open() {
      this.lastFocus = document.activeElement;
      this.isOpen = true;
      this.overlay.style.display = 'flex';
      this.input.value = '';
      this.render('');
      this.input.focus();
    }

    close() {
      this.isOpen = false;
      this.overlay.style.display = 'none';
      if (this.lastFocus && typeof this.lastFocus.focus === 'function') {
        this.lastFocus.focus();
      }
    }

    render(query) {
      const q = query.trim().toLowerCase();
      const matches = this.commands.filter((c) =>
        c.label.toLowerCase().includes(q) || (c.keywords || '').toLowerCase().includes(q)
      );
      this.list.replaceChildren();
      if (!matches.length) {
        const empty = document.createElement('li');
        empty.textContent = 'No matching commands found.';
        empty.style.cssText = 'padding:12px 16px;color:#94a3b8;font-size:14px;';
        this.list.appendChild(empty);
        return;
      }
      matches.forEach((cmd) => {
        const li = document.createElement('li');
        li.tabIndex = 0;
        li.textContent = cmd.label;
        li.style.cssText = 'padding:12px 16px;cursor:pointer;font-size:14px;display:flex;justify-content:space-between;min-height:44px;align-items:center;';
        li.addEventListener('mouseenter', () => { li.style.background = '#1e2536'; });
        li.addEventListener('mouseleave', () => { li.style.background = ''; });
        const run = () => {
          this.close();
          if (typeof cmd.action === 'function') cmd.action();
        };
        li.addEventListener('click', run);
        li.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); run(); } });
        this.list.appendChild(li);
      });
    }
  };

  /* 2. Onboarding Tour */
  PremiumUI.OnboardingTour = class {
    constructor(steps = [], storageKey = 'pui_tour_completed') {
      this.steps = steps;
      this.storageKey = storageKey;
      this.index = 0;
      this.tooltip = null;
    }

    start(force = false) {
      if (!force && localStorage.getItem(this.storageKey) === 'true') return;
      if (!this.steps.length) return;
      this.index = 0;
      this._showStep();
    }

    _showStep() {
      this.cleanup();
      const step = this.steps[this.index];
      const target = typeof step.selector === 'string'
        ? document.querySelector(step.selector)
        : step.element;
      if (!target) {
        this.next();
        return;
      }

      target.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' });
      const rect = target.getBoundingClientRect();

      const tip = document.createElement('div');
      tip.className = 'pui-tour-step';
      tip.style.cssText = [
        'position:fixed;z-index:10000;max-width:300px;background:#111827;color:#fff;',
        'padding:14px;border-radius:10px;border:1px solid #00f0ff55;box-shadow:0 12px 30px rgba(0,0,0,.45);',
        'font-size:13px;top:' + Math.min(window.innerHeight - 160, rect.bottom + 10) + 'px;left:' + Math.max(12, rect.left) + 'px;'
      ].join('');

      const title = document.createElement('div');
      title.textContent = step.title || 'Tip';
      title.style.cssText = 'font-weight:700;margin-bottom:4px;';

      const body = document.createElement('div');
      body.textContent = step.content || '';
      body.style.cssText = 'margin-bottom:10px;line-height:1.4;color:#e5e7eb;';

      const footer = document.createElement('div');
      footer.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:8px;';

      const progress = document.createElement('span');
      progress.textContent = (this.index + 1) + ' / ' + this.steps.length;
      progress.style.cssText = 'font-size:12px;color:#9ca3af;';

      const controls = document.createElement('div');
      controls.style.cssText = 'display:flex;gap:6px;';

      const skipBtn = document.createElement('button');
      skipBtn.type = 'button';
      skipBtn.textContent = 'Skip';
      skipBtn.style.cssText = 'background:transparent;border:1px solid #4b5563;color:#e5e7eb;padding:6px 10px;border-radius:6px;cursor:pointer;';
      skipBtn.onclick = () => this.finish();

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.textContent = this.index === this.steps.length - 1 ? 'Finish' : 'Next';
      nextBtn.style.cssText = 'background:#2563eb;border:0;color:#fff;padding:6px 12px;border-radius:6px;cursor:pointer;';
      nextBtn.onclick = () => this.next();

      controls.append(skipBtn, nextBtn);
      footer.append(progress, controls);
      tip.append(title, body, footer);
      document.body.appendChild(tip);
      this.tooltip = tip;
    }

    next() {
      if (this.index < this.steps.length - 1) {
        this.index += 1;
        this._showStep();
      } else {
        this.finish();
      }
    }

    finish() {
      localStorage.setItem(this.storageKey, 'true');
      this.cleanup();
    }

    cleanup() {
      if (this.tooltip) {
        this.tooltip.remove();
        this.tooltip = null;
      }
    }
  };

  /* 3. Hide Advanced Options Toggle */
  PremiumUI.initAdvancedToggle = function ({
    buttonSelector = '[data-pui-advanced-toggle]',
    panelSelector = '[data-pui-advanced-panel]',
    storageKey = 'pui_show_advanced',
    showLabel = 'Show Advanced Options',
    hideLabel = 'Hide Advanced Options'
  } = {}) {
    const btn = document.querySelector(buttonSelector);
    const panel = document.querySelector(panelSelector);
    if (!btn || !panel) return;

    let expanded = localStorage.getItem(storageKey) === 'true';
    const apply = () => {
      panel.style.display = expanded ? '' : 'none';
      btn.textContent = expanded ? hideLabel : showLabel;
      btn.setAttribute('aria-expanded', String(expanded));
    };

    btn.addEventListener('click', () => {
      expanded = !expanded;
      localStorage.setItem(storageKey, String(expanded));
      apply();
    });

    apply();
  };

  /* 4. Autosave / Restore Drafts */
  PremiumUI.DraftManager = class {
    constructor(form, storageKey = 'pui_draft_' + (form?.id || 'default'), debounceMs = 400) {
      this.form = form;
      this.storageKey = storageKey;
      this.debounceMs = debounceMs;
      this._timer = null;
      if (this.form) {
        this.restore();
        this._bind();
      }
    }

    _bind() {
      this.form.addEventListener('input', () => {
        clearTimeout(this._timer);
        this._timer = setTimeout(() => this.save(), this.debounceMs);
      });
      this.form.addEventListener('submit', () => this.clear());
    }

    save() {
      const data = {};
      const elements = this.form.querySelectorAll('input, textarea, select');
      elements.forEach((el) => {
        const key = el.name || el.id;
        if (!key || el.type === 'file' || el.type === 'password') return;
        if (el.type === 'checkbox') data[key] = el.checked;
        else if (el.type === 'radio') { if (el.checked) data[key] = el.value; }
        else data[key] = el.value;
      });
      try {
        localStorage.setItem(this.storageKey, JSON.stringify({ data, savedAt: Date.now() }));
      } catch {}
    }

    restore() {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) return false;
      try {
        const parsed = JSON.parse(raw);
        const data = parsed.data || {};
        Object.entries(data).forEach(([key, value]) => {
          const el = this.form.elements?.namedItem(key) || this.form.querySelector(`[name="${key}"],#${key}`);
          if (!el) return;
          if (el.type === 'checkbox') el.checked = Boolean(value);
          else el.value = value;
        });
        return true;
      } catch {
        return false;
      }
    }

    clear() {
      localStorage.removeItem(this.storageKey);
    }
  };

  /* 5. Multi-step Form Splitter */
  PremiumUI.MultiStepForm = class {
    constructor(form, stepSelector = '[data-pui-step]') {
      this.form = form;
      this.steps = Array.from(form.querySelectorAll(stepSelector));
      this.current = 0;
      if (this.steps.length) this.goTo(0);
    }

    goTo(index) {
      if (index < 0 || index >= this.steps.length) return;
      this.current = index;
      this.steps.forEach((el, i) => {
        el.style.display = i === index ? '' : 'none';
        el.setAttribute('aria-hidden', String(i !== index));
      });
      this.form.dispatchEvent(new CustomEvent('pui:step-change', {
        detail: { current: index, total: this.steps.length }
      }));
    }

    validateCurrent() {
      const fields = this.steps[this.current].querySelectorAll('input, textarea, select');
      for (const field of fields) {
        if (!field.checkValidity()) {
          field.reportValidity();
          return false;
        }
      }
      return true;
    }

    next() {
      if (this.validateCurrent()) this.goTo(this.current + 1);
    }

    prev() {
      this.goTo(this.current - 1);
    }
  };

  /* 6. Debounced Global Search Filters */
  PremiumUI.GlobalSearch = class {
    constructor({ inputSelector, itemSelector, filterAttr = 'data-filter', debounceMs = 300 } = {}) {
      this.input = document.querySelector(inputSelector);
      this.items = Array.from(document.querySelectorAll(itemSelector));
      this.filterAttr = filterAttr;
      this.activeFilters = new Set();
      this._timer = null;
      if (this.input) {
        this.input.addEventListener('input', () => {
          clearTimeout(this._timer);
          this._timer = setTimeout(() => this.apply(), debounceMs);
        });
      }
    }

    toggleFilter(tag) {
      if (this.activeFilters.has(tag)) this.activeFilters.delete(tag);
      else this.activeFilters.add(tag);
      this.apply();
    }

    clearFilters() {
      this.activeFilters.clear();
      if (this.input) this.input.value = '';
      this.apply();
    }

    apply() {
      const query = (this.input?.value || '').trim().toLowerCase();
      this.items.forEach((el) => {
        const textMatch = !query || el.textContent.toLowerCase().includes(query);
        const itemTags = (el.getAttribute(this.filterAttr) || '').split(',').map((t) => t.trim()).filter(Boolean);
        const filterMatch = this.activeFilters.size === 0 || [...this.activeFilters].every((t) => itemTags.includes(t));
        el.style.display = textMatch && filterMatch ? '' : 'none';
      });
    }
  };

  /* 7. Deep Linking via Hash / URL */
  PremiumUI.DeepLink = {
    getParams() {
      const hash = window.location.hash.replace(/^#/, '');
      const queryIndex = hash.indexOf('?');
      const route = queryIndex >= 0 ? hash.slice(0, queryIndex) : hash;
      const params = new URLSearchParams(queryIndex >= 0 ? hash.slice(queryIndex + 1) : window.location.search);
      return { route, params };
    },

    navigate(route, paramsObj = {}) {
      const params = new URLSearchParams(paramsObj).toString();
      window.location.hash = params ? route + '?' + params : route;
    },

    onChange(handler) {
      const listener = () => handler(this.getParams());
      window.addEventListener('hashchange', listener);
      listener();
      return () => window.removeEventListener('hashchange', listener);
    }
  };

  /* 8. Button Tooltips */
  PremiumUI.initTooltips = function (attr = 'data-tooltip') {
    let tipEl = null;
    const hide = () => { if (tipEl) { tipEl.remove(); tipEl = null; } };

    document.addEventListener('mouseover', (e) => {
      const target = e.target.closest('[' + attr + ']');
      if (!target) return;
      hide();
      const text = target.getAttribute(attr);
      if (!text) return;

      tipEl = document.createElement('div');
      tipEl.textContent = text;
      tipEl.setAttribute('role', 'tooltip');
      tipEl.style.cssText = 'position:fixed;background:#111827;color:#fff;padding:6px 10px;border-radius:6px;font-size:12px;pointer-events:none;z-index:10001;box-shadow:0 6px 18px rgba(0,0,0,.35);';
      document.body.appendChild(tipEl);

      const rect = target.getBoundingClientRect();
      tipEl.style.top = Math.max(8, rect.top - tipEl.offsetHeight - 8) + 'px';
      tipEl.style.left = Math.max(8, rect.left + (rect.width - tipEl.offsetWidth) / 2) + 'px';
    });

    document.addEventListener('mouseout', (e) => {
      if (e.target.closest('[' + attr + ']')) hide();
    });
    document.addEventListener('scroll', hide, true);
  };

  /* 9. Bulk Actions */
  PremiumUI.BulkActions = class {
    constructor({ selectAllSelector, itemCheckboxSelector, barSelector, countSelector } = {}) {
      this.selectAll = document.querySelector(selectAllSelector);
      this.checkboxes = Array.from(document.querySelectorAll(itemCheckboxSelector));
      this.bar = document.querySelector(barSelector);
      this.countEl = document.querySelector(countSelector);
      this._bind();
      this.updateUI();
    }

    _bind() {
      if (this.selectAll) {
        this.selectAll.addEventListener('change', () => {
          this.checkboxes.forEach((cb) => { cb.checked = this.selectAll.checked; });
          this.updateUI();
        });
      }
      this.checkboxes.forEach((cb) => cb.addEventListener('change', () => this.updateUI()));
    }

    getSelectedIds() {
      return this.checkboxes.filter((cb) => cb.checked).map((cb) => cb.value);
    }

    clear() {
      this.checkboxes.forEach((cb) => { cb.checked = false; });
      if (this.selectAll) this.selectAll.checked = false;
      this.updateUI();
    }

    updateUI() {
      const count = this.getSelectedIds().length;
      if (this.countEl) this.countEl.textContent = count + ' selected';
      if (this.bar) this.bar.style.display = count > 0 ? 'flex' : 'none';
      if (this.selectAll) {
        this.selectAll.checked = count > 0 && count === this.checkboxes.length;
        this.selectAll.indeterminate = count > 0 && count < this.checkboxes.length;
      }
    }
  };

  /* 10. Localized Currency / Date Formatting */
  PremiumUI.Format = {
    currency(amount, currency = 'INR', locale = navigator.language || 'en-IN') {
      return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);
    },
    date(value, options = { dateStyle: 'medium' }, locale = navigator.language || 'en-IN') {
      const dateObj = value instanceof Date ? value : new Date(value);
      return new Intl.DateTimeFormat(locale, options).format(dateObj);
    },
    dateTime(value, locale = navigator.language || 'en-IN') {
      const dateObj = value instanceof Date ? value : new Date(value);
      return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(dateObj);
    }
  };

  /* 11. Hold-to-Confirm & Button-to-Progress */
  PremiumUI.bindHoldConfirm = function (button, { label, holdMs = 1000, onConfirm } = {}) {
    if (!button) return;
    let holdTimer = null;
    let busy = false;
    const baseText = label || button.textContent;
    button.style.position = 'relative';
    button.style.overflow = 'hidden';

    const fill = document.createElement('span');
    fill.setAttribute('aria-hidden', 'true');
    fill.style.cssText = 'position:absolute;inset:0;background:rgba(255,255,255,.25);transform:scaleX(0);transform-origin:left;pointer-events:none;transition:transform 0s linear;';
    button.appendChild(fill);

    const run = async () => {
      if (busy) return;
      busy = true;
      button.disabled = true;
      button.textContent = 'Working...';
      if (navigator.vibrate) navigator.vibrate(15);
      try {
        await onConfirm();
        button.textContent = 'Done';
      } catch (err) {
        button.textContent = baseText;
        button.appendChild(fill);
        throw err;
      } finally {
        setTimeout(() => {
          busy = false;
          button.disabled = false;
          button.textContent = baseText;
          button.appendChild(fill);
        }, 900);
      }
    };

    const startHold = (e) => {
      if (busy || (e.type === 'mousedown' && e.button !== 0)) return;
      fill.style.transition = prefersReducedMotion() ? 'none' : `transform ${holdMs}ms linear`;
      fill.style.transform = 'scaleX(1)';
      holdTimer = setTimeout(run, prefersReducedMotion() ? 200 : holdMs);
    };

    const cancelHold = () => {
      clearTimeout(holdTimer);
      fill.style.transition = 'transform 120ms ease-out';
      fill.style.transform = 'scaleX(0)';
    };

    button.addEventListener('pointerdown', startHold);
    button.addEventListener('pointerup', cancelHold);
    button.addEventListener('pointerleave', cancelHold);
    button.addEventListener('pointercancel', cancelHold);
    button.addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && !busy) {
        e.preventDefault();
        if (window.confirm(`Confirm: ${baseText}?`)) run();
      }
    });
  };

  /* 12. Tab Pill Glide Indicator */
  PremiumUI.attachTabPill = function (navEl) {
    if (!navEl) return;
    navEl.style.position = 'relative';
    const update = () => {
      const active = navEl.querySelector('button.on, [aria-selected="true"]');
      if (!active) return;
      active.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', inline: 'nearest', block: 'nearest' });
    };
    navEl.addEventListener('click', (e) => {
      if (e.target.closest('button')) setTimeout(update, 10);
    });
  };

  global.PremiumUI = PremiumUI;
})(typeof window !== 'undefined' ? window : globalThis);
