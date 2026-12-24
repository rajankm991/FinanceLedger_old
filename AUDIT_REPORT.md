# Finance Ledger — project audit and release changes

**24 December 2026 | Audited source archive:** FinanceLedger-main(2).zip  
**Project build:** local-c7221cc713ad  
**Android application ID:** com.rkm.financeledger.app (unchanged)  
**Original project files:** 53. **Modified:** 21. **Unchanged:** 32. **New:** 5 (including this report).  
**Original HTML matched the last tested HTML byte-for-byte** before further integration fixes (SHA-256 `0d488cbc90ed961898e480e2bfe211ca5e54e9c36a9c1973f8ca256b94a4241f`).

## Findings and corrections

| Area | Finding and corrective action |
|---|---|
| Core HTML / Excel | The supplied ZIP already contained strict Excel validation, default checked tab selections and pre-import checkpoint rollback. Kept those features and financial formulas intact. Changed export status so failed native share/download cannot display success; browser object URLs are revoked after a delay. |
| PWA / service worker | Old worker cached all GET responses, including cross-origin/API traffic, and deleted unrelated caches. Replaced with an allowlist of same-origin static assets, excluded authorization/range/query/API requests, retained unrelated caches, provided offline fallback, and made cache write/open failures nonfatal online. Native app no longer registers the PWA worker and removes its own old worker/cache. |
| Cache/version | Updated build stamping to match HTML and worker; local archives get a content-derived build ID. Added `scripts/verify-project.js` and `npm run verify` to check the source before all three CI builds. Manifest theme and description aligned. |
| Native notification bridge | Lite correctly recognizes unavailable plugin. The Full app requires signed-in consent before draining alerts; native capture pauses and clears queued alerts at logout/clear. Added checks so asynchronous alerts from an earlier sign-in cannot be applied to a new account. Failed queue writes/acknowledgements no longer silently discard outstanding alerts. Existing OS notification access remains a user choice. |
| Android configuration | Generated Android manifest now disables automatic app backup and opts out of private-storage transfer via explicit XML exclusions. Original package ID, biometric plugin, activity and existing signing key remain unchanged. Local JSON/Drive backup is necessary before reinstall/migration. |
| Lite / Full APK scripts | Clean switching: remove stale notification Java files and service entry when producing Lite; Full registration restored when switching back. Verified mock manifest through Full -> Full -> Lite -> Full. Local build prepares an existing or new Android project and supports Windows Gradle wrapper. The local debug key is not replaced without user intervention. |
| APK signing and release | CI supports the documented optional private debug keystore; bundled shared debug key retained only for compatibility. Release signing secrets are step-scoped, temporary signing key removed, SDK declaration actually checked, and APK variant manifest verification fails if the check cannot be run. |
| Branding | Re-generated maskable/round/foreground icons from the existing master logo using scale values consistent with the original margins; all PNGs verified. The original logo, main icon, listing graphic and historical screenshots were not redesigned. |
| Documentation | Updated README, Play guide, both identical privacy policy pages, store listing and release instructions: Excel vs complete ledger JSON, local recovery limits, notification consent, Android backup opt-out, correct app ID, no unsupported Play approval claims, OAuth exposure and explicit pre-release checks. Removed instruction to disable Play Protect from README. |
| Historical Word guide | Read and checked Office ZIP integrity. Its 96-page English/Hinglish historical reference was retained unchanged, not silently represented as current. The README's dated Current release section supersedes its older source names, line numbers, defaults and backup instructions. An updated rendered full manual and live listing screenshots require a separate documentation/UI pass. |

## Verification

- **115/115 passed** automated HTML regression checks on the packaged app: 111 earlier checks plus 4 newly added mock tests for Lite availability, native consent/logout, in-flight alert isolation and failed export status. The suite includes actual compressed XLSX export/reimport, modified/recalculated workbook, invalid cells/headers and simulated storage failures.
- **6/6** service-worker logic checks in a simulated worker (install/activate, static networking, offline fallback, restricted cache, HTTP error handling, cache quota). No Google account, real alerts or financial data were used.
- Mock Android project: Full manifest idempotence, Full-to-Lite cleanup, Lite-to-Full reinstatement, Android backup attributes and version validation passed. Actual Gradle/AAB/APK compilation was **not performed** (Android SDK is absent).
- Preflight: all inline JS and standalone scripts parsed; JSON, workflow YAML and Android XML parsed; PWA icons verified for dimensions, all PNGs opened, matching privacy pages, Word ZIP integrity, compatibility debug key alias verified with keytool. Build/cache stamp matched.
- Attempted local Chromium end-to-end test; the installed launcher had no browser binary, so actual browser/PWA rendering, live installability and physical Android behavior are **not verified**. Simulated checks are not a Play Store certification.

## Before distributing

1. Upload the contents of this project folder (including hidden `.github/`) to the existing repository, keeping its application ID and current signing key. Run the GitHub Actions build and verify both APK variants; run Pages; then compare the build labels. Do not change package ID or key solely to get a new version.
2. Export a full verified JSON backup from the installed app; Excel is not a complete backup, and the local recovery checkpoint disappears on storage clear/uninstall. Keep a copy outside the device app. Android automatic backup is opted out by the new manifest.
3. Confirm physical Chrome/Android: open/update PWA offline, guest/Google login, app lock and 5-minute session, Full permission/consent, payment Inbox capture/logout, Excel export/edit/import validation, JSON backup and restore, Drive sync test account, actual share destination. Existing device users must re-enable Full capture through Inbox following logout/clear.
4. **Production security still needs attention:** OAuth configuration was intentionally retained to avoid breaking Drive sync. An embedded OAuth client secret is inspectable in an APK or deployed HTML; build-time secrets do not protect shipped client values. Review Google Cloud client restrictions, rotate any compromised credentials, and plan supported native authorization / secure token storage. App lock is an access control UI, not encryption of all stored data. See Google [OAuth best practices](https://developers.google.com/identity/protocols/oauth2/resources/best-practices) and [limited-input-device guidance](https://developers.google.com/identity/gsi/web/guides/devices). Android backup reference: [Android Auto Backup](https://developer.android.com/identity/data/autobackup).
5. The public compatibility debug key is not safe for distributing production builds. Consider a private debug key or Play release signed by the owner's upload key; changing signing keys may prevent in-place updates. **No key was rotated**, no deployed project/Play listing was modified, and no APK was signed or built locally.
6. A package lock was not supplied. Dependency ranges retained to avoid inventing a lock or changing Capacitor compatibility. Generate and commit a tested package-lock.json on the actual build environment, then use npm ci after validation. Review current Google Play policy and Data safety answers independently.

## Complete file inventory

### Modified (21)
- `.github/workflows/build-apk.yml`
- `.github/workflows/deploy-pages.yml`
- `.github/workflows/release-play.yml`
- `.gitignore`
- `PLAY-STORE-GUIDE.md`
- `README.md`
- `docs/privacy-policy.html`
- `package.json`
- `resources/android/java/NotifInboxPlugin.java`
- `resources/android/java/NotifListener.java`
- `resources/android/java/NotifStore.java`
- `scripts/apply-notif.js`
- `scripts/generate-assets.py`
- `scripts/inject-google.js`
- `scripts/set-version.js`
- `scripts/stamp-build.js`
- `store-listing/LISTING.md`
- `www/index.html`
- `www/manifest.json`
- `www/privacy.html`
- `www/sw.js`

### Added (5)
- `resources/android/res/xml/finance_data_extraction_rules.xml`
- `scripts/prepare-android.js`
- `scripts/run-gradle.js`
- `scripts/verify-project.js`
- `AUDIT_REPORT.md`

### Checked and unchanged (32)
- `Finance_Ledger.docx`
- `assets/images/logo.png`
- `capacitor.config.json`
- `resources/android/java/BioLockPlugin.java`
- `resources/android/java/MainActivity.java`
- `resources/android/res/mipmap-hdpi/ic_launcher.png`
- `resources/android/res/mipmap-hdpi/ic_launcher_foreground.png`
- `resources/android/res/mipmap-hdpi/ic_launcher_round.png`
- `resources/android/res/mipmap-mdpi/ic_launcher.png`
- `resources/android/res/mipmap-mdpi/ic_launcher_foreground.png`
- `resources/android/res/mipmap-mdpi/ic_launcher_round.png`
- `resources/android/res/mipmap-xhdpi/ic_launcher.png`
- `resources/android/res/mipmap-xhdpi/ic_launcher_foreground.png`
- `resources/android/res/mipmap-xhdpi/ic_launcher_round.png`
- `resources/android/res/mipmap-xxhdpi/ic_launcher.png`
- `resources/android/res/mipmap-xxhdpi/ic_launcher_foreground.png`
- `resources/android/res/mipmap-xxhdpi/ic_launcher_round.png`
- `resources/android/res/mipmap-xxxhdpi/ic_launcher.png`
- `resources/android/res/mipmap-xxxhdpi/ic_launcher_foreground.png`
- `resources/android/res/mipmap-xxxhdpi/ic_launcher_round.png`
- `resources/android/res/values/ic_launcher_background.xml`
- `resources/debug.keystore`
- `scripts/apply-icons.js`
- `store-listing/app-icon-512.png`
- `store-listing/feature-graphic-1024x500.png`
- `store-listing/screenshot-1-dashboard.png`
- `store-listing/screenshot-2-inbox.png`
- `store-listing/screenshot-3-transactions.png`
- `store-listing/screenshot-4-cashflow.png`
- `www/icon-192.png`
- `www/icon-512.png`
- `www/icon-maskable-512.png`
