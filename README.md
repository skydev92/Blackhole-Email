# Blackhole Email

Source recovered on 2026-12-09 from the installed `/Applications/Central Control.app` (Central Control Lite 3.4.1), then renamed to Blackhole Email with a new icon (`build/icon.svg`, rendered to `build/icon.icns` by `tools/render-icon.cjs`) and a red primary color (`#cb4c3b`; the primary family was recolored with `tools/retint.py`). The bundle id `com.centralcontrol.desktop`, the data folder `central-control` and the keychain entry are unchanged, so existing mail and sign-ins carry over. Builds are universal (arm64 and x86_64), signed with the "Blackhole Copilot Signing" certificate, and update from `https://blackholecopilot.com/api/v1/email/update/` (see Releasing).

An installed Central Control 3.4.1 cannot update itself to a Blackhole Email build: its updater looks for `Central Control.app` inside the zip. Install the DMG once by hand; later updates work.

`tools/verify-against-app.sh` compares against the installed Central Control 3.4.1, so since the rename it reports differences in the main process, Info.plist, icon and update files.

## Layout

| Path | What it is |
|---|---|
| `src/main/index.js` | Main process. Readable JavaScript with the original names and comments, in one file because the build lost the file layout. |
| `src/preload/index.js` | Preload script (`window.centralControl`). |
| `src/renderer/index.html` | Renderer page with the boot splash and CSP. |
| `src/renderer/src/main.jsx` | UI entry: app shell, store (`useAppStore`, zustand slices), shared components and helpers. About 22,000 lines. |
| `src/renderer/src/chunks/*.jsx` | Lazy-loaded views (`SparkHomeView`, `SparkCalendarView`, `SparkSettingsModal`, `SparkComposerDock`, `RulesWorkspace`, `AiAssistantPanel`, …) and the small modules they share. |
| `src/renderer/src/styles/` | Compiled Tailwind CSS from 3.4.1 (theme colors edited) and the Nunito font files. |

UI libraries come from npm at the versions that shipped: React 19.3.1, radix-ui 1.8.1, Motion 12.43.0, zustand 5.1.0, cmdk 1.1.1, lucide-react 1.74.0, react-resizable-panels 4.22.0, @tanstack/react-virtual 3.14.26, DOMPurify 3.4.18, tailwind-merge 3.7.0, clsx, class-variance-authority. They are devDependencies because Vite bundles them into the renderer.

## What to expect in the UI code

- Components are JSX. Top-level components, hooks, helpers and constants have descriptive names. Store selectors and destructured props have their real names.
- About 1,900 top-level names were proposed by reading the code, not recovered. Most fit well; some are guesses. Rename freely.
- Variables inside functions are still short (`t`, `n`, `s`).
- 76 elements are still written as `jsxRuntime.jsx(...)` calls, where the tag is computed or a capitalized name would clash.
- TypeScript types are gone; the original was TypeScript.
- The CSS is the compiled output, not Tailwind source. Classes that already appear in the app work. A Tailwind class used nowhere in 3.4.1 has no CSS until the Tailwind source is rebuilt (`.harness/css/` holds a first draft and a rule-level diff tool).
- The original project also had a "Full" edition (browser, jobs, apply). Only Lite was installed, so only Lite was recovered.

## Commands

```bash
npm ci
npm run build
npm run dist
```

- `npm run build` builds main, preload and renderer into `out-lite/`.
- `npm run dist` packages `release/mac-universal/Blackhole Email.app`, plus `release/Blackhole-Email-<version>-universal.dmg`, `.zip` and `latest-mac.yml`.
- `npm run release` also uploads them to a draft release on GitHub `skydev92/B-mail-Blackhole`. It needs `GH_TOKEN`.

Running the built app (`npm start` or the packaged app) uses the app's data folder, `~/Library/Application Support/blackhole-email`, and syncs and sends from your real mailboxes. While the installed app is open, a second copy quits at once.

## Releasing

Updates come from the Blackhole Copilot server (JMS), which mirrors the assets of a published GitHub release. The app accepts only an update whose code signature matches `UPDATE_SIGNER` in `src/main/index.js`: bundle id `com.blackhole.email` and the leaf certificate "Blackhole Copilot Signing" (SHA-1 `e82cf6c4c81b8910bcaaedd648c84057f5b73f55`).

1. Trust the signing identity for code signing, once per Mac. Without it electron-builder cannot find a valid identity, and `forceCodeSigning: true` fails the build instead of shipping an unsigned app.

   ```bash
   security add-trusted-cert -r trustRoot -p codeSign -k ~/Library/Keychains/login.keychain-db <path to blackhole-copilot-signing.cer>
   ```

2. Set the version in `package.json` and `package-lock.json`.
3. Build and upload, with `GH_TOKEN` set to a token that can write releases on `skydev92/B-mail-Blackhole`:

   ```bash
   GH_TOKEN=<token> npm run release
   ```

   electron-builder creates a draft release `v<version>` with `Blackhole-Email-<version>-universal.zip`, the `.dmg`, the blockmaps and `latest-mac.yml`.
4. Publish the draft on GitHub. This fires the webhook to JMS, which mirrors the zip and dmg and serves `latest-mac.yml` and the files from `/api/v1/email/update/`. Installed apps pick it up on their next check.

Windows: `npx electron-builder --win --x64 --publish never` (after `npm run build`) makes `release/Blackhole-Email-<version>-x64-setup.exe`, its blockmap and `latest.yml`, signed with the same "Blackhole Copilot Signing" certificate through `tools/win-sign.cjs`. That hook runs `sign-windows.mjs` from the Blackhole Copilot repo with the .p12 in `~/.blackhole-signing` (see the hook's header for the overrides). Windows does not trust the certificate, so SmartScreen warns. Add the three files to the release with `gh release upload v<version> <files> --clobber`; the update server must also mirror `.exe` and `latest.yml` for Windows apps to update.

`npm run dist` builds the same files locally without uploading. Both `publish` entries in `electron-builder.yml` matter: the first (generic) becomes `Contents/Resources/app-update.yml`, so the app checks JMS; the second (github) is where `--publish always` uploads.

## Cloud backup

Cloud backup is off by default. When you turn it on in Settings, Blackhole Email keeps an encrypted copy of your accounts, settings and user data on the Blackhole Copilot server, so you can restore them on another Mac by signing in with your main account. The server stores only ciphertext. The key stays in your main account's app folder (Google Drive app data or a personal OneDrive app folder) and in the recovery key you can show in Settings. Restore starts from an empty Blackhole Email, and one Mac at a time writes the backup. Blackhole Email cannot detect a server that serves an older backup as the latest one.

## Debugging

```bash
npm run debug
```

`tools/dev-sandbox.sh` builds main and preload, serves the UI from a Vite dev server on `http://localhost:5173` (edits to `src/renderer` reload live), and starts Electron with its data folder moved to `.harness/dev` and a mock keychain. It opens on sample data and never touches `~/Library/Application Support/blackhole-email`, so it runs next to the installed app. Renderer DevTools: `http://localhost:9229`. Main-process inspector: port 9230. Changes to `src/main` or `src/preload` need a restart. Delete `.harness/dev` to start over.

Do not use `electron-vite dev`: even with `--rendererOnly` it starts Electron on the real data folder.

## Checking a build against the installed app

```bash
./tools/verify-against-app.sh
./tools/ui-harness/check.sh
```

- `verify-against-app.sh` compares the packaged app with the installed one: main process (same code after renaming locals), date-holidays chunk, preload, `package.json`, every `node_modules` file, Info.plist, entitlements, bundle id, update feed and icon.
- `ui-harness/check.sh` runs the installed app's UI and the built UI side by side in Electron, on sample data in a private folder under `.harness/ui/` (never your real data folder), takes 20 screenshots of each (inbox, home, calendar, AI agents, all settings tabs, compose, command menu, dark mode) and compares them pixel by pixel. `TOLERANCE` (default 60 pixels) absorbs one inbox view whose hover fade varies between runs.

## Pinned versions

`package-lock.json` holds the exact versions that shipped in 3.4.1, including nested ones. Use `npm ci` to keep them. `npm install` or `npm update` may move to newer versions inside the `^` ranges, and the app will then differ from 3.4.1.

`vite` is pinned to 7 because Vite 8 bundles with Rolldown, which lays out the output differently.
