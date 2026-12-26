---
title: "Your phone, over Tailscale"
group: "Use Klyro"
order: 120
source: "README.md"
---
Remote access is off by default. To reach Klyro from your phone:

```bash
klyro remote setup
klyro remote status
```

`klyro remote setup` reads your existing `tailscale serve` setup first and takes a free HTTPS port (443, else 8443). Run it again to move the route to a port you name (`--https-port <port>`), or after you change `remote.port`: the address then stays the same. It never removes or replaces a route it did not add, and never turns on funnel. Open the address it shows on your phone, then run `klyro remote enroll` on the Mac and enter the one-time code on the phone to register its passkey, which signs it in too. A phone whose passkey was registered before Klyro kept a record of sign-in devices signs in once with a code from `klyro identity code` instead. Requests are accepted only from your own Tailscale login, on an untagged device. Settings changes and updates from the phone need that passkey's signature; role prompts change only on the Mac.

`klyro remote off` turns it off and removes only the route Klyro added.
