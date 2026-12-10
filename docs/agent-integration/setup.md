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

All your accounts and the permissions to read are ticked by default. Every permission to change something is off until you tick it. Read [security.md](security.md) for what each one allows.

## Any agent: the setup prompt

The quickest setup works in Codex, Claude Desktop, Claude Code and most other agents:

1. Make a token as described above.
2. Under **Set up**, pick **Any agent (setup prompt)** and select **Copy**.
3. Paste the prompt into the agent.

The prompt gives the agent the server address, your token, and the bridge command. It asks the agent to add the server to its own configuration, copy the skills into its skills folder, and then call `app_get_info` to show what it can reach. An agent that can't write files, such as a Claude Desktop chat, tells you which step to do yourself. The prompt holds your token, so paste it only into an agent you trust.

The sections below set up each agent by hand.

## Claude Code

With OAuth:

```bash
claude mcp add --transport http blackhole http://127.0.0.1:47821/mcp
```

Then run `/mcp` in Claude Code, pick **blackhole** and choose **Authenticate**. A browser page opens and says to approve the agent in Blackhole Email. Switch to the app, pick accounts and permissions on the card, and select **Allow**.

With a personal token instead:

```bash
claude mcp add --transport http blackhole http://127.0.0.1:47821/mcp --header "Authorization: Bearer YOUR_TOKEN"
```

To install the skills, select **Install for Claude Code** in Settings → AI Agent Integrations → Skills. This copies them to `~/.claude/skills/`.

## Codex

Codex reads the token from an environment variable. Add this to `~/.codex/config.toml`:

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
        "BLACKHOLE_MCP_TOKEN": "YOUR_TOKEN"
      }
    }
  }
}
```

Settings shows this block with the right paths for your computer. Restart Claude Desktop after saving.

To skip the editing, pick **Claude Desktop** under **Set up** after making a token, and select **Add to Claude Desktop**. The app adds the `blackhole` server to Claude Desktop's config and keeps every other server in it. It saves the previous file next to it as `claude_desktop_config.json.blackhole-backup`. Then quit and reopen Claude Desktop.

Claude Desktop chats don't read a skills folder, so you upload the skills there. See [Downloading the skills](#downloading-the-skills).

The bridge finds the server address in `agent-endpoint.json` in the app's data folder (on a Mac, `~/Library/Application Support/Blackhole Email/`). To point it elsewhere, set `BLACKHOLE_ENDPOINT_FILE` to another endpoint file, or `BLACKHOLE_MCP_URL` to the address. If the app isn't running or the switch is off, the bridge answers with an error that says so, instead of hanging.

You can run the bridge with Node.js too:

```bash
BLACKHOLE_MCP_TOKEN="YOUR_TOKEN" node "/Applications/Blackhole Email.app/Contents/Resources/agent-bridge/agent-bridge.mjs"
```

## Downloading the skills

To keep a copy of the skills, or to move them to another app or computer, select **Download skills (.zip)** under **Agent skills**. The app saves `blackhole-email-skills.zip`, in Downloads unless you pick another place, and shows it in Finder. Inside, each skill is a folder with its `SKILL.md`, for example `inbox-triage/SKILL.md`.

- **Codex or Claude Code:** unzip it into `~/.codex/skills` or `~/.claude/skills`. **Install for Codex** and **Install for Claude Code** do the same in one click.
- **Claude Desktop:** in **Customize → Skills**, select **+**, then **Upload a skill**. Claude Desktop takes one skill per ZIP, so zip each skill folder on its own and upload them all. Every skill starts by reading `blackhole-email-basics`, so include that one.

To copy one skill's text, select its name under **Agent skills**.

## Check that it works

Ask the agent: "Call app_get_info from Blackhole Email." It should report the app's version and edition, its permissions and the accounts it may use.

Then ask: "What's on my calendar tomorrow?" The agent lists events with their ids. Nothing in the app changes.

## Approving actions

When an agent wants to send an email, invite someone, answer an invitation, move a meeting with other people in it, or delete something for good, it stops and asks. You get a notification and a card in the Blackhole Email window that shows exactly what would happen, with the full email for a send. Select **Approve** or **Deny**. The agent's own chat can't approve for you, even if it asks you to type "yes".

An approval works once, for exactly what the card showed, and expires after 15 minutes.

Changes an agent makes show in the app at once, in a banner with **Undo**. A sent email waits 10 seconds before it goes, so you can still take it back.

## Changing or removing access

Under **Connected agents** in Settings → AI Agent Integrations you can, for each agent:

- rename it;
- change its permissions and accounts;
- let it send without asking, to your own addresses only or to domains you list (off by default);
- list folders it may attach files from;
- revoke it. Its tokens and open connections stop at once.

The **Activity log** lists every call each agent made, with the result. **Export** saves it as a file.

## The sandbox

To try this without touching real mail, run the development sandbox. It uses demo accounts and its own data folder:

```bash
npm run debug
```

Turn on **Allow AI agents** in the sandbox's Settings. Its endpoint file is in the sandbox data folder (`.harness/dev` by default), so for the bridge set `BLACKHOLE_ENDPOINT_FILE` to `.harness/dev/agent-endpoint.json`. Demo accounts send nothing over the network. A send from a demo account finishes at once, so there is no 10-second undo window.

## Troubleshooting

| Problem | What to do |
|---|---|
| "Blackhole Email isn't running, or Allow AI agents is off" | Open the app and turn on the switch in Settings → AI Agent Integrations. |
| 401 Unauthorized | The token expired or was revoked. Create a new token, or sign in with OAuth again. |
| `forbidden_scope` | The agent lacks that permission. Tick it for the agent under **Connected agents**. |
| `account_not_allowed` or `not_found` for something you can see | The agent isn't allowed that account. Add it under **Connected agents**. |
| The port in the setup command doesn't answer | Another program had the port, so the app picked another. Copy the address from Settings again. |
| An approval never shows | Bring the Blackhole Email window forward. Requests wait in a dialog there, and Settings → AI Agent Integrations → Approvals lists them. |
