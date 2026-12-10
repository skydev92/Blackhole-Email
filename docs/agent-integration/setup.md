# Connecting an AI agent to Blackhole Email

This guide connects Claude Code, Codex, Cursor or Claude Desktop to Blackhole Email, so the agent can read and organize mail, write drafts, and manage your calendar. You stay in control: sending mail, inviting people and other actions that reach someone else wait for your approval in the Blackhole Email window.

Settings → AI Agent Integrations shows the commands below with your address and token filled in. Copy them from there.

## Before you start

1. Open Blackhole Email.
2. Open **Settings → AI Agent Integrations**.
3. Check that **Allow AI agents** is on. It's on by default. The page shows the server address, normally `http://127.0.0.1:47821/mcp`. If that port is taken, the app picks another and the page shows it.

The server runs only while the app is open and the switch is on. It accepts connections from this computer only.

## Choose how the agent signs in

- **OAuth** (Claude Code, Cursor): the agent opens a browser page, and you approve it in the Blackhole Email window. You pick its accounts and permissions there. Nothing to copy.
- **Personal token** (Codex, Claude Desktop, scripts, or any agent): in Settings, open **Make an access token**, enter a name, pick accounts and permissions, and select **Make token**. The token is shown once. Copy it straight into the agent's setup. It lasts 90 days.

For a personal token, all your accounts and the permissions to read are ticked by default, except reading email bodies (`mail:read:body`). Free and busy time (`calendar:availability`) is ticked too, and it also lets the agent save availability offers. Every other permission is off until you tick it.

On the OAuth card, all your accounts are ticked. Of the permissions the agent asked for, only those a token gets by default start ticked. Any other permission it asked for, such as sending, is listed but unticked, so one click on **Allow** never grants it. Read [security.md](security.md) for what each one allows.

## Any agent: the setup prompt

The quickest setup works in Codex, Claude Desktop, Claude Code and most other agents:

1. Make a token as described above.
2. Under **Set up**, pick **Any agent (setup prompt)** and select **Copy setup prompt**.
3. Paste the prompt into the agent.

The prompt gives the agent the server address, your token, and the bridge command. It asks the agent to add the server to its own configuration, copy the skills into its skills folder, and then call `app_get_info` to show what it can reach. An agent that can't write files, such as a Claude Desktop chat, tells you which step to do yourself. The prompt holds your token, so paste it only into an agent you trust.

The sections below set up each agent by hand.

## Claude Code

With OAuth:

```bash
claude mcp add --transport http --scope user blackhole http://127.0.0.1:47821/mcp
```

`--scope user` makes the server work in every folder, not only the current one. Then run `/mcp` in Claude Code, pick **blackhole** and choose **Authenticate**. A browser page opens and says to approve the agent in Blackhole Email. Switch to the app, pick accounts and permissions on the card, and select **Allow**. An OAuth sign-in works only on the port it was made for. If the app moves to another port, authenticate again.

With a personal token instead:

```bash
claude mcp add --transport http --scope user blackhole http://127.0.0.1:47821/mcp --header "Authorization: Bearer YOUR_TOKEN"
```

To install the skills, select **Install for Claude Code** in Settings → AI Agent Integrations → **Agent skills**. This copies them to `~/.claude/skills/`. See [Installing the skills](#installing-the-skills) for what it skips.

## Codex

Codex reads the token from an environment variable. Add this to `config.toml` in `$CODEX_HOME`, which is `~/.codex` when `CODEX_HOME` isn't set:

```toml
[mcp_servers.blackhole]
url = "http://127.0.0.1:47821/mcp"
bearer_token_env_var = "BLACKHOLE_MCP_TOKEN"
```

Then set the variable in the shell you start Codex from:

```bash
export BLACKHOLE_MCP_TOKEN="YOUR_TOKEN"
```

To install the skills, select **Install for Codex** in Settings. This copies them to `$CODEX_HOME/skills`, or `~/.codex/skills` when `CODEX_HOME` isn't set.

## Cursor

Add this to `~/.cursor/mcp.json`, or `.cursor/mcp.json` in a project:

```json
{
  "mcpServers": {
    "blackhole": {
      "url": "http://127.0.0.1:47821/mcp",
      "headers": { "Authorization": "Bearer YOUR_TOKEN" }
    }
  }
}
```

Leave out `headers` to sign in with OAuth instead.

## Claude Desktop and other stdio-only agents

Claude Desktop starts local servers as programs that talk over stdin and stdout. Blackhole Email ships a small bridge that forwards those messages to the app. It has no dependencies and runs with the app's own executable, so you don't need Node.js installed.

Open Claude Desktop's settings, then **Developer → Edit Config**, and add:

```json
{
  "mcpServers": {
    "blackhole": {
      "command": "/Applications/Blackhole Email.app/Contents/MacOS/Blackhole Email",
      "args": ["/Applications/Blackhole Email.app/Contents/Resources/agent-bridge/agent-bridge.mjs"],
      "env": {
        "ELECTRON_RUN_AS_NODE": "1",
        "BLACKHOLE_MCP_TOKEN": "YOUR_TOKEN",
        "BLACKHOLE_ENDPOINT_FILE": "/Users/you/Library/Application Support/blackhole-email/agent-endpoint.json"
      }
    }
  }
}
```

Settings shows this block with the right paths for your computer. Restart Claude Desktop after saving. If macOS runs Blackhole Email from a temporary copy, because it was opened straight from a download, Settings asks you to move it to Applications first: the paths in this block stop working once you quit.

To skip the editing, pick **Claude Desktop** under **Set up** after making a token, and select **Add to Claude Desktop**. The button shows a spinner while it works. The app:

- adds the `blackhole` server to Claude Desktop's config and keeps every other server in it;
- the first time it changes the file, saves the old one next to it as `claude_desktop_config.json.blackhole-backup`, readable only by you, and never overwrites that backup later. The backup never holds a Blackhole token: the old `blackhole` entry is kept without its `BLACKHOLE_MCP_TOKEN`;
- if a backup from an older version holds a token, removes the token from it and revokes it, unless it is the token you are connecting now;
- writes the new config whole and then moves it in place, readable only by you;
- revokes the token in the `blackhole` entry it replaces.

Then quit and reopen Claude Desktop.

Claude Desktop chats don't read a skills folder, so you upload the skills there. See [Downloading the skills](#downloading-the-skills).

The bridge finds the server address in `agent-endpoint.json` in the app's data folder (on a Mac, `~/Library/Application Support/blackhole-email/`). To point it elsewhere, set `BLACKHOLE_ENDPOINT_FILE` to another endpoint file, or `BLACKHOLE_MCP_URL` to the address. If the app isn't running or the switch is off, the bridge answers with an error that says so, instead of hanging. An endpoint file left behind by an app that is no longer running counts as not running. Before it sends your token, the bridge checks that the server at that address is the app that wrote the file. A server that fails the check counts as not running too. The bridge doesn't check an address you set in `BLACKHOLE_MCP_URL`, so set it only to an address you trust. When the app restarts, the bridge connects again and keeps its subscriptions.

You can run the bridge with Node.js too:

```bash
BLACKHOLE_MCP_TOKEN="YOUR_TOKEN" node "/Applications/Blackhole Email.app/Contents/Resources/agent-bridge/agent-bridge.mjs"
```

## Downloading the skills

To keep a copy of the skills, or to move them to another app or computer, select **Download skills (.zip)** under **Agent skills**. The app saves `blackhole-email-skills.zip`, in Downloads unless you pick another place, and shows it in Finder. Inside are:

- one folder per skill with its `SKILL.md`, for example `inbox-triage/SKILL.md`;
- a `claude-desktop/` folder with one ZIP per skill, for example `claude-desktop/inbox-triage.zip`.

Use them like this:

- **Codex or Claude Code:** unzip it into `$CODEX_HOME/skills` or `~/.claude/skills`. The `claude-desktop/` folder holds no `SKILL.md`, so both agents pass over it. **Install for Codex** and **Install for Claude Code** do the same in one click.
- **Claude Desktop:** in **Customize → Skills**, select **+**, then **Upload a skill**, and pick one file from `claude-desktop/`. Repeat for each file, because Claude Desktop takes one skill per ZIP. Every skill starts by reading `blackhole-email-basics`, so include that one.

The lite edition has no job tracker, so it leaves `job-tracker-sync` out of the list, the install and the ZIP.

### Installing the skills

**Install for Claude Code** and **Install for Codex** write each skill to `<skills folder>/<name>/SKILL.md`, with a `.installed-by-blackhole-email` file beside it. If the folder already holds a `SKILL.md` with the same name that you wrote yourself, the app leaves it alone and lists it as skipped. A skill the app installed earlier is updated in place.

To copy one skill's text, select its name under **Agent skills**.

## Check that it works

Ask the agent: "Call app_get_info from Blackhole Email." It should report the app's version and edition, its permissions and the accounts it may use.

Then ask: "What's on my calendar tomorrow?" The agent lists events with their ids. Nothing in the app changes.

## Approving actions

When an agent wants to send an email, invite someone, answer an invitation, move a meeting with other people in it, or delete something for good, it stops and asks. You get a notification and a card in a dialog in the Blackhole Email window. For an email, the card lists From, To, Cc, Bcc and the attachments with their sizes; for a meeting, the attendees. Select **Show the email** to read the body. Select **Approve** or **Deny**. The agent's own chat can't approve for you, even if it asks you to type "yes".

If you close the dialog, select the notification, or **Answer waiting requests** under **Approvals** in Settings, to open it again. A closed dialog stays shut until a new request arrives, and requests that expired leave it.

An approval works once, for exactly what the card showed, and expires after 15 minutes. If the agent changes the email, its template or an attachment after you approve, the approval no longer counts: it shows as expired and you get a new request. An approval is used up only when the action succeeds, so a send that fails at the provider can be retried with it.

A new agent signing in with OAuth shows a different card: its name, the accounts and the permissions it asked for. Select **Allow** or **Don't allow**. That card expires after 10 minutes.

Changes an agent makes show in the app at once, in a banner with **Undo**. A sent email waits 10 seconds before it goes, so you can still take it back.

## Changing or removing access

Under **Connected agents** in Settings → AI Agent Integrations you can, for each agent:

- rename it;
- change its permissions and accounts;
- let it send without asking, to your own addresses only or to domains you list (off by default);
- list folders it may attach files from;
- revoke it. The app asks you to confirm with **Revoke** or **Keep**. Its tokens and open connections stop at once.

Permission changes apply to the agent's existing tokens at once. You can change the port while **Allow AI agents** is off.

The **Activity log** lists every call each agent made, with the result. **Export** saves it as a file.

## The sandbox

To try this without touching real mail, run the development sandbox. It uses demo accounts and its own data folder:

```bash
npm run debug
```

**Allow AI agents** is on by default in the sandbox too. Its endpoint file is in the sandbox data folder, so for the bridge set `BLACKHOLE_ENDPOINT_FILE` to `.harness/dev/blackhole-email/agent-endpoint.json`. Demo accounts send nothing over the network. A send from a demo account finishes at once, so there is no 10-second undo window.

## Troubleshooting

| Problem | What to do |
|---|---|
| "Blackhole Email isn't running, or Allow AI agents is off" | Open the app and turn on the switch in Settings → AI Agent Integrations. |
| 401 Unauthorized, or `unauthorized` from a tool | The token expired or was revoked. Create a new token, or sign in with OAuth again. An OAuth agent also needs to sign in again after the app's port changes. |
| 404 on a session that worked before | The session closed: the agent was revoked, sat idle for an hour, or its token expired. The agent starts a new session. |
| 403 with `bad_origin`, `bad_host` or `loopback_only` | The server refused a request that didn't come from this computer, or named another host or a web page's origin. The bridge says which. Use the address Settings shows. |
| `forbidden_scope` | The agent lacks that permission. Tick it for the agent under **Connected agents**. |
| `account_not_allowed` or `not_found` for something you can see | The agent isn't allowed that account. Add it under **Connected agents**. |
| The port in the setup command doesn't answer | Another program had the port, so the app picked another. Copy the address from Settings again. |
| An approval never shows | Bring the Blackhole Email window forward. Requests wait in a dialog there. If you closed it, select **Answer waiting requests** under Settings → AI Agent Integrations → **Approvals**. |
