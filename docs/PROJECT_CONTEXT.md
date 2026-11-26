# Project Context — SPACE SHOOTER ODYSSEY

## 1. Purpose and product definition

SPACE SHOOTER ODYSSEY is an original, **frontend-only** browser arcade shooter and gamified rewards experience. It combines responsive 2D combat, structured campaign progression, a player fleet and upgrade economy, engagement systems and a reward wallet. All progress is stored in the player's browser with `localStorage`.

The uploaded VELoop Rewards assignment defines the product objective and quality bar for the game experience: original sci-fi art direction, playable combat, campaign content, ships, power-ups, a reward economy and engagement systems. The project has since been simplified to a client-only architecture. Backend-dependent parts of the original assignment (server-side validation, authoritative ledgers, admin tools, verified ad networks, global leaderboards) are out of scope and are replaced by clearly labelled local equivalents described below.

The selected stack is React + Vite + JavaScript, Phaser 3, CSS3, browser `localStorage`, Git + GitHub and Vercel. `react-router-dom` is a supporting library for navigation.

## 2. Product goals

1. Deliver actual playable combat, not a static visual prototype.
2. Deliver five original sectors, data-driven playable missions and boss encounters (content targets in section 8).
3. Provide five differentiated ship classes and meaningful upgrade attributes.
4. Implement eight power-ups with real effects, durations, cooldowns/uses and stacking rules.
5. Persist the local player profile, progress, mission history, ship state, inventory, wallet and engagement claims in `localStorage`.
6. Operate a consistent local economy: integer balances, no negative balances, a transaction history and duplicate-claim guards.
7. Offer reward-based continuation and optional bonuses that are clearly labelled as simulated and never interrupt combat.
8. Support responsive desktop and mobile play and persisted audio preferences.
9. Deploy as a static site on Vercel with no server dependency.

## 3. Audience and roles

### Player (the only role)

Creates a local demo profile, plays eligible missions, upgrades owned ships, acquires and uses power-ups, claims daily and achievement rewards, reviews history and manages settings.

There is no administrator role, no server-side role enforcement and no admin branch. Economy values are configured in source files (`frontend/src/config/`) and changed by editing code.

## 4. Functional scope

### Sign Up / Player Profile (local demo)

- First-time Sign Up collects a display name (and starter ship choice if the starter-ship rule requires one). There is **no password, email, token or server login**.
- The profile is created in `localStorage`; revisiting the site loads it automatically.
- Profile screen shows name, level/XP, statistics and history. Settings include a confirmed "Reset local progress" action.
- This is a local demo profile, not authentication. It protects nothing and must not be described as secure.

### Dashboard and Reward Wallet

Display level/XP progress, selected ship, Credits, Energy Cores, VELoop Reward Coins (demo currency), the primary Play/Continue action, campaign/sector shortcut, hangar, power-up collection, daily missions/rewards, achievements, local high scores, wallet/reward centre and settings. All values are read from the persisted local save, or are explicitly marked as demo data.

### Campaign and missions

Sectors: Orion Frontier, Crimson Nebula, Frozen Expanse, Rift Territory and Void Citadel. Missions support locked, available, completed and replay states (derived from completion data and unlock rules, see `DATABASE_SCHEMA.md`). Preparation selects an eligible ship and reviews objectives. Gameplay supports movement/firing, enemy waves, pickups, power-ups, bosses, objective tracking and pause/resume/restart/abandon. Outcome includes result, score/statistics, stars, standard rewards, optional bonuses and next-mission eligibility.

Mission definitions are data-driven modules in `frontend/src/data/`, not one hardcoded React page per mission. Each definition supports waves, enemy composition, spawn configuration, objective, boss, difficulty, modifiers, completion rules, rewards, star criteria and unlock requirements.

### Combat, lives and shields

Core playable systems: player movement and shooting; enemy archetypes (Scout Fighter, Interceptor, Armored Cruiser, Long-Range Gunship, Elite Enemy) and bosses; shield and hull health; **lives**; temporary invulnerability after a hit or respawn; and reward collectibles (Credit chips, Energy Cores, rare VELoop Reward Coins, shield cells, repair packs and power-up capsules).

Lives: each mission attempt starts with a configurable number of lives (default `MAX_LIVES = 3`). When hull health reaches zero the player loses a life and respawns at the current wave with brief invulnerability. At zero lives the run ends in Game Over.

### Game Over, Retry and continuation

On Game Over the player chooses **Continue** (reward-based, if eligible), **Retry Mission** or **Return to Hangar**. Continuation is limited (default `MAX_CONTINUES_PER_MISSION = 1`) and restores the last wave checkpoint with one life. It is granted either by spending Energy Cores (a non-ad option) or by a **simulated reward clip**: a local placeholder screen clearly labelled "Demo reward — no real ad". A cancelled or failed simulated clip grants nothing and consumes no continue.

### Fleet and upgrades

At least five ship classes. The Hangar shows owned/locked ships, attributes, unlock conditions and selection. Upgrade attributes: weapon damage, firing rate, health, movement speed, shield capacity, special-ability cooldown and relevant projectile characteristics. Prices come from the source-defined catalogue; purchases deduct currency and apply the upgrade in a single save write.

### Power-ups and inventory

Required: Shield Pulse, Rapid Fire, Spread Shot, Homing Missiles, EMP Blast, Repair Drone, Overdrive and Emergency Warp. Inventory exposes effects, remaining uses and cooldowns. Configuration centralizes duration, cooldown, max uses, unlock/acquisition, cost and stacking behavior.

### Wallet and engagement

Wallet tracks Credits, Energy Cores and VELoop Reward Coins, with XP shown separately as progression. XP is not spendable. VELoop Reward Coins are a **demo currency with no cash or real-world value** and cannot be redeemed. Engagement systems: daily missions, login streak, achievements, mission streaks, supply drops and a limited-time event. Claims are validated by game logic and guarded against duplicates, but because data is local they are not tamper-proof.

### Simulated reward placements

Placements: `CONTINUE`, `DOUBLE_SCORE`, `DOUBLE_CREDITS`, `POWER_UP` and `DAILY_BONUS`. A reward-provider adapter interface isolates the reward source. The only implementation is a **local simulated adapter**. It is clearly labelled in the UI, is not an ad network and provides no verification. Real rewarded ads would require a trusted server and are out of scope.

### Profile, history and settings

Persist profile, statistics, mission history, best scores, selected/unlocked ships, upgrades, wallet, inventory, achievements and progress. Separate background music, sound effects and master volume controls persist locally. Provide gameplay instructions/help pages. Handle browser autoplay restrictions and start audio after user interaction.

### Local data management

Replaces the former admin branch: on load the save is validated, sanitized and migrated by schema version; corrupt or missing data falls back safely; the player can reset progress. Optional extension: export/import the save as a JSON file.

## 5. Non-functional requirements

- **Data integrity:** one validated save document, integer currency, non-negative balances, unique transaction IDs, and one write per logical change so wallet and ledger cannot diverge.
- **Reliability:** refresh must not erase legitimate progress; handle `localStorage` being unavailable, full or blocked without crashing; versioned schema with migration.
- **Honesty about limits:** local data can be edited by the player. The game must not present itself as secure, verified or leaderboard-authoritative.
- **Privacy:** store only a display name and game progress. No passwords, tokens, emails or other personal data.
- **Performance:** Phaser object pooling/collision groups; control projectile and spawn rates; optimize assets for lower-powered mobile devices; avoid writing to `localStorage` every frame.
- **Responsive UX:** desktop keyboard and mobile touch controls; layouts adapt to viewport.
- **Accessibility:** keyboard focus handling for menus/dialogs; readable contrast; reduced-motion support.
- **Maintainability:** centralized config, reusable game entities, data-driven mission content, separation of UI, game, data and storage layers; all `localStorage` access goes through one storage service.

## 6. Architecture decisions

### Frontend

React owns route transitions and application screens. Vite handles development and build. Phaser is mounted within a dedicated React game host component; it owns the real-time canvas, update loop, input, entities, physics/collisions and scene lifecycle. React overlays render pause, HUD adjuncts, Game Over, result and continuation dialogs using a typed/event-based bridge. Avoid two competing sources of truth for combat state: Phaser owns live combat state, and React/storage own persisted state.

Suggested frontend layers (inside `frontend/src/`):
- `app`: router, route guards, providers
- `pages`: route screens
- `components`: reusable UI
- `game`: Phaser scenes, entities and systems
- `data`: content definitions (missions, ships, power-ups, achievements, daily templates, events)
- `services`: storage service, economy/reward logic, reward adapter
- `config`: title, economy, gameplay constants
- `styles`: CSS variables, global styles and component styles

### Persistence

Browser `localStorage` is the only persistence layer. Structure, keys, validation and migration are specified in `DATABASE_SCHEMA.md` (the filename is kept for continuity; its content is now the local data specification). Static catalogue content lives in source files, not in storage.

### Deployment

Vercel hosts the static Vite build from the `frontend` directory (Build Command `npm run build`, Output Directory `dist`). A `vercel.json` rewrite sends all routes to `index.html`. There is no server, database, CORS or secret management.

## 7. Data ownership and trust boundaries

| Data/action | Owner |
|---|---|
| UI navigation and display state | React |
| Real-time rendering and combat simulation | Phaser |
| Player profile, progress, wallet, ships, inventory | Local save via the storage service |
| Mission, ship, power-up, achievement and event definitions | Source data modules |
| Prices, reward amounts, caps and limits | Source configuration |
| Reward/continuation completion | Local simulated adapter (no verification) |
| High scores | Local device only |

Everything is client-side, so every value can be inspected or edited by the player. Mitigations are limited to sanity validation (clamping numbers, rejecting unknown IDs, one-claim-per-run flags, schema checks). These reduce accidental corruption; they do not stop deliberate tampering. This is acceptable for a demo game with no real-world value, and must be stated wherever relevant.

## 8. Product data and content targets

| Content | Target |
|---|---:|
| Sectors | 5 |
| Playable missions | At least 50 |
| Boss encounters | At least 5 |
| Ship classes | At least 5 |
| Required power-ups | 8 |
| Daily mission templates | At least 3 |
| Achievements | At least 10 |
| Functional limited-time event | At least 1 |

These are targets from the original assignment. Development proceeds in stages, so early builds may ship a smaller playable slice; the README status rule still applies (complete only when implemented and tested).

## 9. Out of scope / not assumed

- No Java, Spring Boot, Maven, database, Supabase, REST API, JWT, server authentication, Render, Postman or admin panel.
- No real ad network, ad verification or real-money value. Simulated rewards are not an ad integration.
- No cross-device sync, global or friend leaderboards, accounts or password recovery.
- No exact final UI wireframes, production palette values or font families are prescribed by the assignment.
- Weekly/monthly leaderboards, procedural missions, cosmetics, offline-first PWA and A/B testing are optional extensions.

## 10. Open implementation decisions

Resolve and record these in the repository before release:
- Final currency prices, reward amounts, caps and cooldowns.
- Daily reset policy (default: device-local calendar date).
- Number of lives, continuation cost in Energy Cores and wave-checkpoint rules.
- Starter ship rule at sign-up.
- Whether to offer save export/import.
- Final UI color values, font assets/licences and responsive breakpoints.
- Node.js version pinned for the project.
