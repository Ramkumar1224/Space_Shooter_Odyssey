# System Flow — SPACE SHOOTER ODYSSEY

## 1. System context

```mermaid
flowchart TD
  P[Player] --> UI[React + Vite Application]
  UI --> GAME[Phaser 3 Runtime]
  UI --> SVC[Local Services: storage, economy, rewards]
  GAME <--> BRIDGE[Event Bridge]
  BRIDGE <--> UI
  SVC --> LS[(Browser localStorage)]
  SVC --> CAT[Source Catalogues and Config]
  SVC --> RA[Reward Adapter - local simulated]
  HOST[Vercel static hosting] -. serves .-> UI
```

React owns navigation and application UI. Phaser owns the active game canvas and combat loop. Local services own saving, validation, economy rules and reward logic. `localStorage` is the only persistence. Static catalogues (missions, ships, power-ups, achievements, events) and configuration live in source files. There is no server, database, REST API, JWT or server-side authentication.

## 2. Sign Up, local profile and app start

```mermaid
flowchart TD
  START[Open App] --> LOAD[Load and validate sso.v1.save]
  LOAD --> OKLOAD{Readable and valid?}
  OKLOAD -- Corrupt --> RECOVER[Offer reset or export of broken data]
  RECOVER --> SIGNUP
  OKLOAD -- Storage unavailable --> MEM[Use in-memory state and show not-saved notice]
  MEM --> SIGNUP
  OKLOAD -- Valid --> HASP{Profile exists?}
  HASP -- No --> SIGNUP[Sign Up: display name]
  SIGNUP --> VALID[Validate name: 3-20 chars, allowed characters]
  VALID --> OK{Valid?}
  OK -- No --> ERROR[Show inline error]
  ERROR --> SIGNUP
  OK -- Yes --> INIT[Create profile, wallet, starter ship, first mission available]
  INIT --> SAVEW[Write save once]
  HASP -- Yes --> DAILY[Run daily rollover and login streak check]
  SAVEW --> HOME[Player dashboard]
  DAILY --> HOME
  HOME --> RESET[Settings: Reset local progress with confirmation]
  RESET --> SIGNUP
```

Sign Up is a **local demo profile**: display name only, no password, email or token. Route guards redirect to `/signup` when no profile exists. This is not authentication and provides no security.

## 3. Dashboard and navigation

The dashboard loads the profile, progress, selected ship, wallet, inventory summary, daily missions/rewards, achievements and local high-score preview from the save. Its main call to action is Play or Continue Mission. Shortcuts route to campaign, hangar, power-up collection, daily missions, daily rewards, achievements, local high scores, wallet/reward centre, profile and settings.

```mermaid
flowchart TD
  HOME[Dashboard] --> CAMPAIGN[Campaign / Sector]
  HOME --> HANGAR[Ship Hangar]
  HOME --> POWER[Power-up Collection]
  HOME --> DAILY[Daily Missions / Rewards]
  HOME --> ACH[Achievements]
  HOME --> BOARD[Local High Scores]
  HOME --> WALLET[Wallet / Reward Center]
  HOME --> PROFILE[Profile / History]
  HOME --> SETTINGS[Settings / Help]
  HOME --> PLAY[Play / Continue]
  PLAY --> CAMPAIGN
```

## 4. Campaign, mission preparation and gameplay

```mermaid
flowchart TD
  SECTOR[Select Sector] --> MISSION[Select Mission]
  MISSION --> STATE{Mission state}
  STATE -- Locked --> LOCK[Show unlock requirements]
  STATE -- Available / Completed replay --> PREP[Mission Preparation]
  PREP --> SHIP[Select eligible owned ship]
  SHIP --> OBJ[Review objectives and rules]
  OBJ --> START[Create run: new runId, lives, checkpoint]
  START --> PHASER[Start Phaser scene]
  PHASER --> COMBAT[Movement, firing, enemies, pickups, power-ups, objectives]
  COMBAT --> PAUSE{Pause / resume / restart / abandon?}
  PAUSE -- Pause --> PSTATE[Hold pause state]
  PSTATE --> COMBAT
  PAUSE -- Resume --> COMBAT
  PAUSE -- Restart --> NEW[Create a new run; the old run cannot grant rewards again]
  NEW --> PHASER
  PAUSE -- Abandon --> ABANDON[Record as abandoned, no rewards]
  COMBAT --> OUTCOME{Completion or Game Over?}
  OUTCOME -- Complete --> RESULT[Finalize result]
  OUTCOME -- Game Over --> FAILED[Game Over screen]
```

### Campaign content

Sectors: Orion Frontier, Crimson Nebula, Frozen Expanse, Rift Territory, Void Citadel.

Mission states: locked, available, completed and replayable, derived from the save and unlock rules. Initially only the first mission is unlocked. Completing a mission unlocks the next eligible mission. At least 50 playable, data-driven missions are targeted; mission cards must not all launch one identical hardcoded encounter.

Mission objective types include destroy required enemies, survive a duration, defeat a boss, protect a target, collect mission items, destroy a specified enemy type, complete with limited damage or finish within a time target.

### Phaser gameplay responsibilities

- Player movement and firing; desktop keyboard and mobile touch/drag/virtual joystick.
- Play-area bounds, frame-rate-independent movement and tab visibility handling (auto-pause when hidden).
- Player hull health, shield, **lives**, damage, hit feedback, temporary invulnerability, respawn and defeat.
- Enemy archetypes: Scout Fighter, Interceptor, Armored Cruiser, Long-Range Gunship and Elite Enemy, plus bosses.
- Configured enemy waves, spawn intervals/positions, difficulty and boss conditions.
- Projectile ownership and collision groups; avoid unintended repeated damage per overlap.
- **Reward collectibles:** Credit chips, Energy Cores, rare VELoop Reward Coins (demo), shield cells, repair packs and power-up capsules; collected amounts are held in the run and committed on mission end (or on Game Over according to the configured rule).
- Combat pickups and power-up effects.
- Objective progress, score events, pause/resume and wave checkpoints (written to `sso.v1.run` at wave boundaries only).

Combat runs entirely in the browser and is not cheat-proof. Results are checked only by local sanity rules (known mission, finalized-run flag, bounded values). Document this limitation wherever scores or rewards are shown.

## 5. Mission outcome and reward claim

```mermaid
flowchart TD
  COMPLETE[Mission objectives complete] --> CALC[Calculate score, stars, XP and standard rewards from config]
  CALC --> FINAL{Run already finalized?}
  FINAL -- Yes --> NOOP[Ignore: no duplicate reward]
  FINAL -- No --> TX[Single save write: progress, stats, wallet, transactions, history, high scores, daily and achievement progress, finalize run]
  TX --> RESULT[Show result, stats, stars, standard rewards and unlocks]
  RESULT --> BONUS{Optional bonus available?}
  BONUS -- Decline --> KEEP[Keep standard reward; continue]
  BONUS -- Accept --> SIM[Simulated reward clip - labelled demo]
  SIM --> GRANT[Grant bonus once and log it]
  GRANT --> KEEP
  KEEP --> NEXT[Unlock next mission / return to campaign or hangar]
```

The result screen displays result, score, duration, enemies/bosses defeated, accuracy where measurable, damage taken, lives lost, power-ups used, Credits, XP, stars and new unlocks. Three-star criteria are configurable and documented; for example, completion, a performance target and a higher target. Standard rewards are never withheld when the player declines an optional bonus.

## 6. Lives, Game Over, Retry and continuation

```mermaid
flowchart TD
  HIT[Hull reaches zero] --> LIFE{Lives remaining?}
  LIFE -- Yes --> RESPAWN[Lose one life, respawn at wave with brief invulnerability]
  RESPAWN --> COMBAT[Continue combat]
  LIFE -- No --> OVER[Game Over screen]
  OVER --> ELIGIBLE{Checkpoint exists and continue limit available?}
  ELIGIBLE -- No --> OPTIONS[Retry Mission / Return to Hangar]
  ELIGIBLE -- Yes --> OFFER[Offer Continue or decline]
  OFFER --> CHOICE{Player choice}
  CHOICE -- Decline --> OPTIONS
  CHOICE -- Spend Energy Cores --> PAY{Enough Energy Cores?}
  PAY -- No --> OPTIONS
  PAY -- Yes --> DEBIT[Debit cost, log reward entry]
  CHOICE -- Watch simulated reward clip --> SIM[Demo reward screen]
  SIM --> DONE{Completed?}
  DONE -- Cancelled / failed --> NO[No reward, no continue consumed]
  NO --> OPTIONS
  DONE -- Yes --> LOG[Log GRANTED entry]
  DEBIT --> RESTORE[Restore last wave checkpoint with one life]
  LOG --> RESTORE
  RESTORE --> RESUME[Resume Phaser mission]
  OPTIONS --> RETRY[New run on Retry]
```

Example default `MAX_CONTINUES_PER_MISSION = 1` and `MAX_LIVES = 3` are illustrative and configurable in `frontend/src/config/`. Reopening the dialog cannot reset the limit because usage is recorded in the run and `rewardLog`. A cancelled simulated clip must not consume an unused continue or grant anything. Never show rewards or dialogs during active combat; continuation is offered only on the Game Over screen.

## 7. Ship hangar and upgrades

```mermaid
flowchart TD
  H[Open Hangar] --> LIST[Read ship catalogue and owned ships from save]
  LIST --> VIEW[Inspect ship attributes / unlock rules]
  VIEW --> SELECT[Select owned ship]
  VIEW --> UPGRADE[Choose attribute upgrade]
  VIEW --> UNLOCK[Unlock eligible ship]
  SELECT --> SELW[Update selectedShipId, write save]
  UPGRADE --> CONFIRM[Show price from catalogue and confirmation]
  CONFIRM --> CHECK[Validate owned, below max level, enough currency]
  UNLOCK --> CHECK
  CHECK -- Invalid --> DENY[Show reason, no change]
  CHECK -- Valid --> ATOMIC[Compute full new state: debit + ownership/upgrade + transaction]
  ATOMIC --> WRITE[Single save write]
  WRITE --> UPDATED[Show updated wallet and ship stats]
  UPDATED --> H
```

Upgrade attributes include weapon damage, firing rate, health, movement speed, shield capacity and special ability cooldown. Prices come from the source catalogue. Because the whole new state is computed first and written once, a failed operation cannot leave currency deducted without the upgrade.

## 8. Power-ups and inventory

Required power-ups and expected behavior:

| Power-up | Gameplay effect |
|---|---|
| Shield Pulse | Temporary protection; duration, cooldown, shield visuals |
| Rapid Fire | Temporary firing-rate multiplier; restore base rate on expiry |
| Spread Shot | Multiple projectiles at configured angles and limits |
| Homing Missiles | Limited missiles select and track eligible targets |
| EMP Blast | Radius-based disable/damage with eligible-target rules |
| Repair Drone | Restore bounded health; respect max health |
| Overdrive | Temporary configured stat multipliers and stacking rules |
| Emergency Warp | Safe reposition or brief defensive window |

Flow: read catalogue and inventory → inspect effect → acquire via an allowed method (purchase, pickup capsule or reward) → inventory updated in one save write → activate in mission → check quantity, remaining uses and cooldown → Phaser applies the effect → record usage → update remaining uses and cooldown. Activation does not itself create a reward claim.

## 9. Wallet, reward centre and engagement

### Wallet

Balances: Credits, Energy Cores and VELoop Reward Coins (demo currency, no real value). XP is shown separately and is not spendable. Show transaction and reward history with source, amount, type, timestamp and reference.

Illustrative starting economy values from the assignment (initial examples, not final rates; actual values live in `frontend/src/config/economy.js`):
- Standard mission completion: 100 Credits
- Normal enemy: 2 Credits
- Elite enemy: 10 Credits
- Boss: 250 Credits
- Daily mission: 150 Credits
- Three-star bonus: 50 Credits

### Daily missions and login streak

At least three daily mission templates (examples: destroy 30 enemies, complete two missions, defeat one elite, use power-up three times, or complete without losing all lives). Track progress and claim once per device-local calendar day. The login streak records current and longest streak, last claim date, next reward and reset rules. A clock moved backwards does not allow repeat claims (see `DATABASE_SCHEMA.md`); this is a convenience guard, not tamper protection.

### Achievements, mission streaks and supply drops

At least ten achievements with defined criteria and one-time awards. Mission streaks have explicit reset and milestone rules. Supply drops use defined probabilities where random, cooldowns, claim history and repeat limits, all from configuration.

### Limited-time event and local high scores

At least one functional event with start/end time, eligibility, objective, progress and reward, checked against the device clock. The leaderboard is a **local high-score list** on this device, with documented tie-breaking (higher score, shorter duration, earlier time). It is not a global or validated leaderboard.

## 10. Simulated reward state machine

```mermaid
stateDiagram-v2
  [*] --> OFFERED
  OFFERED --> STARTED: player accepts
  OFFERED --> EXPIRED: dialog closed or run ends
  STARTED --> COMPLETED: demo clip finishes
  STARTED --> CANCELLED: player cancels or clip fails
  COMPLETED --> GRANTED: limits pass, reward applied once
  COMPLETED --> CANCELLED: limit already used
  GRANTED --> [*]
  CANCELLED --> [*]
  EXPIRED --> [*]
```

Placements: `CONTINUE`, `DOUBLE_SCORE`, `DOUBLE_CREDITS`, `POWER_UP`, `DAILY_BONUS` (an additional mission reward can be a configured subtype). Centralize identifiers. Keep reward state separate from gameplay state.

A reward adapter interface isolates the reward source. The only implementation is a **local simulated adapter**, always labelled "Demo reward — no real ad". It performs no verification: a click or timer is not proof of anything, and it is not an ad network. A real rewarded-ad integration would need a trusted server and is out of scope.

Example limits are tuning examples: one continuation, one double-score and one double-Credits per mission run by default. Actual settings live in config. Never show rewards during combat or make them compulsory.

## 11. Profile, history and settings

Profile displays player stats, best scores, mission history, selected/unlocked ships, wallet/inventory and achievement progress. Audio settings independently control background music, sound effects and master volume and are persisted in `sso.v1.settings`. Help pages explain gameplay instructions and controls. Settings also expose Reset local progress (confirmed) and, optionally, save export/import.

## 12. Local data management (replaces the admin branch)

```mermaid
flowchart TD
  LOAD[App start] --> READ[Read keys sso.v1.*]
  READ --> PARSE{Parse OK?}
  PARSE -- No --> BAD[Do not overwrite; offer reset or export]
  PARSE -- Yes --> VER{schemaVersion known?}
  VER -- Older --> MIG[Run migrations in order]
  VER -- Newer --> LOCK[Refuse to overwrite; show message]
  VER -- Current --> SAN[Sanitize: clamp numbers, drop unknown IDs, cap arrays]
  MIG --> SAN
  SAN --> READY[State ready]
  READY --> CHANGE[Meaningful change]
  CHANGE --> COMPUTE[Compute full new state in memory]
  COMPUTE --> WRITE[One setItem in try/catch]
  WRITE -- Fails --> FALL[Keep in-memory state and warn: progress not saved]
```

There is no admin role, economy console, audit panel or analytics backend. Economy tuning is done by editing source configuration. Any "statistics" shown to the player are computed from their own saved history.

## 13. Route map and internal services

### Routes (React Router)

| Route | Purpose | Guard |
|---|---|---|
| `/` | Redirect to dashboard or sign-up | None |
| `/signup` | Create local demo profile | Redirect to dashboard if a profile exists |
| `/dashboard` | Player dashboard and wallet strip | Profile required |
| `/campaign` | Sector and mission selection | Profile required |
| `/mission/:missionId/prepare` | Mission preparation | Profile required; mission not locked |
| `/play/:missionId` | Phaser game host | Profile required; valid prepared run |
| `/hangar` | Ships and upgrades | Profile required |
| `/powerups` | Power-up collection | Profile required |
| `/daily` | Daily missions, streak and rewards | Profile required |
| `/achievements` | Achievements | Profile required |
| `/scores` | Local high scores | Profile required |
| `/wallet` | Wallet and reward history | Profile required |
| `/profile` | Profile and mission history | Profile required |
| `/settings` | Audio, motion, reset | None |
| `/help` | Gameplay instructions | None |

Because the site is a static Vite build, Vercel needs a `vercel.json` rewrite to `index.html` so these deep links work on refresh. Mission IDs in URLs are validated against the catalogue; unknown or locked IDs redirect to the campaign.

### Internal service functions (illustrative names)

| Service | Responsibilities |
|---|---|
| `storage` | `loadSave`, `writeSave`, `loadSettings`, `writeSettings`, `loadRun`, `writeRun`, `clearRun`, `resetProgress`, validation and migration |
| `economy` | `canAfford`, `applyDebit`, `applyCredit`, `buildTransaction`, `levelFromXp` |
| `missions` | `getMissionState`, `computeResult`, `finalizeRun` |
| `hangar` | `selectShip`, `upgradeShip`, `unlockShip` |
| `powerups` | `acquirePowerUp`, `consumePowerUp` |
| `engagement` | `rolloverDaily`, `claimDaily`, `claimStreak`, `updateAchievements`, `claimAchievement`, `claimSupplyDrop`, `updateEvent` |
| `rewards` | `requestContinue`, `requestBonus`, `logRewardEntry`; wraps the simulated adapter |

These are internal JavaScript modules, not network endpoints. Every function returns a result or error object and never fabricates success when a write fails.

## 14. Game events

An internal event bridge between Phaser and React (and the engagement service) carries events such as:
`run_started`, `mission_started`, `enemy_defeated`, `boss_defeated`, `pickup_collected`, `life_lost`, `game_over`, `continue_used`, `mission_completed`, `mission_failed`, `ship_selected`, `ship_upgraded`, `powerup_used`, `reward_granted`, `daily_mission_completed`, `achievement_unlocked`.

These events drive daily-mission and achievement progress and UI feedback. They are **not** sent to any analytics service and are not persisted as an event log; only the resulting progress is saved.

## 15. Error and recovery rules

- A failed `localStorage` write must not fabricate wallet or progression success; show a warning and keep the in-memory state.
- Disable duplicate submission in the UI while a save or claim is pending.
- A finalized run cannot grant rewards again; restart creates a new run.
- A cancelled or failed simulated reward grants nothing and does not consume an unused continuation.
- A purchase either completes fully (one write) or changes nothing.
- Unknown mission, ship or power-up IDs found in the URL or the save are rejected or dropped.
- Refreshing during a run offers Resume from checkpoint or Abandon; completed progress is never lost.
- Handle blocked or full storage and corrupt data as described in `DATABASE_SCHEMA.md`.

## 16. Test and acceptance path

Verify the end-to-end sequence: Sign Up (local profile) → dashboard → select ship → start eligible mission → combat controls, shooting, collisions, shields and lives → objectives/waves/boss → complete or reach Game Over → result, wallet and transaction update → Retry or reward-based continuation (both paths and the cancel path) → optional simulated bonus → hangar upgrade → mission unlock and wallet persist after a page refresh. Repeat critical claims (daily, achievement, continue) to confirm duplicates are rejected. Test corrupt and missing `localStorage` data, Reset local progress, mobile touch and desktop keyboard controls, a Vercel deep-link refresh, and a production `npm run build`. The demo must label simulated rewards as demo.
