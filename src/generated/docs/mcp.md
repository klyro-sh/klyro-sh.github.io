---
title: "Connect an MCP client"
group: "Use Klyro"
order: 130
source: "README.md"
---
An MCP client you start, such as your own Claude Code, can use Klyro through an MCP server over stdio.
Run `klyro mcp --install`: it prints one `mcp add` command to run per configured AI runtime that is an MCP client (with the default config, one `claude mcp add` line), and changes nothing itself.
Five tools read your tracks and their switches, a track's tickets, one ticket with its brief, the decision inbox, and one decision.
Two write only local records, as you: a finding and a friction entry.
One takes back an open decision: your client shows you a dialog with a code, and only typing it withdraws the decision.
A client that cannot show such a dialog does not get this tool.
Decisions that need your signature, and the clerk's own questions, stay in the Inbox.
Klyro's own sessions cannot start it; they use the CLI.

A client on another device connects over HTTP, through Tailscale.
It needs passkey sign-in (`klyro config set identity.signIn true`) and remote access (`klyro remote setup`).
Run `klyro mcp --install --http` here and the line it prints there; the client then opens Klyro's page, where you approve it with your passkey.
It gets the same tools but the one that withdraws a decision, within the scopes you approved, and its writes carry its own id.
**Settings > Access** lists the clients you approved, and Revoke there ends one, from a phone too while `remote.full` is on.
In a terminal, `klyro identity clients` lists them with the ones that wait, and `klyro identity clients revoke <id>` removes one.
