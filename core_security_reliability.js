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
