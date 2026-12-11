# Blackhole Email

Blackhole Email is a desktop mail and calendar app for people who run many mailboxes. It shows Gmail, Outlook, and other mailboxes in one window. It sorts and summarizes mail with the AI you already use. Your own AI agents can work with your mail, and the app asks you before anything is sent. The app keeps its copy of your mail on your computer.

[![Watch the 90 second tour of Blackhole Email](docs/media/blackhole-email-ad-poster.jpg)](docs/media/blackhole-email-ad.mp4)

Select the picture to watch the 90 second tour. The tour runs on sample data. Its Telegram messages show the [daily brief example](#example-a-daily-brief-in-telegram).

- [Features](#features)
- [How it works](#how-it-works)
- [Set up](#set-up)
- [Cloud backup and sync](#cloud-backup-and-sync)
- [Development](#development)
- [License](#license)

## Features

### One window for every mailbox

- Sign in to Gmail, Outlook, and Microsoft 365, or add any other provider with an app password.
- Read every mailbox in one inbox, or select one mailbox in the sidebar.
- Choose an inbox type: Simple List, Smart Inbox, or Unread First. Smart Inbox groups mail under Pinned, Priority, People, Notifications, and Newsletters.
- Group mailboxes into profiles, for example "Johnson - Marketing", "Johnson - Dev", and "Johnson - Personal".
- Search across mailboxes, and reach any command from the command menu.
- Pin, snooze, mute, label, and assign conversations. Add notes and reminders.
- Write with templates and signatures. Schedule a send, or undo a send within 10 seconds.
- Switch between a light theme and a dark theme.

![Smart Inbox with mail grouped under Pinned, Priority, People, and Notifications](docs/media/smart-inbox.jpg)

### One calendar

- See the events of every profile in one calendar.
- Answer an invitation from the mail that carries it.
- Share your free time with **Send Availability**.
- Get a warning when two events overlap.
- Pick the calendar time zone, and show public holidays.

![The week view with events from three profiles](docs/media/calendar.jpg)

### AI on the provider you choose

You choose who does the AI work in **Settings → AI Agents & +ai**.

| Choice | Providers |
|---|---|
| A local model | Ollama |
| Your ChatGPT plan | ChatGPT |
| An AI tool on your computer | Claude Code, Codex, Cursor CLI |
| An API key | OpenAI, Anthropic, Google Gemini, OpenRouter, DeepSeek |

With a provider set, Blackhole Email does this work:

- It files each new email under Priority, People, Notifications, or Newsletters.
- It runs your rules. For example, one rule pins meeting invitations and marks them Priority.
- It writes a summary of a conversation and suggests quick replies.
- It helps you write in the composer.
- It notifies you about sign-in codes, new mail, reminders, and meetings.

The provider that you choose receives the text of the mail it works on. Choose Ollama to keep that text on your computer.

![The AI Agents page with AI sorting, notifications, and rules](docs/media/ai-agents.jpg)

### Your agents, with your approval

- Blackhole Email runs a Model Context Protocol (MCP) server on your computer, at `http://127.0.0.1:47821/mcp`. Claude Code, Codex, Cursor, Claude Desktop, and other agents connect to it.
- You choose the mailboxes and the permissions for each agent.
- The agent reads and organizes mail, writes drafts, and manages your calendar through the tools in [`docs/agent-integration/tools.md`](docs/agent-integration/tools.md).
- Sending mail, inviting people, cancelling meetings, deleting mail for good, and changing AI rules wait for your approval in the app.
- Agent skills in [`agent-skills/`](agent-skills/) teach an agent tasks such as inbox triage, a daily briefing, meeting preparation, and weekly planning.
- An activity log shows what each agent did. You can revoke an agent at any time.

![The approval request that the app shows before an agent sends mail](docs/media/agent-approval.jpg)

### Local first

- The app keeps its copy of your mail, your rules, and the AI results in a database on your computer.
- macOS encrypts your sign-ins. They stay on your device unless you turn on cloud sync.
- [Cloud backup and sync](#cloud-backup-and-sync) are off by default. When you turn them on, the server stores only encrypted data.

## How it works

```mermaid
flowchart LR
  P["Gmail API, Microsoft Graph, IMAP and SMTP"] <--> M["Main process"]
  M <--> D[("SQLite database on your computer")]
  M <--> U["Window (React UI)"]
  M --> A["AI provider that you chose"]
  G["Your AI agents"] <-->|"MCP on 127.0.0.1"| M
  M -.->|"encrypted, optional"| C["Blackhole cloud"]
```

1. Blackhole Email is an Electron app. Its main process (`src/main/index.js`) talks to each mailbox through the provider's own interface: the Gmail API, Microsoft Graph, or IMAP and SMTP.
2. The main process stores mail, events, rules, and settings in a SQLite database in the app's data folder. On a Mac the folder is `~/Library/Application Support/blackhole-email`.
3. The window is a React UI (`src/renderer/`) that shows what the main process holds.
4. For AI work, the main process sends the text of a conversation to the provider that you chose. It stores the answer in the database.
5. While the app is open and **Allow AI agents** is on, the main process runs the MCP server. The server accepts connections from this computer only. Each tool calls the app's own functions. The app checks the agent's permissions first, and it asks you for approval where an action needs one. [`docs/agent-integration/security.md`](docs/agent-integration/security.md) describes the limits.
6. Cloud backup and cloud sync are optional. With them on, devices that are signed in to the same main account share encrypted records through Blackhole cloud. [`docs/cloud-sync.md`](docs/cloud-sync.md) describes the design.

## Set up

### 1. Install the app

- **macOS 13 or later.** Download `Blackhole-Email-<version>-universal.dmg` from [Releases](../../releases). Open it, and drag Blackhole Email to Applications. If macOS refuses to open the app the first time, open **System Settings → Privacy & Security** and select **Open Anyway**.
- **Windows, x64.** Download `Blackhole-Email-<version>-x64-setup.exe` from [Releases](../../releases) when a release includes it, and run it. Windows does not trust the signing certificate, so SmartScreen warns.

To run the app from source instead, see [Commands](#commands).

### 2. Add your mailboxes

The Welcome screen offers **Continue with Google**, **Continue with Microsoft**, and **Other provider or app password**. Google and Microsoft sign-in use OAuth.

**Gmail.** Gmail sign-in uses a Google Cloud key of your own. One key can sign in up to 100 Google accounts. Make the key before you sign in. It takes about 5 minutes and is free.

1. In Google Cloud, create a project.
2. In **APIs & Services → Library**, enable the Gmail API and the Google Calendar API.
3. In **Google Auth Platform**, set the app up as **External**. Under **Audience**, choose **Publish app**, so that sign-ins don't end after 7 days. The app doesn't need verifying.
4. In **Clients**, create a client of the **Desktop app** type and download its JSON file.
5. In Blackhole Email, open **Settings → Sign-in apps → Your Google key**. Choose the JSON file, and select **Save key**.
6. Select **Continue with Google**. When Google warns that the app isn't verified, choose **Advanced**, then go on.

**Outlook and Microsoft 365.** Outlook sign-in uses the app that is built into Blackhole Email, so you can select **Continue with Microsoft** right away. To use a Microsoft Entra app of your own instead, register one:

1. In **Microsoft Entra → App registrations**, choose **New registration**.
2. For account types, choose **Any Entra ID tenant + personal Microsoft accounts**. That choice signs in any Outlook or Microsoft 365 mailbox.
3. Under **Redirect URI**, pick **Public client/native (mobile & desktop)** and enter `http://localhost`.
4. In Blackhole Email, open **Settings → Sign-in apps → Your Microsoft app**. Enter the **Application (client) ID**, or choose the app's manifest file. The **Directory (tenant) ID** is optional. Leave it empty to sign in any account.
5. Select **Save app**.

**Other providers.** Select **Other provider or app password**. Enter your email address and an app password from your provider.

**Another device.** If you used Blackhole Email on another device with cloud backup on, select **Restore from Blackhole cloud**.

After you add mailboxes, group them into profiles in **Settings → Profiles**.

### 3. Choose your AI

1. Open **Settings → AI Agents & +ai**.
2. Under **Provider**, pick a provider and a model.
3. Select **Test connection**.
4. Open **AI Agents** in the sidebar. Turn on **AI sorting**, and add rules with **New Rule**.

AI sorting works on the mailboxes that you signed in to.

### 4. Connect an AI agent

This step is optional. [`docs/agent-integration/setup.md`](docs/agent-integration/setup.md) is the full guide, with Codex, Cursor, and Claude Desktop. For Claude Code:

1. Open **Settings → AI Agent Integrations**. Check that **Allow AI agents** is on.
2. Run the command that the page shows:

   ```bash
   claude mcp add --transport http --scope user blackhole http://127.0.0.1:47821/mcp
   ```

3. In Claude Code, run `/mcp`, pick **blackhole**, and choose **Authenticate**. Switch to the Blackhole Email window, pick the agent's mailboxes and permissions, and approve it.
4. Under **Agent skills**, select **Install for Claude Code**.
5. Ask the agent for something, for example "Give me my daily briefing."

The agent server runs only while Blackhole Email is open.

### Example: a daily brief in Telegram

The tour ends with this example. A scheduled job asks Claude Code for a briefing and posts the answer to a Telegram bot. The example is not part of the app. Treat it as a starting point.

1. Connect Claude Code and install the skills, as described in [Connect an AI agent](#4-connect-an-ai-agent).
2. Create a bot with Telegram's BotFather. Note the bot token and your chat ID.
3. Save a script that asks for the brief and posts it:

   ```bash
   #!/bin/bash
   BRIEF="$(claude -p "Give me my daily briefing: the important emails and today's calendar events, as one short Telegram message." --allowedTools "mcp__blackhole__*" Skill)"
   curl -sS --data-urlencode "chat_id=$TELEGRAM_CHAT_ID" --data-urlencode "text=$BRIEF" "https://api.telegram.org/bot$TELEGRAM_BOT_TOKEN/sendMessage"
   ```

4. Run the script by hand until the message arrives.
5. Schedule the script, for example with cron at 8:00 every day: `0 8 * * * /path/to/daily-brief.sh`.

Blackhole Email must be open when the job runs. The scheduler also needs access to your Claude Code sign-in.

## Cloud backup and sync

Cloud backup is off by default. When you turn it on in Settings, Blackhole Email keeps an encrypted copy of your accounts, settings and user data on the Blackhole Copilot server, so you can restore them on another Mac by signing in with your main account. The server stores only ciphertext. The key stays in your main account's app folder (Google Drive app data or a personal OneDrive app folder) and in the recovery key you can show in Settings. Restore starts from an empty Blackhole Email, and one Mac at a time writes the backup. Blackhole Email cannot detect a server that serves an older backup as the latest one.

Cloud sync shares small encrypted records between devices that are signed in to the same main account. [`docs/cloud-sync.md`](docs/cloud-sync.md) describes it.

## Development

### Where the source comes from

The source was recovered on 2026-12-09 from the installed `/Applications/Central Control.app` (Central Control Lite 3.4.1), then renamed to Blackhole Email with a new icon (`build/icon.svg`, rendered to `build/icon.icns` by `tools/render-icon.cjs`) and a red primary color (`#cb4c3b`; the primary family was recolored with `tools/retint.py`). The app has its own bundle id, `com.blackhole.email`, and its own data folder, `~/Library/Application Support/blackhole-email`. Builds are universal (arm64 and x86_64), signed with the "Blackhole Copilot Signing" certificate, and update from `https://blackholecopilot.com/api/v1/email/update/` (see Releasing).

An installed Central Control 3.4.1 cannot update itself to a Blackhole Email build: its updater looks for `Central Control.app` inside the zip. Install the DMG once by hand; later updates work.

`tools/verify-against-app.sh` compares against the installed Central Control 3.4.1, so since the rename it reports differences in the main process, Info.plist, icon and update files.

### Layout

| Path | What it is |
|---|---|
| `src/main/index.js` | Main process. Readable JavaScript with the original names and comments, in one file because the build lost the file layout. |
| `src/preload/index.js` | Preload script (`window.centralControl`). |
| `src/renderer/index.html` | Renderer page with the boot splash and CSP. |
| `src/renderer/src/main.jsx` | UI entry: app shell, store (`useAppStore`, zustand slices), shared components and helpers. About 22,000 lines. |
| `src/renderer/src/chunks/*.jsx` | Lazy-loaded views (`SparkHomeView`, `SparkCalendarView`, `SparkSettingsModal`, `SparkComposerDock`, `RulesWorkspace`, `AiAssistantPanel`, …) and the small modules they share. |
| `src/renderer/src/styles/` | Compiled Tailwind CSS from 3.4.1 (theme colors edited) and the Nunito font files. |

UI libraries come from npm at the versions that shipped: React 19.3.1, radix-ui 1.8.1, Motion 12.43.0, zustand 5.1.0, cmdk 1.1.1, lucide-react 1.74.0, react-resizable-panels 4.22.0, @tanstack/react-virtual 3.14.26, DOMPurify 3.4.18, tailwind-merge 3.7.0, clsx, class-variance-authority. They are devDependencies because Vite bundles them into the renderer.

### What to expect in the UI code

- Components are JSX. Top-level components, hooks, helpers and constants have descriptive names. Store selectors and destructured props have their real names.
- About 1,900 top-level names were proposed by reading the code, not recovered. Most fit well; some are guesses. Rename freely.
- Variables inside functions are still short (`t`, `n`, `s`).
- 76 elements are still written as `jsxRuntime.jsx(...)` calls, where the tag is computed or a capitalized name would clash.
- TypeScript types are gone; the original was TypeScript.
- The CSS is the compiled output, not Tailwind source. Classes that already appear in the app work. A Tailwind class used nowhere in 3.4.1 has no CSS until the Tailwind source is rebuilt (`.harness/css/` holds a first draft and a rule-level diff tool).
- The original project also had a "Full" edition (browser, jobs, apply). Only Lite was installed, so only Lite was recovered.

### Commands

Building needs Node.js 24 or later.

```bash
npm ci
npm run build
npm run dist
```

- `npm run build` builds main, preload and renderer into `out-lite/`.
- `npm start` runs the built app without packaging it.
- `npm run dist` packages `release/mac-universal/Blackhole Email.app`, plus `release/Blackhole-Email-<version>-universal.dmg`, `.zip` and `latest-mac.yml`. It needs the signing identity (see Releasing).
- `npm run release` also uploads them to a draft release on GitHub `skydev92/B-mail-Blackhole`. It needs `GH_TOKEN`.

Running the built app (`npm start` or the packaged app) uses the app's data folder, `~/Library/Application Support/blackhole-email`, and syncs and sends from your real mailboxes. While the installed app is open, a second copy quits at once.

### Releasing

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

### Debugging

```bash
npm run debug
```

`tools/dev-sandbox.sh` builds main and preload, serves the UI from a Vite dev server on `http://localhost:5173` (edits to `src/renderer` reload live), and starts Electron with its data folder moved to `.harness/dev` and a mock keychain. It opens on sample data and never touches `~/Library/Application Support/blackhole-email`, so it runs next to the installed app. Renderer DevTools: `http://localhost:9229`. Main-process inspector: port 9230. Changes to `src/main` or `src/preload` need a restart. Delete `.harness/dev` to start over.

Do not use `electron-vite dev`: even with `--rendererOnly` it starts Electron on the real data folder.

### Checking a build against the installed app

```bash
./tools/verify-against-app.sh
./tools/ui-harness/check.sh
```

- `verify-against-app.sh` compares the packaged app with the installed one: main process (same code after renaming locals), date-holidays chunk, preload, `package.json`, every `node_modules` file, Info.plist, entitlements, bundle id, update feed and icon.
- `ui-harness/check.sh` runs the installed app's UI and the built UI side by side in Electron, on sample data in a private folder under `.harness/ui/` (never your real data folder), takes 20 screenshots of each (inbox, home, calendar, AI agents, all settings tabs, compose, command menu, dark mode) and compares them pixel by pixel. `TOLERANCE` (default 60 pixels) absorbs one inbox view whose hover fade varies between runs.

### Pinned versions

`package-lock.json` holds the exact versions that shipped in 3.4.1, including nested ones. Use `npm ci` to keep them. `npm install` or `npm update` may move to newer versions inside the `^` ranges, and the app will then differ from 3.4.1.

`vite` is pinned to 7 because Vite 8 bundles with Rolldown, which lays out the output differently.

## License

MIT. See [LICENSE](LICENSE).
