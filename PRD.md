# PRD: Turnip Market — Pomodoro Productivity Timer

> **Version:** 1.0  
> **Last Updated:** 2026-03-17  
> **Author:** Tikoma (Gustika)  
> **Repo:** `neppyywashere/turnip-market-pomodoro`  
> **Live:** https://turnipmarket.vercel.app  

---

## 1. Product Overview

Turnip Market adalah Pomodoro productivity timer yang dibungkus dalam pixel-art farming game. User "menanam" turnip saat memulai focus session, mengamati turnip tumbuh selama countdown berlangsung, kemudian "memanen" saat sesi selesai dan menjualnya di daily market dengan harga yang berfluktuasi setiap hari.

**Tagline:** *"Grow your productivity, one turnip at a time."*

### 1.1 Problem Statement

Pomodoro timer apps umumnya monoton dan kurang memberikan sense of progress. User cenderung meninggalkan atau mengabaikan timer karena tidak ada feedback loop yang engaging. Turnip Market memecahkan ini dengan menggabungkan gamification farming + economy system yang memberi reward tangible (gold) atas setiap fokus session yang diselesaikan.

### 1.2 Target Users

- Mahasiswa dan remote workers yang menggunakan Pomodoro technique
- Penggemar cozy game/casual game yang butuh productivity tool
- User yang menginginkan low-friction timer tanpa perlu signup/login

### 1.3 Design Principles

- **Cozy, not stressful** — visual farming theme mengurangi anxiety terkait deadline
- **Zero friction** — no login, no setup, langsung bisa dipakai
- **Rewarding** — setiap sesi yang selesai menghasilkan gold, memberi dopamine loop
- **Persistent** — progress tersimpan di localStorage sehingga user tidak kehilangan data

---

## 2. Tech Stack

| Layer | Technology | Version |
|---|---|---|
| Framework | Next.js | 16 |
| UI Library | React | 19 |
| Language | TypeScript | 5 |
| Styling | Tailwind CSS | 4 |
| Animation | Framer Motion | 12 |
| Deployment | Vercel | - |
| Audio | Web Audio API (synthesized SFX) + HTML5 Audio (BGM) | - |
| Persistence | localStorage | - |

---

## 3. Architecture

### 3.1 Project Structure

```
src/
├── app/
│   ├── page.tsx            # Main app — useReducer state machine, layout, event handlers
│   └── layout.tsx          # Root layout, metadata, font loading
├── components/
│   ├── TimerDisplay.tsx    # Circular countdown timer UI with progress ring
│   ├── FarmView.tsx        # Turnip farm area — SVG growth sprites + harvest interaction
│   ├── ToolBar.tsx         # Start / Pause / Resume / Reset controls
│   ├── StatsPanel.tsx      # Right sidebar — gold, harvests, market price, season info
│   ├── HarvestModal.tsx    # Post-harvest reward popup with gold animation
│   ├── SettingsPanel.tsx   # Modal — timer durations, audio toggles, season override
│   └── PixelIcons.tsx      # All SVG pixel-art icon components
└── lib/
    ├── timer.ts            # Timer types, growth stage calculation, time formatting
    ├── market.ts           # Daily price generation (seeded PRNG by date)
    ├── seasons.ts          # Season detection (month-based) + 4 color themes
    ├── storage.ts          # localStorage persistence (load/save/recordHarvest)
    └── audio.ts            # AudioManager singleton — synthesized SFX + BGM control
```

### 3.2 State Machine

Core state dikelola via `useReducer` di `page.tsx`. Flow utama:

```
IDLE → START_FOCUS → FOCUS → (timer complete) → HARVEST_READY → HARVEST → START_BREAK → BREAK → (timer complete) → IDLE
```

**TimerState enum:** `IDLE | FOCUS | PAUSED | HARVEST_READY | BREAK | BREAK_PAUSED`

**GrowthStage enum:** `empty | seed | sprout | leaves | ready`

Growth stage di-map dari elapsed percentage:
- 0–33% → `seed`
- 33–66% → `sprout`  
- 66–99% → `leaves`
- 100% → `ready`

### 3.3 Persisted State Schema

```typescript
interface PersistedState {
  totalGold: number;
  totalHarvests: number;
  focusMinutes: number;       // default: 25
  shortBreakMinutes: number;  // default: 5
  longBreakMinutes: number;   // default: 15
  dailyHarvest: DailyHarvestEntry[];  // last 30 days
  soundEnabled: boolean;      // default: true
  bgmEnabled: boolean;        // default: false
  seasonOverride: string | null;
}
```

Disimpan di `localStorage` dengan key `turnip-market-state`. Hydrated on mount untuk menghindari SSR mismatch.

---

## 4. Current Features (v1.0)

### 4.1 Pomodoro Timer
- Configurable focus duration (5–60 min, default 25 min)
- Configurable short break (1–15 min, default 5 min)
- Configurable long break (10–30 min, default 15 min) — **NOTE: setting ada tapi belum dipakai, selalu short break**
- Pause/resume support di focus dan break mode
- Reset ke IDLE kapan saja

### 4.2 Turnip Farm (Visual Feedback)
- 5 visual stages: empty plot → seed → sprout → leaves → ready
- SVG sprites hand-crafted untuk setiap stage (bukan image file untuk seed/sprout/leaves)
- Ready stage menggunakan `TurnipReadyIcon` SVG component dari PixelIcons
- Animated transitions antar stage via Framer Motion
- Glow effect + bounce animation saat harvest ready
- Click-to-harvest interaction pada ready state

### 4.3 Daily Market System
- Harga turnip 50–200 gold, berubah setiap hari
- Deterministic per tanggal (seeded PRNG dari date string) — konsisten sepanjang hari
- 3 trend tiers: `high` (≥150G), `normal`, `low` (≤80G)
- Label market condition ditampilkan di StatsPanel
- `getWeekForecast()` sudah ada di lib tapi **belum di-expose di UI**

### 4.4 Seasonal Themes
- 4 tema: Spring (Mar–May), Summer (Jun–Aug), Fall (Sep–Nov), Winter (Dec–Feb)
- Auto-detect berdasarkan bulan saat ini (Northern Hemisphere calendar)
- Manual override via Settings
- Setiap season punya: bgGradient, accentColor, textColor, panelBg, panelBorder, groundColor, skyColors

### 4.5 Stats Panel (Shipping Bin)
- Total Gold (all-time)
- Market Price hari ini + trend indicator
- Today's harvest count
- All-time harvest count
- Today's earnings (conditional, muncul jika > 0)
- Current season display

### 4.6 Audio System
- **SFX** (synthesized via Web Audio API): harvest bell, click, gold collect, plant sound
- **BGM**: looping mp3 (`/public/bgm.mp3`), volume 0.4
- Keduanya toggleable secara independen di Settings
- BGM auto-play saat focus/break dimulai, auto-pause saat pause/reset

### 4.7 Responsive Layout
- Mobile: single-column (timer + farm → stats below)
- Desktop (lg+): two-column (left: timer/farm/toolbar, right: stats sidebar)
- Decorative animated clouds di background

### 4.8 Other
- Animated harvest modal dengan gold earned display
- Loading state ("Loading farm...") untuk SSR hydration
- Footer branding "Tikoma | Turnip Market © 2026"

---

## 5. Known Issues & Technical Debt

### 5.1 Critical

| ID | Issue | Detail |
|---|---|---|
| BUG-001 | Timer drift saat tab background | `setInterval(1000)` di-throttle oleh browser saat tab tidak aktif. Timer bisa drift signifikan setelah beberapa menit. Harus diganti ke timestamp-based approach. |
| BUG-002 | Long break tidak pernah dipakai | `START_BREAK` action selalu menggunakan `shortBreakMinutes`. Setting `longBreakMinutes` ada di UI tapi nonfungsional. Perlu session counter untuk trigger long break setiap 4 sesi. |

### 5.2 Moderate

| ID | Issue | Detail |
|---|---|---|
| DEBT-001 | Duplicate audio file | `Chillpeach - In Dreamland.mp3` ada di root repo DAN `/public/bgm.mp3`. Root file harusnya di-gitignore. |
| DEBT-002 | `Image` import unused | `FarmView.tsx` dan `StatsPanel.tsx` import `next/image` tapi tidak digunakan (semua visual pakai SVG inline). |
| DEBT-003 | Season detection Northern Hemisphere only | Tidak relevan untuk tropical users. Bisa ditambah opsi "tropical" atau leaning fully into fantasy aesthetic. |
| DEBT-004 | `calculateGoldEarned` trivial | Fungsi hanya return `marketPrice` langsung. Placeholder untuk future gold modifiers. |

---

## 6. Roadmap — Planned Features

### 6.1 Phase 1: Core Fixes (Priority: HIGH)

#### 6.1.1 Timestamp-Based Timer
**Goal:** Timer akurat meskipun tab di-background atau device sleep.

**Approach:**
- Simpan `startTimestamp` saat focus/break dimulai
- Pada setiap tick, hitung `elapsed = Date.now() - startTimestamp`
- `remaining = totalMs - elapsed`
- Gunakan `requestAnimationFrame` atau `setInterval(250)` dengan correction
- Tambah `visibilitychange` listener untuk re-sync saat tab kembali aktif

**Acceptance Criteria:**
- Timer akurat ±1 detik setelah 25 menit, termasuk jika tab di-background selama session
- Growth stage tetap update sesuai elapsed percentage saat tab difocuskan kembali

#### 6.1.2 Long Break Cycle
**Goal:** Implement standard Pomodoro cycle (4 focus → 1 long break).

**Changes:**
- Tambah `completedSessions: number` ke `PersistedState`
- `START_BREAK` action cek: jika `completedSessions % 4 === 0`, pakai `longBreakMinutes`
- Tampilkan session counter di UI (misal: "Session 3/4" di TimerDisplay atau StatsPanel)
- Reset session counter opsional (manual reset atau daily reset)

#### 6.1.3 Browser Notifications
**Goal:** User tahu timer selesai walaupun di tab lain.

**Approach:**
- Request `Notification.permission` saat user pertama kali klik Start
- Kirim notification saat `FOCUS_COMPLETE` dan `BREAK_COMPLETE`
- Update `document.title` selama countdown: `"15:23 — Turnip Market"` → `"⏰ Harvest Ready! — Turnip Market"`
- Restore title ke default saat harvest/reset

### 6.2 Phase 2: Gameplay Enrichment (Priority: MEDIUM)

#### 6.2.1 Gold Modifiers & Streak System
**Goal:** Beri insentif untuk konsistensi dan fokus tanpa pause.

**Gold modifiers:**
- **No-Pause Bonus:** +20% gold jika focus session selesai tanpa pernah pause
- **Daily Streak:** +10% per hari berturut-turut (cap di +50%)
- **Season Bonus:** season tertentu beri bonus (misal Summer harvest bonus +15%)
- **Market Surge Events:** rare random event di mana harga bisa >200G (1-day event)

**Persisted additions:**
```typescript
interface PersistedState {
  // ... existing
  currentStreak: number;
  lastActiveDate: string;   // ISO date for streak tracking
}
```

#### 6.2.2 Weekly Forecast UI
**Goal:** Expose `getWeekForecast()` yang sudah ada di `market.ts`.

**UI:** Tambah section di StatsPanel atau buat tab terpisah yang menampilkan chart harga 7 hari ke depan. Bisa pakai mini bar chart SVG inline atau simple text list. Memberikan user insentif strategis ("besok harga tinggi, aku harus fokus lebih banyak").

#### 6.2.3 Multiple Crop Types
**Goal:** Variasi crop untuk replayability.

**Crops:**
| Crop | Focus Time | Base Value | Rarity |
|---|---|---|---|
| Turnip | 25 min | 1x market price | Common |
| Pumpkin | 45 min | 2.5x market price | Uncommon |
| Golden Melon | 60 min | 5x market price | Rare |
| Starfruit | 50 min | 3x + random bonus | Special |

**Implementation:**
- Crop selector di ToolBar sebelum Start
- Setiap crop punya SVG sprite set sendiri (4 growth stages)
- Focus duration locked berdasarkan crop type
- Unlock system: crops unlock setelah total harvest milestone

#### 6.2.4 Achievements System
**Goal:** Long-term goals untuk retention.

**Sample Achievements:**
- "First Harvest" — complete 1 focus session
- "Farming Spree" — 5 harvests in one day
- "Market Master" — sell when price ≥ 180G
- "Dedicated Farmer" — 7-day streak
- "Gold Hoarder" — accumulate 10,000G total
- "Night Owl" — complete a session after midnight
- "Early Bird" — complete a session before 7 AM

**UI:** Achievement toast notification + gallery page accessible from header.

### 6.3 Phase 3: Social & Polish (Priority: LOW)

#### 6.3.1 Farm Customization
- Unlockable farm backgrounds (beach, mountain, space)
- Decorative items purchasable with gold (scarecrow, fence, pond)
- Custom plot layouts

#### 6.3.2 Statistics Dashboard
- Daily/weekly/monthly harvest chart (menggunakan `dailyHarvest` data yang sudah ada)
- Focus time heatmap (calendar view)
- Average session length
- Best streak record

#### 6.3.3 Sound Customization
- Multiple BGM tracks selectable (lo-fi, nature, 8-bit)
- Custom SFX packs
- Volume slider per category (SFX dan BGM terpisah)

#### 6.3.4 PWA Support
- `manifest.json` untuk installability
- Service worker untuk offline functionality
- Push notifications sebagai alternatif browser notifications

#### 6.3.5 Accessibility (a11y)
- `aria-label` pada semua interactive elements
- Keyboard navigation (Tab, Enter, Escape untuk modals)
- Screen reader announcements untuk timer state changes
- Reduced motion mode (respek `prefers-reduced-motion`)
- High contrast mode

#### 6.3.6 Data Export/Import
- Export progress sebagai JSON
- Import progress dari file
- Optional: cloud sync via simple API (future)

---

## 7. Non-Functional Requirements

### 7.1 Performance
- First Contentful Paint < 1.5s
- Time to Interactive < 3s
- Bundle size target: < 200KB gzipped (excluding audio files)
- Smooth 60fps animations (leverage Framer Motion layout animations)

### 7.2 Browser Support
- Chrome 90+, Firefox 90+, Safari 15+, Edge 90+
- Mobile: iOS Safari 15+, Chrome Android 90+
- Graceful degradation untuk Web Audio API (silent fail jika unavailable)

### 7.3 Data Privacy
- Zero server-side data collection
- All data stored client-side via localStorage
- No analytics, no tracking, no cookies (unless future analytics opt-in)

---

## 8. File-Level Reference

Referensi cepat untuk developer yang bekerja di codebase ini.

### `src/app/page.tsx`
- **AppState interface** — combined UI + persisted state
- **Action union type** — 17 action types untuk reducer
- **reducer()** — pure function, handles all state transitions
- **Home component** — top-level, owns useReducer, all useEffects, event handlers
- **Key effects:** hydration, localStorage sync, audio sync, timer tick, timer completion detection

### `src/lib/timer.ts`
- `TimerState` type — 6 states
- `GrowthStage` type — 5 stages
- `getGrowthStage(elapsedPercent)` — maps 0–1 float ke growth stage
- `formatTime(seconds)` — returns "MM:SS" string
- `getElapsedPercent(remaining, total)` — returns 0–1 float

### `src/lib/market.ts`
- `getDailyMarketPrice(dateKey?)` — returns `{ price, trend, label }`
- `calculateGoldEarned(marketPrice)` — currently just returns price (placeholder)
- `getWeekForecast()` — returns array of 7 `MarketPrice` objects (unused in UI)
- Uses deterministic hash + sin-based seeded random

### `src/lib/seasons.ts`
- `getCurrentSeason()` — month-based, Northern Hemisphere
- `getSeasonTheme(season)` — returns full `SeasonTheme` object with 10 color properties
- `getAllSeasons()` — returns `['spring', 'summer', 'fall', 'winter']`

### `src/lib/storage.ts`
- `loadState()` / `saveState()` — localStorage with SSR guard
- `recordHarvest(state, gold)` — immutable update, auto-prunes entries > 30 days
- `getTodayHarvest(state)` — finds or returns empty entry for today

### `src/lib/audio.ts`
- `AudioManager` class (singleton exported as `audioManager`)
- Synthesized SFX: `playHarvestBell()`, `playClick()`, `playGoldCollect()`, `playPlant()`
- BGM: `playBgm()`, `pauseBgm()`, uses `/public/bgm.mp3`
- Enable/disable: `setSfxEnabled()`, `setBgmEnabled()`

### `src/components/FarmView.tsx`
- SVG sprites: `SeedSprite`, `SproutSprite`, `LeavesSprite` (inline SVG)
- `TurnipSprite` — composite component, renders appropriate sprite per stage
- Ready state: clickable with glow effect + "Click to Harvest!" label
- `AnimatedSprite` — wrapper for enter/exit transitions

### `src/components/HarvestModal.tsx`
- Full-screen modal overlay with backdrop blur
- Spring animation on enter
- Shows: celebration icon, turnip illustration, market price, gold earned
- "Start Break" button triggers `onClose` → dispatches `START_BREAK`

### `src/components/SettingsPanel.tsx`
- Bottom-sheet style modal (mobile: bottom, desktop: centered)
- 3 sections: Timer (3 sliders), Audio (2 toggles), Season (5 buttons)
- Custom `Slider` and `Toggle` sub-components
- Dark theme (stone-800/900 gradient)

### `src/components/StatsPanel.tsx`
- "Shipping Bin" header with season badge
- 2x2 grid of `StatCard` components
- Market trend banner with conditional styling and animation
- Today's earnings conditional display

### `src/components/PixelIcons.tsx`
- Collection of all SVG pixel-art icons used throughout the app
- Each exported as named component accepting `className` prop
- Icons: GearIcon, TreeIcon, CherryBlossomIcon, SunIcon, FallingLeafIcon, SnowflakeIcon, TurnipReadyIcon, SparkleIcon, GoldCoinIcon, ChartIcon, ChartDownIcon, FireIcon, HistoryIcon, ShippingBinIcon, CelebrationIcon, LeafIcon, SpeakerIcon

---

## 9. Development Guidelines

### 9.1 Code Style
- TypeScript strict mode
- Functional components only (no class components)
- `useReducer` untuk complex state, `useState` untuk simple local state
- Framer Motion untuk semua animations
- Tailwind CSS utility classes, minimal custom CSS
- SVG inline components untuk icons dan sprites (bukan image files)

### 9.2 State Management Rules
- Semua state changes melalui dispatch actions — TIDAK boleh mutate state langsung
- Persisted state selalu immutable update (spread operator)
- Side effects (audio, localStorage) di useEffect, BUKAN di reducer
- Reducer harus pure function — no API calls, no audio, no localStorage di dalam reducer

### 9.3 Component Guidelines
- Props interface didefinisikan di file yang sama, di atas component
- Sub-components (seperti `StatCard`, `Slider`) bisa di file yang sama jika hanya dipakai oleh parent
- Semua components harus `'use client'` karena menggunakan hooks dan browser APIs
- Gunakan Framer Motion `motion.div` untuk animated elements, bukan CSS transitions

### 9.4 Audio Guidelines
- Semua SFX di-synthesize via Web Audio API (jangan tambah file audio untuk SFX)
- BGM bisa pakai audio file di `/public/`
- Selalu wrap audio calls dalam try-catch (browser bisa block autoplay)
- Audio play harus di-trigger dari user interaction handler, bukan dari useEffect

### 9.5 Testing Checklist (Manual)
- [ ] Timer countdown accurate setelah 25 menit
- [ ] Timer tetap akurat setelah tab di-background 5 menit
- [ ] Growth stages transition di waktu yang benar (33%, 66%, 100%)
- [ ] Harvest click menghasilkan gold sesuai market price
- [ ] Gold dan harvest count persisted setelah page refresh
- [ ] Settings changes apply immediately (timer duration saat IDLE)
- [ ] Season theme berubah sesuai override selection
- [ ] Audio SFX dan BGM toggles bekerja
- [ ] BGM pause saat timer pause, resume saat timer resume
- [ ] Mobile layout single column, desktop two column
- [ ] Harvest modal tampil dengan animasi yang smooth
- [ ] Market price konsisten sepanjang hari (refresh page → sama)

---

## 10. Deployment

- **Platform:** Vercel
- **Domain:** turnipmarket.vercel.app
- **Build:** `npm run build` (Next.js static/SSR hybrid)
- **Environment variables:** None (fully client-side)
- **CI:** None configured (consider GitHub Actions for lint + build check)
