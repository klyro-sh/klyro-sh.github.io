---
title: "Your phone, over Tailscale"
group: "Use Klyro"
order: 120
source: "README.md"
---
Remote access is off by default.
To reach Klyro from your phone:

```bash
klyro remote setup
klyro remote status
```

`klyro remote setup` reads your existing `tailscale serve` setup first and takes a free HTTPS port (443, else 8443).
Run it again to move the route to a port you name (`--https-port <port>`), or after you change `remote.port`: the address then stays the same.
It never removes or replaces a route it did not add, and never turns on funnel.
Open the address it shows on your phone, then run `klyro remote enroll` on the Mac and enter the one-time code on the phone to register its passkey, which signs it in too.
A phone whose passkey was registered before Klyro kept a record of sign-in devices signs in once with a code from `klyro identity code` instead.
Requests are accepted only from your own Tailscale login, on an untagged device.
Settings changes and updates from the phone need that passkey's signature; role prompts change only on the Mac.

`klyro remote off` turns it off and removes only the route Klyro added.

## Push notifications

Klyro sends a push notification to the phones the mobile app registered for each new decision, each merge that asks for your approval, each question of a worker and each failed CI run on a ticket.
What comes within a minute is one push.
It goes straight through Apple and Google, with keys of your own.

- **Choose what sends one** in Settings > General, or with `klyro config set`: `push.decisions`, `push.merges`, `push.questions` and `push.failedChecks`, all on by default.
  With `push.quietHours` on, nothing is sent inside `awayHours`, and one push follows for what still waits.
- **What Apple and Google can read:** the title, which is a decision's question, or the ticket or pull request of a question or failed check, and an id that says nothing by itself.
  A question that holds a stored secret, or looks like it, is replaced with a fixed title.
  A worker's own text is never sent.

Get the keys first:

- **Apple:** in your Apple Developer account, under Certificates, Identifiers & Profiles > Keys, make a key with the Apple Push Notifications service (APNs) turned on, and download its `.p8` file.
  Apple offers that download only once.
  The key's id is on the same page, and your team id is under Membership details.
  A key for one environment only is set with `--environment production` or `--environment sandbox`.
- **Google:** in the Firebase console, under Project settings > Service accounts, generate a new private key.
  The download is a JSON file.

```bash
klyro push setup apple AuthKey.p8 --key-id ABCDE12345 --team-id TEAM123456 --environment both
klyro push setup google service-account.json
klyro push status
klyro push test
```

Klyro keeps the keys in its secret store, which needs SOPS and age, and never shows them again.
The files still hold the keys in the clear: move them to a safe place, such as a password manager, or delete them.
Setting a key again replaces it, and `klyro push remove apple` or `klyro push remove google` removes it.

`klyro push test` sends a test push to each phone the mobile app registered, and says whether Apple or Google accepted it.
That does not say that the push arrived: look at the phone.
`klyro doctor` says whether a key is set for each registered phone.
