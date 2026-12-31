/**
 * core_security_reliability.js
 * Production Security & Reliability Layer (100% English)
 */
(function (global) {
  'use strict';

  const CoreLayer = {};

  /* 1. SSRF & Safe HTTPS URL Validator */
  CoreLayer.isSafeHttpsUrl = function (url) {
    if (!url) return false;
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

  /* 2. Safe Internal Redirect Allowlist */
  CoreLayer.sanitizeRedirectPath = function (rawTarget, fallback = 'tournament.html') {
    if (!rawTarget || typeof rawTarget !== 'string') return fallback;
    const trimmed = rawTarget.trim();
    if (/^(https?:)?\/\//i.test(trimmed) || trimmed.startsWith('/\\') || trimmed.includes('\\')) {
      return fallback;
    }
    const allowedPages = new Set([
      'index.html', 'tournament.html', 'tournaments.html', 'shop.html',
      'marketplace.html', 'mods.html', 'community.html', 'profile.html',
      'vault.html', 'admin.html'
    ]);
    const clean = trimmed.replace(/^\.?\//, '').split(/[?#]/)[0];
    return allowedPages.has(clean) ? trimmed : fallback;
  };

  /* 3. Generic Login Error Handler */
  CoreLayer.getGenericAuthError = function () {
    return 'Sign-in could not be completed. Please check your account and try again.';
  };

  /* 4. Client Rate Limiter */
  CoreLayer.RateLimiter = class {
    constructor() {
      this.buckets = new Map();
    }
    allow(key, maxCalls = 3, windowMs = 10000) {
      const now = Date.now();
      const history = (this.buckets.get(key) || []).filter((t) => now - t < windowMs);
      if (history.length >= maxCalls) {
        const retryAfterSec = Math.ceil((windowMs - (now - history[0])) / 1000);
        return { ok: false, retryAfterSec };
      }
      history.push(now);
      this.buckets.set(key, history);
      return { ok: true, retryAfterSec: 0 };
    }
  };

  /* 5. Image Upload Magic-Byte & Size Validator */
  CoreLayer.validateImageFile = async function (file, maxBytes = 5 * 1024 * 1024) {
    if (!file) return { ok: false, error: 'No file selected.' };
    if (file.size > maxBytes) {
      return { ok: false, error: 'Image exceeds 5 MB limit.' };
    }
    const buf = await file.slice(0, 12).arrayBuffer();
    const bytes = new Uint8Array(buf);
    const isJpeg = bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF;
    const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47;
    const isWebp = bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
                   bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50;
    if (!isJpeg && !isPng && !isWebp) {
      return { ok: false, error: 'Unsupported file content. Only JPEG, PNG, or WebP images are allowed.' };
    }
    return { ok: true };
  };

  /* 6. Idle Session Watchdog */
  CoreLayer.startIdleWatchdog = function ({ timeoutMs = 15 * 60 * 1000, onIdle } = {}) {
    let timer = null;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (typeof onIdle === 'function') onIdle();
      }, timeoutMs);
    };
    ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach((evt) => {
      window.addEventListener(evt, reset, { passive: true });
    });
    reset();
    return () => clearTimeout(timer);
  };

  /* 7. Reliable Fetch with Timeout & Exponential Backoff */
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
        const jitter = Math.floor(Math.random() * 150);
        await new Promise((r) => setTimeout(r, backoffMs * Math.pow(2, attempt) + jitter));
      }
    }
  };

  /* 8. Tamper-Proof Audit Log Payload Builder (SHA-256) */
  CoreLayer.createAuditPayload = async function ({ actorUid, action, target, metadata = {} }) {
    const createdAt = new Date().toISOString();
    const sanitizedMeta = { ...metadata };
    delete sanitizedMeta.password;
    delete sanitizedMeta.token;
    delete sanitizedMeta.secret;
    const rawString = JSON.stringify({ actorUid, action, target, metadata: sanitizedMeta, createdAt });
    let integrityHash = '';
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(rawString));
      integrityHash = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    } else {
      integrityHash = btoa(unescape(encodeURIComponent(rawString))).slice(0, 64);
    }
    return { actorUid, action, target, metadata: sanitizedMeta, integrityHash, createdAt };
  };

  /* 9. Session Device Info */
  CoreLayer.getSessionDeviceInfo = function () {
    return {
      deviceName: navigator.platform || 'Web Browser',
      userAgent: navigator.userAgent.slice(0, 180),
      language: navigator.language || 'en-US',
      lastActiveAt: new Date().toISOString()
    };
  };

  /* 10. Multi-Region Locale Resolver */
  CoreLayer.RegionLocale = {
    map: {
      IN: { locale: 'en-IN', currency: 'INR', lang: 'en' },
      BD: { locale: 'en-BD', currency: 'BDT', lang: 'en' },
      US: { locale: 'en-US', currency: 'USD', lang: 'en' },
      GB: { locale: 'en-GB', currency: 'GBP', lang: 'en' },
      AE: { locale: 'en-AE', currency: 'AED', lang: 'en' }
    },
    detect() {
      const navLang = (navigator.language || 'en-IN').toUpperCase();
      const parts = navLang.split('-');
      const country = parts[1] || 'IN';
      return this.map[country] || { locale: navigator.language || 'en-US', currency: 'INR', lang: 'en' };
    }
  };

  global.CoreLayer = CoreLayer;
})(typeof window !== 'undefined' ? window : globalThis);
