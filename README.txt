Update Guide (v20 Profile & Firestore Fix):

1. styles_gaming.css
   - Replace your existing styles_gaming.css file with this updated version.
   - Keeps the profile collapsed into a compact 42x42px circular avatar icon (.pui-avatar-trigger) across all pages.
   - Opens the full profile modal only when the user clicks the avatar icon.
   - Stacks notifications cleanly with zero overlap.

2. profile_ui.js
   - Include <script src="profile_ui.js"></script> right before the closing </body> tag in your index.html.
   - Controls opening/closing the profile modal on icon tap and suppresses repeated error banner floods.

3. firestore.rules
   - Open Firebase Console -> Firestore Database -> Rules tab.
   - Paste the contents of firestore.rules and click Publish to stop all permission-denied errors.
