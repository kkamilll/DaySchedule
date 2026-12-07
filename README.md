# DaySchedule

Self-hosted daily planner, shared calendar, habit & streak tracker with real-time sync. Built with **Node.js**, **vanilla JS**, and a dual **SQLite / MongoDB** storage layer (single dependency: `mongodb`).

## Features

- **Calendar (`Today` / `Week` / `Month`)** — one-time & recurring tasks, quick-add, colors, notes, and `Ctrl+K` instant search.
- **Shared Calendars** — Personal, Couple, Family & Team spaces with 12-char invite codes, task assignees, and live SSE sync.
- **Daily Routines & Streak Counters** — 7-day check-ins, 14 milestone badges, and downloadable PNG certificates.
- **Important Dates & Yearly Summary** — countdowns, 12-month bar chart, daily activity heatmap, and routine consistency stats.
- **Backup & Demo Mode** — one-click JSON export/import and removable sample data.
- **Responsive UI** — light/dark themes, desktop sidebar, and mobile bottom navigation.

## Quick Start

Requires **Node.js `>= 22.5.0`**.

```bash
git clone https://github.com/kkamilll/DaySchedule.git
cd DaySchedule
npm install
npm start
```

Open `http://localhost:3000` and create an account. Without `MONGO_URI`, data is stored locally in `dayschedule.db` (SQLite).

## Deployment (Render + MongoDB Atlas)

1. Create a free **M0** cluster on [MongoDB Atlas](https://www.mongodb.com/atlas) and copy its connection string (`mongodb+srv://.../dayschedule?...`).
2. Deploy this repo on [Render](https://render.com) (uses `render.yaml`) and set `MONGO_URI` in **Environment**.
3. *(Optional)* Set `DISABLE_REGISTRATION=true` after creating your accounts to block public signups.

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port |
| `HOST` | `0.0.0.0` | Bind address |
| `MONGO_URI` | *(empty)* | MongoDB connection string (falls back to SQLite if empty) |
| `DB_PATH` | `./dayschedule.db` | Local SQLite path |
| `DISABLE_REGISTRATION` | `false` | Set `true` to disable new signups |

## Security

`scrypt` password hashing with per-user salt, server-side SHA-256 session tokens (`HttpOnly; SameSite=Lax; Secure`), strict per-calendar RBAC (`404` for non-members), CSRF origin checks, XSS escaping, rate limiting, and `CSP` / `HSTS` headers.

## License

Released under the [MIT License](https://github.com/kkamilll/DaySchedule/blob/main/LICENSE). Author: [Kamil](https://github.com/kkamilll).
