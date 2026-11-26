# Local Data Structure — Browser localStorage

> The filename `DATABASE_SCHEMA.md` is kept so existing links and the documentation set stay stable. There is **no database** in this project. This file specifies how SPACE SHOOTER ODYSSEY stores player data in the browser's `localStorage`.

## 1. Purpose and conventions

This is a **proposed data specification** for the frontend-only feature set. The assignment lists model boundaries (profile, progress, ships, wallet, inventory, engagement) but does not prescribe storage details. The structures below translate those boundaries into JSON documents.

- `localStorage` stores strings only; every value is JSON via `JSON.stringify` / `JSON.parse`.
- All keys use the prefix `sso.v1.` (`sso` = SPACE SHOOTER ODYSSEY, `v1` = storage generation).
- Each document carries its own `schemaVersion` (integer) so it can be migrated.
- Only **player-owned, changing data** is stored. Static catalogue content (missions, ships, power-ups, achievements, daily templates, events, prices, rewards) lives in source files under `frontend/src/data/` and `frontend/src/config/` and is referenced by stable text IDs.
- Stable text IDs for catalogue items: e.g. `orion-01` (mission), `ship-…` (ship), `shield-pulse` (power-up). IDs are illustrative until the catalogue is written.
- Run and transaction IDs are UUIDs from `crypto.randomUUID()`.
- Timestamps are UTC ISO-8601 strings (e.g. `2026-11-26T10:15:30.000Z`).
- Daily systems use a **device-local calendar date key** `YYYY-MM-DD` (`dateKey`).
- Currency, XP, scores and counters are **non-negative integers**. Never store floating-point balances.
- Derived values are **not** stored: player level (derived from `xp`), mission status `LOCKED`/`AVAILABLE` (derived from completion data and unlock rules) and total ships owned.
- All reads and writes go through one module, `frontend/src/services/storage`. No component or Phaser scene calls `localStorage` directly.

## 2. Keys overview

| Key | Contents | Written when |
|---|---|---|
| `sso.v1.save` | The main save document: profile, stats, wallet, transactions, missions, ships, inventory, history, high scores, engagement, reward log | On meaningful changes (sign-up, purchase, claim, mission end) |
| `sso.v1.settings` | Audio and control preferences (device preferences; may exist before sign-up) | When a setting changes |
| `sso.v1.run` | Optional checkpoint of the active run for refresh recovery | At wave checkpoints; cleared when the run ends |

The save document is deliberately **one key** so a purchase or reward (which touches wallet, ships and transactions) is a single write. `localStorage` has no multi-key transactions, so splitting these into separate keys could leave them out of sync.

## 3. Structure overview

```mermaid
flowchart TD
  SAVE[sso.v1.save] --> PROFILE[profile]
  SAVE --> STATS[stats]
  SAVE --> WALLET[wallet]
  SAVE --> TX[transactions - capped]
  SAVE --> MISSIONS[missions - by missionId]
  SAVE --> SHIPS[ships - owned and upgrades]
  SAVE --> INV[inventory - by powerUpId]
  SAVE --> HIST[history - capped]
  SAVE --> HS[highScores - top N]
  SAVE --> ENG[engagement]
  SAVE --> RLOG[rewardLog - capped]
  ENG --> DAILY[daily]
  ENG --> STREAK[loginStreak]
  ENG --> ACH[achievements]
  ENG --> DROP[supplyDrop]
  ENG --> EVT[events]
  SETTINGS[sso.v1.settings] --> AUDIO[audio]
  RUN[sso.v1.run] --> CHK[checkpoint]
  CAT[(Source catalogues: missions, ships, power-ups, achievements, events)] -. referenced by ID .-> MISSIONS
  CAT -. referenced by ID .-> SHIPS
  CAT -. referenced by ID .-> INV
  CAT -. referenced by ID .-> ACH
```

## 4. `sso.v1.save` document

### 4.1 Top level

| Field | Type | Rules |
|---|---|---|
| `schemaVersion` | integer | Required, currently `1` |
| `createdAt`, `updatedAt` | string (ISO) | `updatedAt` refreshed on every write |
| `profile` | object | See 4.2. Absent/`null` means "not signed up yet" |
| `stats` | object | See 4.3 |
| `wallet` | object | See 4.4 |
| `transactions` | array | See 4.5, capped (default 100, newest first) |
| `missions` | object | See 4.6 |
| `ships` | object | See 4.7 |
| `inventory` | object | See 4.8 |
| `history` | array | See 4.9, capped (default 50, newest first) |
| `highScores` | array | See 4.10, top 10 |
| `engagement` | object | See 4.11 |
| `rewardLog` | array | See 4.12, capped (default 100) |

### 4.2 `profile`

| Field | Type | Rules |
|---|---|---|
| `playerId` | string (uuid) | Local identifier only; not an account |
| `displayName` | string | 3–20 characters after trimming; letters, digits, spaces, `_` and `-`; rendered as text only, never as HTML |
| `xp` | integer | `>= 0`. Level is derived from this by the XP curve in `config` |
| `selectedShipId` | string | Must be an owned ship ID |
| `currentSectorId` | string | Must be a known sector ID |
| `createdAt`, `lastLoginAt` | string (ISO) | |

No password, email, token or other personal data is stored.

### 4.3 `stats`

`totalScore`, `bestScore`, `missionsCompleted`, `enemiesDefeated`, `bossesDefeated`, `playTimeMs`, `currentMissionStreak`, `longestMissionStreak` — all non-negative integers.

### 4.4 `wallet`

| Field | Type | Rules |
|---|---|---|
| `credits` | integer | `>= 0`, spendable |
| `energyCores` | integer | `>= 0`, spendable |
| `rewardCoins` | integer | `>= 0`. **VELoop Reward Coins, a demo currency**: no cash value, not redeemable, shown separately |

XP lives in `profile`, not in the wallet, because it is progression and not spendable.

### 4.5 `transactions` (wallet history)

Append-only list of records (newest first, capped). Corrections are new entries, not edits.

| Field | Type | Rules |
|---|---|---|
| `id` | string (uuid) | Unique |
| `currency` | string | `CREDITS`, `ENERGY_CORES` or `REWARD_COINS` |
| `type` | string | `CREDIT`, `DEBIT`, `MISSION_REWARD`, `PICKUP`, `UPGRADE_PURCHASE`, `SHIP_UNLOCK`, `POWERUP_PURCHASE`, `DAILY_BONUS`, `ACHIEVEMENT`, `CONTINUE_COST`, `SIMULATED_REWARD`, `RESET` |
| `amount` | integer | Positive magnitude; `type` gives the direction |
| `balanceAfter` | integer | `>= 0` |
| `source` | string | e.g. `mission`, `hangar`, `daily` |
| `refId` | string | Run, mission, item or claim reference |
| `createdAt` | string (ISO) | |

When the cap is reached the oldest entries are dropped; balances in `wallet` remain authoritative.

### 4.6 `missions` (progress by mission ID)

```json
"missions": {
  "orion-01": {
    "completed": true,
    "bestScore": 12450,
    "bestStars": 3,
    "bestDurationMs": 98000,
    "attempts": 2,
    "completedAt": "2026-11-26T10:15:30.000Z"
  }
}
```

Only missions that have been attempted get an entry. **Locked / available / completed / replay** is derived: a mission is `COMPLETED` if `completed` is true (replayable), `AVAILABLE` if its unlock requirements are met, otherwise `LOCKED`. Initially only the first mission is available. Best values only ever increase.

### 4.7 `ships`

```json
"ships": {
  "owned": {
    "ship-starter": {
      "ownedAt": "2026-11-26T10:00:00.000Z",
      "upgrades": {
        "weaponDamage": 1,
        "fireRate": 0,
        "health": 2,
        "moveSpeed": 0,
        "shieldCapacity": 1,
        "specialCooldown": 0
      }
    }
  }
}
```

- Keys under `owned` are ship IDs from the ship catalogue. A ship not listed is locked.
- Upgrade values are integer levels, `0` up to the maximum level defined per attribute in the catalogue. Final stats are computed at runtime from the catalogue base stats plus levels; computed stats are never stored.
- The selected ship is `profile.selectedShipId`, a single value, so "at most one selected ship" cannot be violated.

### 4.7a Upgrade attributes

`weaponDamage`, `fireRate`, `health`, `moveSpeed`, `shieldCapacity`, `specialCooldown`, plus projectile characteristics where the ship design uses them.

### 4.8 `inventory`

```json
"inventory": {
  "shield-pulse": { "quantity": 2, "remainingUses": 2 },
  "rapid-fire":   { "quantity": 1, "remainingUses": 1 }
}
```

Keys are the eight power-up IDs. `quantity` and `remainingUses` are integers `>= 0`. Cooldowns and active durations exist only while a run is in progress (in Phaser or in `sso.v1.run`) and are not stored here.

### 4.9 `history` (mission/run summaries)

| Field | Type |
|---|---|
| `runId` | string (uuid) |
| `missionId`, `shipId` | string |
| `result` | `COMPLETED`, `GAME_OVER` or `ABANDONED` |
| `score`, `stars`, `durationMs` | integer |
| `enemiesDefeated`, `damageTaken`, `livesLost`, `continuesUsed` | integer |
| `creditsEarned`, `xpEarned` | integer |
| `endedAt` | string (ISO) |

Capped list. This is the single source for the Profile history screen.

### 4.10 `highScores` (local only)

Top 10 entries: `runId`, `missionId` (or `null` for overall), `displayName`, `score`, `durationMs`, `achievedAt`. Sort by higher score, then shorter duration, then earlier `achievedAt`. These scores are **device-local** and not validated against any server.

### 4.11 `engagement`

```json
"engagement": {
  "lastSeenDateKey": "2026-11-26",
  "daily": {
    "dateKey": "2026-11-26",
    "missions": [
      { "id": "daily-destroy-30", "progress": 12, "target": 30, "status": "ACTIVE" }
    ]
  },
  "loginStreak": {
    "current": 3,
    "longest": 5,
    "lastClaimDateKey": "2026-11-26"
  },
  "achievements": {
    "first-victory": { "progress": 1, "unlockedAt": "2026-11-26T10:15:30.000Z", "rewardClaimedAt": null }
  },
  "supplyDrop": { "lastClaimAt": null, "claimCount": 0 },
  "events": {
    "launch-event": { "progress": 4, "status": "ACTIVE", "claimedAt": null }
  }
}
```

- **Daily missions:** `status` is `ACTIVE`, `COMPLETED`, `CLAIMED` or `EXPIRED`. When `daily.dateKey` differs from today's device-local date, unclaimed items expire and new ones are drawn from at least three catalogue templates. A claim is allowed once per `dateKey` and sets `CLAIMED`.
- **Login streak:** claiming on the day after `lastClaimDateKey` increments `current`; claiming again the same day does nothing; any larger gap resets `current` to 1; `longest` never decreases.
- **Clock handling:** `lastSeenDateKey` records the latest date seen. If today's date is earlier than `lastSeenDateKey` (clock set backwards), no new daily or streak claim is allowed. This blocks accidental or casual repeats only; the device clock and storage can still be manipulated deliberately.
- **Achievements:** keys are achievement IDs from the catalogue (at least ten). `progress` is an integer, `unlockedAt` and `rewardClaimedAt` are ISO strings or `null`. The reward is claimable once (`rewardClaimedAt` null → set).
- **Supply drop:** selection and probabilities are defined in config; `lastClaimAt` enforces the cooldown.
- **Events:** the limited-time event definition (name, `startsAt`, `endsAt`, objective, reward) lives in the catalogue and is checked against the device clock. `status` is `ACTIVE`, `COMPLETED` or `CLAIMED`.

### 4.12 `rewardLog` (simulated rewards and continuation)

| Field | Type | Rules |
|---|---|---|
| `id` | string (uuid) | Unique |
| `placement` | string | `CONTINUE`, `DOUBLE_SCORE`, `DOUBLE_CREDITS`, `POWER_UP`, `DAILY_BONUS` |
| `method` | string | `ENERGY_CORES` (spent) or `SIMULATED_CLIP` (local demo, no real ad) |
| `runId` | string | Run the reward applies to |
| `status` | string | `GRANTED`, `CANCELLED` or `EXPIRED` |
| `amount`, `currency` | integer / string | Optional; the reward value |
| `createdAt` | string (ISO) | |

Used to enforce per-run limits (default: one continuation, one double-score, one double-credits per mission run) and to show reward history. Entries from `SIMULATED_CLIP` are always labelled as demo in the UI.

## 5. `sso.v1.settings` document

```json
{
  "schemaVersion": 1,
  "audio": {
    "masterVolume": 0.8,
    "musicEnabled": true,
    "musicVolume": 0.6,
    "sfxEnabled": true,
    "sfxVolume": 0.8
  },
  "reducedMotion": null
}
```

Volumes are numbers from 0 to 1 (clamped on load). `reducedMotion` is `null` (follow the system `prefers-reduced-motion`), `true` or `false`. Additional control preferences can be added if implemented. Settings are kept apart from the save so they survive a progress reset and apply before sign-up.

## 6. `sso.v1.run` document (optional checkpoint)

```json
{
  "schemaVersion": 1,
  "runId": "uuid",
  "missionId": "orion-03",
  "shipId": "ship-starter",
  "startedAt": "2026-11-26T10:12:00.000Z",
  "waveCheckpoint": 2,
  "score": 3400,
  "lives": 2,
  "continuesUsed": 0,
  "claims": { "doubleScore": false, "doubleCredits": false },
  "finalized": false
}
```

- Written at wave boundaries only, never every frame.
- On start-up, if a non-finalized run exists the player can **Resume from checkpoint** or **Abandon**.
- Cleared (or marked `finalized: true`) when a run ends so its rewards cannot be claimed twice.
- Restart creates a new `runId`; the old run cannot grant rewards again.

## 7. Defaults, validation and limits

- **Defaults:** a new save has `0` currency (or starter amounts from config), only the starter ship owned, empty inventory/history, first mission available.
- **Validate on load:** parse with `try/catch`; check `schemaVersion`; coerce numbers to non-negative integers and clamp to configured maxima; drop unknown mission, ship, power-up and achievement IDs; ensure `selectedShipId` is owned; cap array lengths.
- **Corrupt data:** if the save cannot be parsed, do not overwrite it silently. Offer the player a reset (optionally keeping the broken string for export) and start from defaults only after confirmation.
- **Size:** `localStorage` allows roughly 5 MB per origin; this design stays far below that thanks to capped arrays. Do not store images, audio or large logs.
- **Unavailable storage:** private mode or blocked storage can throw. Wrap every read/write in `try/catch`, fall back to in-memory state, and show a visible "progress will not be saved" notice.
- **Write frequency:** save on meaningful events (sign-up, purchase, reward claim, mission end, setting change), never per frame or per bullet.
- **Same-origin only:** data is per browser profile and per origin; the production URL, preview URLs and `localhost` do not share saves.

## 8. Logical operations (replacing database transactions)

Each operation reads the save, validates, computes the **entire** new state in memory, then performs **one** `setItem` of `sso.v1.save`. If validation fails, nothing is written.

### Ship upgrade

Check the ship is owned, the attribute is below its max level, and the catalogue price is affordable → deduct the currency → increase the upgrade level → prepend a `UPGRADE_PURCHASE` transaction → write once. Prices come only from the catalogue, never from UI state.

### Mission completion

Check the run is not finalized → compute score, stars, XP and rewards from the run result using catalogue/config rules → update `missions`, `stats`, `profile.xp`, `wallet`, `transactions`, `history` and `highScores` → update daily/achievement/event progress → mark the run finalized → write once.

### Continuation

Check `continuesUsed` is below the per-mission limit and a checkpoint exists → if method is `ENERGY_CORES`, debit the configured cost → record in `rewardLog` and update the run → write once. A cancelled simulated clip records `CANCELLED` and changes nothing else.

### Daily / achievement claim

Check the item is `COMPLETED` and not `CLAIMED` (and the `dateKey` is today for daily items) → credit the reward → set the claimed state → prepend a transaction → write once.

## 9. Versioning and migration

- `schemaVersion` starts at `1`. Any change to field meaning or shape increments it.
- On load, run migrations in order (`1 → 2 → …`) in a pure function, then validate. Never mutate unknown future versions: if a save has a higher version than the app understands, refuse to overwrite it and prompt the player.
- Adding new optional fields with safe defaults does not require a version bump if the loader fills missing fields.
- The key prefix `sso.v1.` identifies the storage generation; a future incompatible rewrite would use `sso.v2.` with a one-time import from `v1`.

## 10. Reset, export and import

- **Reset local progress:** a confirmation dialog states what will be erased, then deletes `sso.v1.save` and `sso.v1.run` (settings are kept unless the player chooses otherwise) and returns to Sign Up.
- **Export / import (optional extension):** export the save document as a JSON file; import runs the full validation and migration path and never trusts imported numbers blindly.

## 11. Security and privacy notes

- `localStorage` is readable and editable by the player, by browser extensions and by any script running on the same origin. Treat all saved values as untrusted when loaded.
- Store no secrets, passwords, tokens or sensitive personal data. The display name is the only user-entered text.
- Render the display name as React text; never use `dangerouslySetInnerHTML` with stored data.
- Because the economy is client-side, progress, wallet and high scores are demo-grade. Do not attach real-world value to them.
- Keep dependencies minimal and avoid third-party scripts that could read the same origin's storage.
