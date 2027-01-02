# SpyBoy Tournaments

Static site: HTML, JavaScript modules and Firebase. No build step.

## Go live

Do these together, at a quiet time.

1. Upload every file in this folder to your host.
2. Firebase console, Firestore, Rules: paste `firestore.rules` and press Publish.
3. Open `admin.html`, log in, open **Players** and tap **Rebuild public leaderboard**.
4. Older ID listings may show contact details in their public description. Delete or edit them in the Firebase console.
5. Optional bot protection: create a reCAPTCHA Enterprise site key, paste it into `RECAPTCHA_SITE_KEY` in `app.js`, then turn on enforcement in Firebase App Check after real users pass.

## Test with test accounts (never real money)

Sign up, ask for a deposit, approve it as admin, join a paid match, ask for a withdrawal,
post an ID listing, and check that a second player cannot see your balance or contact details.

## Undo

Each change is its own git commit (`git log`, then `git revert <id>`). To undo the private
profiles change, revert it, upload the files again and publish the older rules.

## Local tests

`node --test tests/*.test.mjs`. These do not run the Firestore rules.

## Not done

Per-user rate limits, automatic backups, server-side money logic, rules tests, a language
switcher and extra motion effects. `app_master_bundle.js`, `core_security_reliability.js`,
`ui_layer.js` and `extras-v12-patch.js` are not loaded by any page.

## Handing over to a new owner

Change these before the new owner uses the site, then repeat "Go live" above.

- Firebase: the new owner creates a project; replace the config at the top of `app.js`.
  Players and data do not move by themselves.
- Admin email: `ytspyboy@gmail.com` is in `firestore.rules` and `admin.html`.
- Logo `logo.jpg`: replace it. `qr.png` is not shown by any page; delete it if it is your own payment code.
- Check that running paid matches is legal where the site is used (India: Online Gaming Act 2025).
- Tell the buyer that the database rules have not been tested on real Firebase.
