# SPACE SHOOTER ODYSSEY

An original, frontend-only browser space shooter. Players create a local demo profile, pilot upgradeable spaceships, battle enemy waves, collect reward pickups, complete missions and achievements, and build up a persistent fleet. The game runs entirely in the browser: there is no backend, database, REST API or server authentication, and all progress is saved with the browser's `localStorage`.

## Features

- Local Sign Up / Player Profile (demo profile; no password, no account server)
- Player dashboard with level, XP and Reward Wallet
- Five campaign sectors with data-driven missions
- Real-time 2D combat powered by Phaser 3: enemies, shooting, shields, lives and reward collectibles
- Spaceship selection and upgrades
- Eight gameplay power-ups
- Daily missions, login streak and achievements
- Game Over, Retry and reward-based continuation (clearly labelled simulated rewards)
- Local high scores and settings (audio preferences persisted locally)
- Responsive desktop (keyboard) and mobile (touch) UI

## Tech Stack

| Layer           | Technology                    |
| --------------- | ----------------------------- |
| Frontend        | React, Vite, JavaScript, CSS3 |
| Game Engine     | Phaser 3                      |
| Persistence     | Browser `localStorage`        |
| Version Control | Git, GitHub                   |
| Deployment      | Vercel                        |

Supporting library: `react-router-dom` for screen navigation.

Not used: Java, Spring Boot, Maven, PostgreSQL/Supabase, JPA/Hibernate, REST APIs, JWT, Spring Security, Postman, Render.

## Project Structure

```text
Space_Shooter_Web/
├── frontend/     # React application and Phaser game (the whole product)
├── docs/         # Project documentation
└── README.md
```

Inside `frontend/`:

```text
frontend/
├── public/assets/    # fonts, images, audio
├── src/
│   ├── app/          # router, route guards, providers
│   ├── pages/        # route screens
│   ├── components/   # reusable UI
│   ├── game/         # Phaser scenes, entities, systems
│   ├── data/         # missions, ships, power-ups, achievements, events
│   ├── services/     # localStorage access, economy and reward logic
│   ├── config/       # title, economy and gameplay configuration
│   └── styles/       # CSS tokens, global and component styles
└── package.json
```

The `backend/` folder from the earlier plan is no longer part of the project.

## Getting Started

### Requirements

- Node.js (20.19+ or 22 LTS) and npm
- A modern browser

### Run locally

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

### Production build

```bash
npm run build
npm run preview
```

## Environment Configuration

No API URL or secrets are needed. One optional variable controls the display title:

**`frontend/.env`**

```env
VITE_GAME_NAME=SPACE SHOOTER ODYSSEY
```

Keep a `frontend/.env.example` in Git and keep the real `.env` out of Git. Never put secrets in a Vite frontend: every `VITE_` variable is visible in the built site.

## Saved Data

Progress, wallet, ships, inventory, achievements and settings are stored in the browser under keys beginning `sso.v1.`. Clearing site data, switching browser or device, or using private browsing removes or isolates progress. Because the data lives on the player's device, it is **not tamper-proof and not secure storage**. Never store passwords, tokens or sensitive personal data. See `DATABASE_SCHEMA.md` for the exact structure.

## Documentation

- `PROJECT_CONTEXT.md` — goals, features and architecture
- `DATABASE_SCHEMA.md` — localStorage data structure specification
- `DESIGN_SYSTEM.md` — visual design and UI guidelines
- `TYPOGRAPHY_FONT_SPECIFICATIONS.md` — fonts and typography
- `SYSTEM_FLOW.md` — application flows, routes and internal services

## Deployment

- Hosting: Vercel (static Vite site)
- In the Vercel project set **Root Directory** to `frontend`, **Build Command** to `npm run build` and **Output Directory** to `dist`.
- Add a `frontend/vercel.json` rewrite sending all routes to `/index.html` so deep links such as `/dashboard` work after a refresh.
- Set `VITE_GAME_NAME` in the Vercel environment settings if you use it.

## Project Status

This repository is intended to contain the complete frontend, game assets and project documentation. Features should be considered complete only when implemented and tested.

---

**SPACE SHOOTER ODYSSEY** — Explore the sectors. Defeat the enemy fleets. Upgrade your ship.
