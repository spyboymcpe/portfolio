SpyBoy v20 Production Update Package (English)
==============================================

Included Files:
1. styles_gaming.css
   - Replaces the persistent oversized profile block with a compact 42x42px circular avatar icon (44x44px accessible tap area).
   - Opens the full profile modal only when the avatar icon is clicked.
   - Stacks toast notifications cleanly (max 2 visible) without overlapping content.

2. i18n_en.js
   - Centralized English UI strings ready for a future multilingual switcher.

3. profile_ui.js
   - Controls the click-to-open profile modal (supports Escape key, close button, and outside tap).
   - Replaces blocking window.alert() popups with a deduplicated toast queue (6-second cooldown for identical messages).

4. extras.js
   - Atomic Firestore transactions for withdrawals (winBalance) and store/voucher purchases (depositBalance + winBalance).
   - Ensures balance deductions and requests succeed or fail together with idempotency protection so money is never lost.

5. firestore.rules
   - Secures /users, /withdrawals, /voucherOrders, /walletTx, /idMarket, /tournaments (including /players and /room), and /admins.
   - Prevents players from editing balances, VIP, points, or admin roles while stopping permission-denied popup floods.

How to Deploy:
1. Upload styles_gaming.css, i18n_en.js, profile_ui.js, and extras.js to your GitHub repository.
2. In your HTML pages (such as tournament.html), include in order before </body>:
   <script src="i18n_en.js"></script>
   <script src="profile_ui.js"></script>
   <script src="extras.js"></script>
3. Open Firebase Console -> Firestore Database -> Rules, paste the contents of firestore.rules, and click Publish.
4. In Firebase Console -> Firestore Database -> Data, create a collection named 'admins' and add a document with your Admin UID as the Document ID so admin privileges are verified securely.
