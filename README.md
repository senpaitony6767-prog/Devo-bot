# DEVO_BOT — Minecraft Java AFK Bot

A simple Mineflayer bot configured for the server details supplied by the project owner.

- Edition: Java
- Version: 1.21.11
- Server: `devosmpv1.mchostapp.com:57713`
- Username: `DEVO_BOT`
- Authentication: offline mode (no Microsoft password is used)
- AFK behavior: stays still after spawning
- Reconnect: enabled with an increasing delay

## Important

Only connect this bot if you own the server or have permission from its owner/admin. The server may have rules against bots or automated accounts. A kick or ban is not something this bot attempts to bypass.

## Deploy on Render

1. Upload this folder to a GitHub repository.
2. In Render, choose **New + → Blueprint** and connect that repository.
3. Render detects `render.yaml`. Create the Background Worker.
4. Check the deploy logs. A successful connection should show `Logged in` and then `Spawned in the world`.
5. Use the Render service dashboard to suspend/resume or manually redeploy the worker.

A continuously running Background Worker generally requires a paid Render instance. Do not create a Web Service for this bot: it does not serve HTTP requests.

## Environment variables

You can change these in the Render service's Environment settings:

| Variable | Default | Meaning |
|---|---|---|
| `MC_HOST` | `devosmpv1.mchostapp.com` | Server hostname |
| `MC_PORT` | `57713` | Server port |
| `MC_USERNAME` | `DEVO_BOT` | Bot username |
| `MC_VERSION` | `1.21.11` | Minecraft version |
| `AUTO_RECONNECT` | `true` | Reconnect after a normal disconnect |
| `RECONNECT_DELAY_SECONDS` | `15` | Initial reconnect delay |
| `MAX_RECONNECT_DELAY_SECONDS` | `120` | Maximum reconnect delay |

## Local run

Requires Node.js 22 or newer:

```bash
npm install
npm start
```

Stop with Ctrl+C.

## Troubleshooting

- `Unknown host` / timeout: confirm the server is online and the address/port are correct.
- `Outdated client` / `Outdated server`: check the server's actual Java version and set `MC_VERSION` accordingly.
- `Not authenticated` / username rejected: ask the server admin whether offline-mode connections are allowed and whether the username is already registered/whitelisted.
- `Kicked`: read the server's kick reason and ask its admin; this bot does not bypass server restrictions.
