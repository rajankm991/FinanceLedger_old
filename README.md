# Finance Ledger – Android app: build, use and change guide

Everything about the app lives in **one file: `www/index.html`**. This folder wraps it in an Android app with Capacitor, and GitHub builds the APK for you every time you commit a change.
Ledger data is stored locally unless you choose external export or optional Google Drive sync. Excel and JSON export use the Android share sheet; import uses the file picker. The current release notes below supersede historical descriptions in the Word manual.

Publishing on Google Play has its own guide: **`PLAY-STORE-GUIDE.md`** (signing key, GitHub secrets, store listing, Google's testing rules, automatic uploads). Store text and graphics are in `store-listing/`, the privacy policy page is in `docs/`.

**Contents:** 1 Get the APK · 2 Updating · 3 Google Drive · 4 Changing features · 5 Notification Inbox · 6 Good to know · 7 Troubleshooting

---------------------------------------------------------------------------------------------------

## 1. Get the APK

### Option A – GitHub, no software needed (first time, about 10 minutes)
1. **Sign in** at github.com (a free account is enough).
2. **New repository** → name it `finance-ledger` → choose **Private** (recommended: it holds your app) → leave "Add a README" unchecked → **Create repository**.
3. **Upload the files**
   * On the empty repo page click **uploading an existing file**.
   * Unzip the project ZIP, open the folder `FinanceLedger-main`, select **everything inside it** (not the folder itself) and drag it into the browser.
   * Make sure the hidden folder **`.github`** went up too. (Mac: press `Cmd+Shift+.` to show hidden folders. If it still does not upload: click **Add file → Create new file**, type the name `.github/workflows/build-apk.yml`, paste the content of that file, commit.)
   * Click **Commit changes**.
4. Open the **Actions** tab. If GitHub asks, click **"I understand my workflows, go ahead and enable them"**.
   The workflow **Build Android APK** starts by itself (or open it → **Run workflow**).
5. Wait 6–10 minutes until it shows a **green tick**.
6. **Download the APK.** Open your repo -> **Releases** (right-hand side) -> the latest *Finance Ledger build N*. It has two files:
   * **`FinanceLedger.apk` (Lite): install this one from your phone.** Everything works. In the Inbox you paste a payment message and it fills in the date, amount and merchant.
   * **`FinanceLedger-Full.apk` (Full):** also reads payment notifications by itself. Google blocks installing it from a download, see "App blocked to protect your device" below.
   (Or: Actions -> the run -> **Artifacts**, one zip per file.)
7. **Install**: open the downloaded file. Android asks to allow *Install unknown apps* for your browser/file manager -> allow -> **Install**.

### "App blocked to protect your device" (Google Play Protect)
**What it means:** Google Play Protect refuses to install an app from a download (browser, WhatsApp, file manager) when the app asks to read notifications, SMS or the screen. This protects people from fraud apps. It is live in India and some other countries, and there is no "Install anyway" button. A sideloading warning is not a safety certification. Do not disable security scanning to install or distribute the APK.

**Ways to deal with it, easiest first**
1. **Install the Lite APK** (`FinanceLedger.apk`). It has no listener, so it does not request notification-listener access; Android may still show normal sideloading warnings. You paste payment messages into the Inbox instead of automatic capture.
2. **Full APK from a computer with a USB cable** (reported not to be blocked, because it does not come from a download): turn on *Developer options -> USB debugging* on the phone, then run `adb install FinanceLedger-Full.apk`. If an older copy is installed, `adb install -r` replaces it and keeps your data.
3. **Install from Google Play** (internal testing), see `PLAY-STORE-GUIDE.md`. Apps installed by Play are not subject to this block, and this is the way to share the automatic version with family or friends.

Lite and Full use the same signing key and the same data, so you can switch between them by installing one over the other (nothing is lost). If Android ever refuses, export a full JSON backup first (Settings -> Export & Import), uninstall, install the other one and import.

### Option B – build on your own computer
Needs Node 22+, Java 21 and Android Studio (for the SDK).
```
npm install
npm run apk
```
The file appears at `android/app/build/outputs/apk/debug/app-debug.apk`.
This builds the Full app. For the Lite one (no notification listener) run `NOTIF_CAPTURE=0 npm run apk` on Mac/Linux, or in PowerShell `$env:NOTIF_CAPTURE=0; npm run apk`.

### Option C – no APK at all: install it as an app from Chrome
Put the contents of `www/` on any HTTPS host (GitHub Pages, Netlify, Cloudflare Pages), open the link in Chrome on Android → ⋮ → **Add to Home screen / Install app**.
(Automatic notification capture does not work this way, only in the Android app. See section 5.)

---------------------------------------------------------------------------------------------------

## 2. Updating the app later
Change `www/index.html` (section 4), commit, wait for the green tick, download the new APK and install it **over** the old one. Your data stays, because every build is signed with the same key (`resources/debug.keystore`) and the version number goes up by itself.
*If Android says "App not installed", the old copy was signed with a different key: export a full JSON backup first (Settings → Export & Import), uninstall, install the new APK, then import.*

The APK from this workflow is **debug-signed**: fine for your own phones. For the Play Store use the separate `Release to Google Play` workflow (see `PLAY-STORE-GUIDE.md`).

---------------------------------------------------------------------------------------------------

## 3. Google Drive
* **In the Android app:** Settings → *Save to Google Drive* opens the phone's share sheet. Choose **Drive**, pick a folder, done. *Import from Google Drive* opens the file picker, which lists Drive.
* **In a browser:** the same buttons work, and with a Google OAuth Client ID (Settings → ⚙ Drive setup) the file uploads straight into a Drive folder in one click.
  This needs an https address, so publish the web version with GitHub Pages (below).

### Publishing the web version (GitHub Pages)
The workflow `Publish web version (GitHub Pages)` puts `www/` online by itself, no copying of files.
1. Repo -> **Settings -> Pages -> Build and deployment -> Source: GitHub Actions** (not "Deploy from a branch").
2. Repo -> **Actions -> Publish web version -> Run workflow** (it also runs on every commit). Wait for the green tick.
3. Your address is shown on that run, and is `https://YOURNAME.github.io/REPONAME/`. The privacy policy is at `.../privacy-policy.html`.
   Use the address (without the file name) as the *Authorised JavaScript origin* in Google Cloud (Settings -> Drive setup shows the steps).
* A private repository needs a paid GitHub plan for Pages. On a free plan make the repository public (your data is never in it, it lives on your phone).
* The run stops with a clear error if `www/index.html` is missing or damaged. A page copied out of a chat window loses its `$` signs and shows blank, so always upload the file from the zip.
* **Page blank?** Open it, press **F12 -> Console**: a red error there says what is wrong. Also check the file size of `www/index.html` on GitHub: about 172 KB. Much smaller, or no `${esc(` anywhere in it, means it is damaged.

### Keeping the web app and the Android app the same
Both are made from **one set of files, the `www/` folder**. There is no second copy to keep up to date.
* **Edit only `www/index.html`** (and the other files in `www/`). Never keep a copy of the page in `docs/` (an old `docs/index.html` is ignored, and the Pages run warns you if one exists).
* On every commit three things run from that same commit: the Android build, the web publish, and (when you ask for it) the Play build. Each one stamps the same **build id** into the app, such as `c57-ab12cd3` (commit number and commit code).
* **Check it yourself:** open **Settings -> About this version** in the web app and in the Android app. Same build id = same text and same styles. Different ids mean one of the two has not been rebuilt yet: open the **Actions** tab and look for a red cross.
* **Web app looks old?** Settings -> About -> **Load the newest version** clears the web app's stored copy and reloads it. (The Android app updates by installing the new APK.)
* A new build also gives the web app's offline cache a new name, so it can never keep showing an older copy.

**What is the same:** every screen, wording, colour, font and layout. The tab names are the same on a phone, the Android app and a computer (Dashboard, Transactions, Inbox, Cashflow, Salary, Settings), and every table shows the same columns everywhere. On a narrow screen a wide table scrolls sideways inside its card instead of hiding columns. In my comparison of the web and the Android rendering, the Dashboard, Transactions, Cashflow and Salary screens came out identical down to the last pixel.

**What differs on purpose** (it describes the platform, so it cannot be identical):
* Inbox, first panel: on the web it says capture works only in the Android app; on Android it shows whether notification access is on.
* Settings, Google Drive: on Android Drive works through the share sheet, so the "Drive setup" button and its line are not shown; on the web they are.
* Settings, About: says "Web app" or "Android app".
* On Android the page leaves room for the status bar and the gesture bar.

Each has its own local storage. Optional Google Drive sync can link the same ledger; otherwise move the complete ledger using **Settings → Export JSON** and **Import**. Excel is for editable tables and is not a full backup.

---------------------------------------------------------------------------------------------------

## 4. Changing features: where to edit

### How to edit
* Quickest: on GitHub open `www/index.html` → pencil icon ✏️ → change → **Commit changes**. The APK rebuilds by itself.
* To **test before building**: save `index.html` on a computer and double-click it (Chrome). Press **F12 → Console** to see errors. Type test data, export to Excel, import it back.
* The file has three parts: `<style>` (looks) at the top, the page skeleton, and one big `<script>` (all logic). In the script, press **Ctrl+F** and search for the names below.

### Find-it table (search for the text in the left column)
| I want to change… | Search for | Notes |
|---|---|---|
| Colours, fonts, spacing | `:root{` | Variables like `--ink`, `--brass`, `--green`. Top menu look: `nav{` |
| Top menu tabs (names, order, add a tab) | `const TABS` | One name per tab, used on every screen size and on both the web and Android app (and the same names as the Excel sheets). Add an entry, write a `vYourTab()` function that returns HTML, and add it to the view list inside `function render()`. The tabs share the screen width and the text size follows it, so a very long name makes every tab label smaller |
| Dashboard cards and charts | `function vHome` | Charts are plain SVG helpers in the *charts* section |
| Transactions list, filters, default filter | `function vLedger`, `function drawTxn`, `f:{year:` | Default = current month/year; reset button is `resetTx` |
| Add/edit transaction form | `function txForm` | Payment methods list: `const PAY` |
| Cashflow (people balances, ledger) | `function vLending`, `function drawCf`, `function people`, `function lendForm` | |
| Salary tab, add month, auto carry-forward | `function vSalary`, `function salAddForm`, `function salUpdateForm`, `const SAL_FIELDS`, `function salBackfill` | `ymPrev()` is the "up to last month" rule |
| Budget & categories | `function vBudget`, `function catForm` | |
| Default categories, currency, empty start | `const SEED` | Only used for a brand-new install |
| Inbox tab (captured payments waiting for approval) | `function vInbox`, `function pCard`, `function pApprove`, `function pApproveReady` | Approve creates a normal transaction in `S.transactions`. Waiting items live in `S.pending` |
| How a notification is read (date, amount, merchant) | `function parseNotif` | Test by pasting a message in Inbox. Category guess: `function nGuessCat` |
| Notification consent screen | `function niDisclosure` | Google Play requires it, keep it clear and shown before access |
| Which apps are watched | `WATCHED.put(` in `resources/android/java/NotifListener.java` | Add a line with the app's package name |
| "About this version" panel and the build id | `function vAbout`, `<meta name="build">` | The id is filled in by `scripts/stamp-build.js` on every build; `dev` / `local` means an unstamped copy |
| Settings page, Clear all data | `function vSettings`, `function resetAll` | |
| Where data is saved | `const KEY`, `function save`, `function migrate` | Saved in the phone/browser storage. **When you add a new field to saved data, give it a default inside `migrate()`**, otherwise old saved data will not have it |
| Excel export (sheets, columns, formulas) | `function xDash`, `xTx`, `xCf`, `xSal`, `xSet`, `function buildXlsx` | Row limit `const XR`; first category row `SET_CAT_FIRST` |
| Excel import | `function xParse`, `function xApply` | Reads the sheets by **header name** |
| Google Drive | `async function driveExport`, `function driveSetup`, `driveImport` | |
| Android-only behaviour (save/share file) | `async function download` | The `Capacitor` branch |
| App name / package id | `capacitor.config.json` (`appName`, `appId`) | Changing `appId` makes Android treat it as a *different* app. Decide it before the first Play upload (`PLAY-STORE-GUIDE.md`, section 1) |
| App icon | `resources/android/res/…` and `www/icon-*.png` | Keep file names and sizes |
| Status bar / edge-to-edge spacing | `--sat`, `--sab` in `:root{` | Space for the status and navigation bars on Android 15+ |

### Rules that save you from broken backups
1. **A new column or field = four places**: the form (add/edit), the screen that shows it, the Excel **export** sheet function, and `xParse` + `xApply` (import). Miss one and Excel round-trips lose it.
2. **Never rename an Excel header** in the export without renaming it in `xParse` too – import finds columns by their header text.
3. Keep the headers of the Transactions / Cashflow / Salary / Settings tables exactly as they are in the template.
4. After any change do the **round trip test**: use a test ledger → Export to Excel → edit valid inputs → Import → verify totals. For the complete ledger, separately test JSON export/restore, including Inbox. Never clear real data just to run this test.
5. Change one thing at a time and commit each, so a problem is easy to undo (GitHub → file → History → revert).

### Asking me for changes
Open `www/index.html` on GitHub, copy it (or upload it to a chat), and describe the change in plain words – e.g. "add a Notes field to cashflow entries and carry it through Excel export and import". I will return the updated file; paste it over `www/index.html` and commit.

---------------------------------------------------------------------------------------------------

## 5. Notification Inbox (automatic capture of payments)

**What it does:** payment alerts from Google Pay, PhonePe, Paytm, CRED, BHIM, ICICI iMobile, HDFC Bank, Axis Mobile, Kotak, YONO SBI, BHIM SBI Pay, slice and your SMS app
are read by the Android app and listed in the **Inbox** tab. Nothing counts in your totals until you press **Approve**. Each item has
date, amount, merchant and a blank notes box, plus type, category and payment mode (a transaction needs a category).

**Needs the Full build** (see "App blocked to protect your device" in section 1). The Lite build has no automatic capture; the paste box in the Inbox works in both.

**Turn it on (once per phone):** install the app → open **Inbox** → **Open notification access** → read and accept the consent screen → switch *Finance Ledger* on.
* If the switch is greyed out (APK installed outside the Play Store, Android 13 or newer): Settings → Apps → Finance Ledger → three dots → **Allow restricted settings**, then try again. Not needed for the Play Store version.
* Xiaomi / Oppo / Vivo / Samsung and similar: set the app's battery usage to **Unrestricted**, or the system may stop the listener in the background.

**How it is built into the APK:** the `android/` folder is created fresh on every build, so the native code lives in `resources/android/java/`
and `scripts/apply-notif.js` copies it in (and declares the service in the manifest) right after `cap add android`. You do not edit anything in `android/`.

**What is kept:** only notifications from the listed apps that contain an amount (Rs / INR / rupee sign) and a real payment word such as debited, credited, paid, spent, sent or received. One-time-password messages, bill-due and EMI reminders and offers are ignored. Everything else is ignored and never stored.
Alerts that arrive while the app is closed wait in a small queue and appear in the Inbox next time you open the app.
The same payment announced twice within 10 minutes (bank SMS + UPI app) with the same amount, type and date shows once.

**Watch another app:** open `resources/android/java/NotifListener.java`, add a line like `WATCHED.put("com.example.bank", "My Bank");` in the static block.
The package name is at the end of the app's Play Store address (`...details?id=THIS`). Commit and rebuild.

**Good to know**
* Capture works only in the Android app. In Chrome / the installed web version you can still paste a message into the Inbox to add it by hand.
* Inbox items waiting for approval are stored in the app but are **not** in the Excel export. Approved ones are normal transactions and are exported as usual.
* The web version and the Android app keep separate data. Move a complete ledger between them with JSON export / import.
* If an amount or merchant is read wrongly, correct it on the card before approving. Send me the original message (account numbers blanked) and I will improve `parseNotif`.

---------------------------------------------------------------------------------------------------

## 6. Good to know
* Data lives inside the app. **Uninstalling the app deletes it**, so use *Settings → Export JSON* regularly and keep the file outside the app.
* To change the app name, id or icon edit `capacitor.config.json` and `resources/android/res`.
* After changing `www/index.html` rebuild (Option A: commit again; Option B: `npm run apk`).
* Keep production signing keys and passwords out of the repo. The bundled debug key is public and only exists for backwards-compatible personal test APKs. Configure a private debug key before distributing a test build to others.

---------------------------------------------------------------------------------------------------

## 7. Troubleshooting
| Problem | Fix |
|---|---|
| No workflow appears under Actions | The `.github/workflows/build-apk.yml` file did not upload. Create it with *Add file → Create new file* |
| Red ✗ on a step | Open the run → click the red step → read the last lines. Copy them to me and I will fix it |
| Red ✗ on step *Add notification capture* | Open the step and copy the last lines to me |
| **"App blocked to protect your device" / "can request access to sensitive data"** | Google Play Protect blocks apps that read notifications when they are installed from a download. Install `FinanceLedger.apk` (Lite), or put the Full APK on with a USB cable (`adb install`), or switch Play Protect scanning off briefly, or install through Google Play. Details in section 1 |
| "App not installed" on the phone | Different signing key or a different `appId` from the installed copy. Export JSON, verify the file, uninstall, install the new APK, import |
| Export does nothing in the app | Android shows a share sheet; choose **Drive** or **Files**. If nothing opens, update *Android System WebView* in Play Store |
| Data vanished | App data is deleted on uninstall or "Clear storage". Keep a regular JSON backup outside the app |
| Inbox says capture is **Off** | Open Inbox → *Open notification access* and switch Finance Ledger on (section 5 has the greyed-out switch fix) |
| Payments are not appearing in Inbox | The app must be in the watched list, its own notifications must be on, and the alert must show an amount and a payment word (debited, credited, paid ...). Reminders and OTPs are skipped on purpose. Check `WATCHED` in `NotifListener.java` |
| Top menu hidden under the status bar | Needs the `--sat` / `--sab` rules in `:root{` and `body{padding-top:calc(48px + var(--sat))}`. Keep them if you edit the styles |
| Page is blank (on your computer or online) | The app now shows a **red box with the reason** instead of staying blank. If the box says the file is damaged or cut off, download `index.html` again from the zip (never copy it out of a chat window, that removes the `$` signs) and replace the file. If you see a **"This screen could not be drawn"** panel, use *Download my data* then *Start fresh*. Saved entries that are damaged are skipped automatically and a raw copy is kept in the browser |
| Web page (GitHub Pages) is blank or 404 | Settings -> Pages -> Source must be **GitHub Actions**. Run *Publish web version*. A 404 on a `/docs` source means that folder has no `index.html` (it only holds the privacy policy). A blank page means a damaged `index.html`: re-upload it from the zip |
| Web app and Android app look different | Compare the build ids in Settings -> About this version. If they differ, one was not rebuilt: check the Actions tab for a red cross and re-run it. On the web use *Load the newest version*. Any remaining difference should be only the platform lines listed in section 3 |
| Want it on the Play Store | Follow `PLAY-STORE-GUIDE.md`. The debug build from `Build Android APK` is for your own phones only |

## 8. Optional: keep keys out of the repository (safer)
**a) Google sign-in configuration (Drive sync)**

The existing OAuth configuration in `www/index.html` is intentionally retained to avoid breaking the owner's Drive sign-in. Anyone who can download the web page or APK can inspect embedded values; the optional `scripts/inject-google.js` helper is **not automatically invoked** by these workflows and injecting a value from GitHub Secrets does not hide it in the shipped app. Do not store new confidential secrets in client HTML. Review the existing OAuth client in Google Cloud, restrict the web client to approved origins, rotate compromised credentials and plan a supported native Android authorization flow and secure token storage before broad distribution. Test sign-in after changing its configuration.

**b) Private signing key for the test APKs**
By default the test APKs are signed with `resources/debug.keystore`, which is public, so anyone could sign an APK that installs over yours. To use your own key:
1. On a computer with Java: `keytool -genkeypair -v -keystore debug.keystore -storepass android -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Finance Ledger"`
2. Turn it into text: `base64 -w0 debug.keystore` (on a Mac: `base64 -i debug.keystore`) and save the result as the GitHub secret `PRIVATE_DEBUG_KEYSTORE_BASE64`. Keep the file itself safe and out of the repository.
3. The next build is signed with it. **A new key cannot install over an app signed with the old key**: export and verify a full JSON backup (Settings -> Export & Import), uninstall the old app once, install the new one and import.
Test APKs are still debug builds. Use the Play Store build for everyone else.

## Central branding and security update
- Edit only `assets/images/logo.png` for branding. Run `python3 -m pip install Pillow` and `npm run assets` to regenerate Android launcher/adaptive icons, PWA icons and the Play Store icon. GitHub workflows do this automatically. Generated PNGs are retained for direct static hosting; do not edit them individually. `www/index.html` is the canonical application; root index redirects to it. Excel loads the same generated web icon.
- App Lock: set a PIN, enable Fingerprint (Android) or Device verification (Chrome, HTTPS and compatible authenticator). Biometric-first with PIN fallback; modification authorization lasts five minutes. Chrome may offer device PIN or face verification. App lock is not data encryption.
- Notification capture: Full Android build only; grant notification access, check Inbox status, use Reconnect and Run diagnostics if needed. Review Pending Approval. Chrome cannot read other apps’ notifications.
- Before publishing, test Android compilation, biometric unlock and fallback, session expiry, notification capture, Excel export and offline PWA on real devices.


## Maintenance and GitHub automation

### Manual maintenance
- Edit www/index.html for application features and the in-app guide. The root index.html is a redirect; change it only if the entry path changes.
- Edit assets/images/logo.png for branding. Do not manually resize launcher or PWA icons.
- Edit www/sw.js for cache behavior; package.json for dependencies; scripts/generate-assets.py for asset generation rules.
- Edit resources/android/java/ and scripts/apply-notif.js for native authentication or notification changes. Update workflow YAML only when build or deployment behavior changes.
- Maintain README.md, PLAY-STORE-GUIDE.md and Finance_Ledger.docx when behavior changes. Commit source changes to main or master.

### Automatic workflows
- build-apk.yml: push to main/master or manual run; generates assets, builds Lite and Full debug APKs, checks notification listener declarations when aapt2 is available, uploads artifacts and publishes a GitHub Release.
- deploy-pages.yml: push to main/master or manual run; generates assets, stamps build ID, assembles www/ and privacy policy into _site, validates and deploys to Pages. Set Pages source to GitHub Actions once.
- release-play.yml: manual run or v* tag; generates assets, builds and signs AAB with configured signing secrets, uploads artifact. Play upload runs only with service account secret; default track internal, status draft. First release may require manual Console upload.

### Generated files — no manual upload needed
- www/icon-192.png, www/icon-512.png, www/icon-maskable-512.png; store-listing/app-icon-512.png.
- resources/android/res/mipmap-{mdpi,hdpi,xhdpi,xxhdpi,xxxhdpi}/: ic_launcher.png, ic_launcher_round.png and ic_launcher_foreground.png in each density (15 files). Total: 19 generated images.
- Generated assets are runner-local, not committed back to GitHub. The Play Store listing image is generated locally in the runner but is not uploaded by the AAB workflow; generate locally to obtain it for manual Console listing updates.
- Local regeneration: python3 -m pip install Pillow; npm run assets.

### Manual release checks
- Configure GitHub Pages and signing/service account secrets as required; never commit private release credentials. Review Actions logs and download APK/AAB artifacts.
- Back up data and test Full APK notification capture, Android and Chrome biometric verification, PIN fallback, five-minute modification session, Excel export, Drive sync and offline PWA.
- Complete Play Console listing, declarations, required testing and production approval manually as applicable. A successful workflow does not prove runtime behavior or publication.

## Current release (24 December 2026) — read before updating

- The source HTML contains the verified import-validation and recovery changes: all available tab choices are checked on first setup; saved explicit unchecked settings are respected. Excel validation blocks the whole import if a recognized input is invalid, with worksheet/row diagnostics. Duplicate transactions warn but are not removed automatically. Before/after totals, salary and category counts are shown.
- JSON is the complete ledger backup, including Inbox and card records. Excel is an editable workbook (not complete). A verified local pre-import checkpoint is created before overwriting the ledger; failed/cancelled import preserves the prior checkpoint where storage is available. Download a separate JSON file before upgrades or uninstall.
- The service worker only caches same-origin static app files. It no longer caches OAuth/Drive requests; the Android wrapper does not register it. CI stamps the cache version together with the HTML build ID. The local stamp is content-derived if there is no Git history.
- The Full app requires sign-in and consent for notification capture. Logout and Clear everything pause and clear queued notifications; re-enable capture through Inbox if needed. Lite builds remove the notification service and source files even if built from a previous Full project.
- Native Android automatic app backup / device transfer of the app's private storage is opted out by manifest rules. Use explicit JSON or optional Drive sync before replacing signing keys, uninstalling or migrating phones.
- The same application ID (`com.rkm.financeledger.app`) and existing shared debug key are retained for compatibility. `PRIVATE_DEBUG_KEYSTORE_BASE64` now works in the test build workflow if you choose to configure it. Switching keys can require uninstall/reinstall and restore from JSON. The debug APK is not a production-signed build.
- Run `npm run verify` for source syntax, build/cache consistency, icons and privacy-page checks (CI also runs it). The local build commands regenerate assets, reuse the generated Android project and work with both variants. They retain an existing local debug keystore rather than overwrite it. `npm run aab` builds an unsigned release bundle; production signing is performed in the release workflow.
- The included `Finance_Ledger.docx` is the historical English/Hinglish design and change manual, not a current release checklist. Its older source names, line numbers, screenshots, data-grouping defaults and backup instructions may differ; use this section and the app itself for current behavior.


## Modern FinTech appearance — audited layout retained (25 December 2026)

This version is based directly on the audited build rather than the responsive workspace redesign. The original transaction table columns, filters, floating controls, settings cards and mobile navigation stay in their audited locations. The dashboard now uses the Modern FinTech tiles and financial detail design. On desktop only, the Modern FinTech collapsible sidebar replaces the hover rail. The existing combined account/Google Drive card is intentionally retained. No separate mobile bottom-navigation design is introduced.

- A navy/blue FinTech palette and embedded Inter Regular/Bold fonts with tabular financial numbers.
- Light (default), Dark and System themes in the existing Settings → Display size card. Appearance preference is saved on the device only.
- Category glyphs inside existing transaction category cells; no additional table column. The original Group transactions by date checkbox and default (off) stay unchanged.
- Original transaction, salary, cashflow, Excel validation, JSON recovery, Google Drive and PIN/biometric code retained. Cache and manifest theme updated for the new appearance.

See DESIGN_UPDATE.md for verification details. Keep the historical Word manual and screenshots for reference only; fresh device screenshots are needed before publishing the new color palette.


### Desktop sidebar refinement

On screens at least 760 CSS px wide with a mouse/trackpad (fine pointer and hover), click the sidebar app logo to switch between a 232px expanded panel and a 76px icon rail. The initial state is expanded at widths of at least 1100px, compact below that; explicit choices are remembered on this device. The content workspace follows the chosen width; only the dashboard uses the new FinTech overview design. The original touch/mobile navigation and floating Add action remain in place. New entry, optional tabs, pending-count badge, Drive status and profile links use the existing app handlers.


### Dashboard refinement

Modern FinTech overview design is applied to the Dashboard only, on both desktop and mobile. The overall balance uses all recorded years; the monthly snapshot uses the chosen year and month. The annual overview tiles use the chosen year. The separate Income & Expenses and Recent Transactions overview cards have been removed; detailed charts remain under Graphs & Analytics and the full ledger remains accessible via navigation. The Financial Summaries / Graphs & Analytics switch fills the available width. Selected month/year rows and the active Financial Summaries button use light green (muted green in dark mode). The eight All Years overview tiles appear in two rows of four in desktop mouse/trackpad mode; touch/mobile grid rules are unchanged. Financial Summaries and Graphs & Analytics retain the original data, formulas and detailed report rows. The original page header, date selectors, sidebar, mobile tab bar and other screens remain unchanged.


### Desktop logo and collapsed-menu polish

The duplicate logo beside page headings is hidden only in desktop mouse/trackpad mode. The sidebar brand logo and mobile headers remain. In the collapsed desktop sidebar, navigation and New Entry (+) buttons have a transparent background, accent outline and subtle icon zoom on hover, plus a distinct active-tab indicator. Keyboard focus is visible and reduced-motion preferences are respected. The expanded sidebar and all application logic remain unchanged.


### Logo-triggered sidebar

The separate three-line menu button has been removed from the desktop sidebar. Click the Finance Ledger app logo to expand or collapse the sidebar. The logo is a keyboard-accessible button with a dynamic action tooltip and aria-expanded state; the existing saved sidebar preference and responsive behavior remain. Mobile header logos and bottom tabs are untouched.

### Editable salary structure

The Salary Tracker's **Update current salary**, saved revision editor, **+ Add month**, and recorded-month editor use the same three-column table: **Description**, **Monthly**, **Annualized**. Each existing component has its own editable description and amount fields. Changing a recurring monthly amount updates its annualized amount (×12); changing annualized updates monthly (÷12). Annual medical insurance and gratuity retain their annual storage basis; a one-off bonus is not multiplied by twelve. Gross, in-hand, CTC and FY calculation formulas remain unchanged. Component keys stay stable when the displayed descriptions are renamed.

Saved custom descriptions belong to each month or revision and follow the effective salary structure on carry-forward. Excel exports retain all original numeric columns, and optional `Description: ...` columns at the right of the Salary month table and Settings revision table preserve custom labels. Use text up to 120 characters; a blank description means the default component label. Older workbooks without the new headers still import, preserving matching saved custom labels. JSON and Drive backups retain the new metadata.

Revision application preserves previously recorded one-off bonuses (and their custom bonus descriptions). The first effective revision can also generate completed salary months when there was no previous salary record.

### Add and deduct custom salary rows

Open **Salary → Update current salary** (or edit a saved revision, add a month, or edit a recorded month), then select **+ Add row** beneath the component table. Enter a description, a positive or zero amount in either Monthly or Annualized, and choose its treatment. Use × to remove a custom row before saving.

- **Add:** recurring cash earning; increases monthly Gross, In-hand and annual CTC.
- **Deduct:** recurring employee deduction; decreases monthly In-hand without changing Gross or employer CTC.
- **CTC only:** employer-funded annual benefit; increases annual CTC, not cash monthly Gross or In-hand.

Each original component is marked with its fixed calculation treatment to protect the existing established formula: Basic, allowances and the actual bonus are additions, PF and professional tax are deductions (PF is also part of the existing CTC formula); incentive provision, medical insurance and gratuity are CTC-only. Internet allowance follows the existing reimbursement rule. The ordinary one-off bonus remains a separate actual-month field. Custom rows are recurring amounts and follow the saved salary structure when a revision becomes effective or a month carries forward.

The Excel workbook includes an **FL Custom Salary Rows** worksheet with Record (Month or Revision), Effective month (use a real Excel date), Description, Treatment and Annualized input; Monthly is calculated. Custom Add/Deduct/CTC helper columns on Salary reconcile the workbook formulas with the tracker. New exports with this sheet can add, modify or remove components; import validates treatment, descriptions, numeric amounts and matching records before replacing anything. Old spreadsheets without the sheet preserve custom components for matching months/revisions. Complete JSON and Drive backups retain these rows. Existing Excel numerical columns and previous sheet order are preserved.
