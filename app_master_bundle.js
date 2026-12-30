/**
 * core_security_reliability.js
 * Combined Security & Reliability Layer for Web Application
 * Covers: Safe URL/SSRF validation, Generic Login Errors, Active Session Tracking,
 * Tamper-Proof Audit Logging, Retry/Timeout Reliability, and Multi-Region Localization.
 */

(function (global) {
 'use strict';

 const CoreLayer = {};

 /* 1. SSRF & Safe URL Validator */
 CoreLayer.isSafeHttpsUrl = function (url) {
 if (!url) return true;
 try {
 const parsed = new URL(url);
 if (parsed.protocol !== 'https:') return false;
 const host = parsed.hostname.toLowerCase();
 if (
 host === 'localhost' ||
 host.startsWith('127.') ||
 host.startsWith('10.') ||
 host.startsWith('192.168.') ||
 host.startsWith('169.254.') ||
 host === '0.0.0.0' ||
 /^172\.(1[6-9]|2[0-9]|3[0-1])\./.test(host)
 ) {
 return false;
 }
 return true;
 } catch {
 return false;
 }
 };

 /* 2. Generic Login Error Handler (Prevents Account Enumeration) */
 CoreLayer.getGenericAuthError = function () {
 return 'Invalid email or password. Please check your credentials and try again.';
 };

 /* 3. Reliability: Fetch with Timeout & Exponential Backoff Retry */
 CoreLayer.reliableFetch = async function (url, options = {}, { retries = 3, timeoutMs = 8000, backoffMs = 500 } = {}) {
 for (let attempt = 0; attempt <= retries; attempt++) {
 const controller = new AbortController();
 const timer = setTimeout(() => controller.abort(), timeoutMs);
 try {
 const res = await fetch(url, { ...options, signal: controller.signal });
 clearTimeout(timer);
 if (!res.ok && res.status >= 500 && attempt < retries) {
 throw new Error('Server error: ' + res.status);
 }
 return res;
 } catch (err) {
 clearTimeout(timer);
 if (attempt === retries) throw err;
 await new Promise((r) => setTimeout(r, backoffMs * Math.pow(2, attempt)));
 }
 }
 };

 /* 4. Tamper-Proof Audit Log Payload Builder (SHA-256 Integrity Hash) */
 CoreLayer.createAuditPayload = async function ({ actorUid, action, target, metadata = {} }) {
 const createdAt = new Date().toISOString();
 const rawString = JSON.stringify({ actorUid, action, target, metadata, createdAt });
 let integrityHash = '';
 if (typeof crypto !== 'undefined' && crypto.subtle) {
 const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(rawString));
 integrityHash = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
 } else {
 integrityHash = btoa(unescape(encodeURIComponent(rawString))).slice(0, 64);
 }
 return { actorUid, action, target, metadata, integrityHash, createdAt };
 };

 /* 5. Active Device Session Metadata */
 CoreLayer.getSessionDeviceInfo = function () {
 return {
 deviceName: navigator.platform || 'Web Browser',
 userAgent: navigator.userAgent.slice(0, 180),
 language: navigator.language || 'en-US',
 lastActiveAt: new Date().toISOString()
 };
 };

 /* 6. Multi-Region Language & Locale Resolver */
 CoreLayer.RegionLocale = {
 map: {
 IN: { locale: 'en-IN', currency: 'INR', lang: 'bn' },
 BD: { locale: 'bn-BD', currency: 'BDT', lang: 'bn' },
 US: { locale: 'en-US', currency: 'USD', lang: 'en' },
 GB: { locale: 'en-GB', currency: 'GBP', lang: 'en' },
 AE: { locale: 'ar-AE', currency: 'AED', lang: 'ar' }
 },
 detect() {
 const navLang = (navigator.language || 'en-IN').toUpperCase();
 const parts = navLang.split('-');
 const country = parts[1] || 'IN';
 return this.map[country] || { locale: navigator.language || 'en-US', currency: 'USD', lang: parts[0].toLowerCase() || 'en' };
 }
 };

 global.CoreLayer = CoreLayer;
})(typeof window !== 'undefined' ? window : globalThis);


/**
 * ui_layer.js - Premium UI Layer (100% English)
 * Implements 10 core UX/UI enhancements as a zero-dependency vanilla JS module.
 */

(function (global) {
 'use strict';

 const PremiumUI = {};

 /* 1. Ctrl+K Command Palette */
 PremiumUI.CommandPalette = class {
 constructor(commands = []) {
 this.commands = commands;
 this.isOpen = false;
 this.overlay = null;
 this.input = null;
 this.list = null;
 this._initDOM();
 this._bindKeys();
 }

 _initDOM() {
 const overlay = document.createElement('div');
 overlay.className = 'pui-palette-overlay';
 overlay.style.cssText = [
 'position:fixed;inset:0;background:rgba(0,0,0,.45);display:none;',
 'align-items:flex-start;justify-content:center;padding-top:12vh;z-index:9999;'
 ].join('');

 const box = document.createElement('div');
 box.style.cssText = [
 'width:min(560px,92vw);background:#fff;border-radius:12px;',
 'box-shadow:0 20px 50px rgba(0,0,0,.25);overflow:hidden;font-family:system-ui,sans-serif;'
 ].join('');

 const input = document.createElement('input');
 input.type = 'text';
 input.placeholder = 'Type a command or search...';
 input.setAttribute('aria-label', 'Command palette search');
 input.style.cssText = 'width:100%;padding:14px 16px;border:0;border-bottom:1px solid #e5e7eb;font-size:15px;outline:none;box-sizing:border-box;';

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
 this.isOpen = true;
 this.overlay.style.display = 'flex';
 this.input.value = '';
 this.render('');
 this.input.focus();
 }

 close() {
 this.isOpen = false;
 this.overlay.style.display = 'none';
 }

 render(query) {
 const q = query.trim().toLowerCase();
 const matches = this.commands.filter((c) =>
 c.label.toLowerCase().includes(q) || (c.keywords || '').toLowerCase().includes(q)
 );
 this.list.innerHTML = '';
 if (!matches.length) {
 const empty = document.createElement('li');
 empty.textContent = 'No matching commands found.';
 empty.style.cssText = 'padding:12px 16px;color:#6b7280;font-size:14px;';
 this.list.appendChild(empty);
 return;
 }
 matches.forEach((cmd) => {
 const li = document.createElement('li');
 li.textContent = cmd.label;
 li.style.cssText = 'padding:10px 16px;cursor:pointer;font-size:14px;display:flex;justify-content:space-between;';
 li.addEventListener('mouseenter', () => { li.style.background = '#f3f4f6'; });
 li.addEventListener('mouseleave', () => { li.style.background = ''; });
 li.addEventListener('click', () => {
 this.close();
 if (typeof cmd.action === 'function') cmd.action();
 });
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

 target.scrollIntoView({ behavior: 'smooth', block: 'center' });
 const rect = target.getBoundingClientRect();

 const tip = document.createElement('div');
 tip.className = 'pui-tour-step';
 tip.style.cssText = [
 'position:fixed;z-index:10000;max-width:300px;background:#111827;color:#fff;',
 'padding:14px;border-radius:10px;box-shadow:0 12px 30px rgba(0,0,0,.3);',
 'font-family:system-ui,sans-serif;font-size:13px;',
 'top:' + (rect.bottom + 10) + 'px;left:' + Math.max(12, rect.left) + 'px;'
 ].join('');

 const title = document.createElement('div');
 title.textContent = step.title || 'Tip';
 title.style.cssText = 'font-weight:600;margin-bottom:4px;';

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
 skipBtn.textContent = 'Skip';
 skipBtn.style.cssText = 'background:transparent;border:1px solid #4b5563;color:#e5e7eb;padding:4px 8px;border-radius:6px;cursor:pointer;';
 skipBtn.onclick = () => this.finish();

 const nextBtn = document.createElement('button');
 nextBtn.textContent = this.index === this.steps.length - 1 ? 'Finish' : 'Next';
 nextBtn.style.cssText = 'background:#2563eb;border:0;color:#fff;padding:4px 10px;border-radius:6px;cursor:pointer;';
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
 if (!el.name) return;
 if (el.type === 'checkbox') data[el.name] = el.checked;
 else if (el.type === 'radio') { if (el.checked) data[el.name] = el.value; }
 else data[el.name] = el.value;
 });
 localStorage.setItem(this.storageKey, JSON.stringify({ data, savedAt: Date.now() }));
 this.form.dispatchEvent(new CustomEvent('pui:draft-saved', { detail: data }));
 }

 restore() {
 const raw = localStorage.getItem(this.storageKey);
 if (!raw) return false;
 try {
 const parsed = JSON.parse(raw);
 const data = parsed.data || {};
 Object.entries(data).forEach(([name, value]) => {
 const el = this.form.elements.namedItem(name);
 if (!el) return;
 if (el.type === 'checkbox') el.checked = Boolean(value);
 else el.value = value;
 });
 this.form.dispatchEvent(new CustomEvent('pui:draft-restored', { detail: parsed }));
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

 /* 6. Global Search Filters */
 PremiumUI.GlobalSearch = class {
 constructor({ inputSelector, itemSelector, filterAttr = 'data-filter' } = {}) {
 this.input = document.querySelector(inputSelector);
 this.items = Array.from(document.querySelectorAll(itemSelector));
 this.filterAttr = filterAttr;
 this.activeFilters = new Set();
 if (this.input) {
 this.input.addEventListener('input', () => this.apply());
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
 tipEl.style.cssText = [
 'position:fixed;background:#111827;color:#fff;padding:6px 10px;border-radius:6px;',
 'font-size:12px;font-family:system-ui,sans-serif;pointer-events:none;z-index:10001;',
 'box-shadow:0 6px 18px rgba(0,0,0,.2);'
 ].join('');
 document.body.appendChild(tipEl);

 const rect = target.getBoundingClientRect();
 tipEl.style.top = (rect.top - tipEl.offsetHeight - 8) + 'px';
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
 currency(amount, currency = 'USD', locale = navigator.language || 'en-US') {
 return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);
 },

 date(value, options = { dateStyle: 'medium' }, locale = navigator.language || 'en-US') {
 const dateObj = value instanceof Date ? value : new Date(value);
 return new Intl.DateTimeFormat(locale, options).format(dateObj);
 },

 dateTime(value, locale = navigator.language || 'en-US') {
 const dateObj = value instanceof Date ? value : new Date(value);
 return new Intl.DateTimeFormat(locale, { dateStyle: 'medium', timeStyle: 'short' }).format(dateObj);
 }
 };

 global.PremiumUI = PremiumUI;
})(typeof window !== 'undefined' ? window : globalThis);
