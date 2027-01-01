# Combined Master Update Package (Security + Reliability + Premium UI)

Upload this folder directly to your GitHub repository. Everything is combined so a single upload deploys all updates together.

## Included Files
1. `app_master_bundle.js` — Single combined file containing **Security**, **Reliability**, and all **10 Premium UI** modules (`CoreLayer` + `PremiumUI`). Include `<script src="app_master_bundle.js"></script>` in your `index.html`.
2. `core_security_reliability.js` — Standalone Security & Reliability module (SSRF check, generic login errors, retry/timeout fetch, SHA-256 audit log builder, device session info, multi-region locale).
3. `ui_layer.js` — Standalone Premium UI module (Ctrl+K Command Palette, Onboarding Tour, Hide Advanced Options, Autosave/Restore Drafts, Multi-step Forms, Search Filters, Deep Links, Tooltips, Bulk Actions, Country Date/Currency Formatting).
4. `README.md` — Integration guide.

## Quick HTML Integration
Add this single line before `</body>` in your `index.html`:
```html
<script src="./app_master_bundle.js"></script>
```
