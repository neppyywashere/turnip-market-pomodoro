# 🌱 Turnip Market

A cozy Pomodoro productivity timer wrapped in a pixel-art farming game. Grow turnips while you focus, harvest them when your session ends, and sell them at the daily market.

> *"Grow your productivity, one turnip at a time."*

---

## Features

### Core Gameplay
- **Pomodoro Timer** — configurable focus (5–60 min), short break (1–15 min), and long break (10–30 min) durations
- **Turnip Farm** — watch your turnip grow through 4 stages (seed → sprout → leaves → ready) as your focus session progresses
- **Daily Market Prices** — turnip prices fluctuate between 50–200 gold each day, seeded by date so they stay consistent throughout the day
- **4 Seasonal Themes** — the UI automatically matches the real-world season (Spring 🌸, Summer ☀️, Fall 🍂, Winter ❄️) with unique color palettes; can be overridden in settings
- **Stats Panel** — tracks total gold, today's harvests, all-time harvests, current streak, and 7-day price forecast

### Achievements System
- **14 achievements** across Bronze, Silver, and Gold tiers
- Unlock by hitting harvest milestones, building streaks, earning gold, and playing at specific hours
- Special time-based achievements: **Night Owl** 🦉 (midnight–5 AM) and **Early Bird** 🐦 (5–7 AM)
- Toast notifications pop up instantly when a new achievement is unlocked
- Full achievement gallery modal with tier-colored cards and progress counter

### Farm Customization
- **4 farm backgrounds** — Default 🌿, Beach 🏖️, Mountain 🏔️, Space 🌌 (purchasable with gold)
- **3 decorations** — Flower Bed 🌸, Scarecrow 🪆, Pond 💧 (toggleable once purchased)
- Gold-economy shop — earn gold through harvests and spend it on cosmetics

### Share Progress
- Generate a **season-themed share card** showing your gold, harvests, streak, and achievements
- **Download as PNG** or use the native **Web Share API** on mobile / **clipboard copy** on desktop
- Card design adapts colors and gradients to the current season automatically

### Statistics Dashboard
- **7-day harvest history** bar chart
- Toggle between harvest count and gold earned views
- Visual streak and best-streak tracking

### Accessibility & Quality of Life
- Full keyboard navigation — `Escape` closes any open modal
- `aria-live` regions and `role="timer"` for screen reader support
- Reduced motion support via `prefers-reduced-motion` and Framer Motion's `reducedMotion="user"`
- `focus-visible` ring on all interactive elements
- **Data Export / Import** — download your save as JSON and restore it on any device
- **Sound Effects** and optional **Background Music**, individually toggleable
- **Persistent State** — all progress saved to `localStorage`; no account needed
- **PWA** — installable as a standalone app on mobile and desktop

---

## Tech Stack

| Tool | Version |
|---|---|
| [Next.js](https://nextjs.org/) | 16 |
| [React](https://react.dev/) | 19 |
| TypeScript | 5 |
| [Tailwind CSS](https://tailwindcss.com/) | 4 |
| [Framer Motion](https://www.framer.com/motion/) | 12 |

No backend. No database. No external runtime dependencies beyond the above.

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/turnip-market.git
cd turnip-market

# Install dependencies
npm install

# Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

---

## How to Play

1. **Plant** — Press **Plant** to start a focus session. Your turnip seed is planted.
2. **Focus** — Stay on task while your turnip grows through 4 visual stages.
3. **Harvest** — When the timer completes, click your turnip to collect gold at today's market price.
4. **Break** — Rest under the tree, then start your next session.
5. **Customize** — Spend gold in the farm shop on new backgrounds and decorations.
6. **Share** — Hit the share button to generate a progress card and post it anywhere.

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx                    # Main app component, useReducer state machine
│   ├── layout.tsx                  # Root layout, font loading
│   └── globals.css                 # focus-visible, reduced-motion styles
├── components/
│   ├── TimerDisplay.tsx            # Countdown timer with aria-live + role="timer"
│   ├── FarmView.tsx                # Turnip farm with backgrounds & decorations
│   ├── ToolBar.tsx                 # Plant / pause / reset controls
│   ├── StatsPanel.tsx              # Gold, harvests, streak, and market info
│   ├── HarvestModal.tsx            # Harvest reward popup with gold breakdown
│   ├── SettingsPanel.tsx           # Timer, audio, season, data export/import
│   ├── StatsDashboard.tsx          # 7-day history chart modal
│   ├── AchievementToast.tsx        # Auto-dismissing unlock notification
│   ├── AchievementsGallery.tsx     # Full achievement grid modal
│   ├── FarmCustomizationPanel.tsx  # Background & decoration shop modal
│   ├── ShareCardModal.tsx          # Canvas-rendered share card + download/share
│   └── PixelIcons.tsx              # All SVG pixel-art icons (no image files)
└── lib/
    ├── timer.ts                    # Timer state machine, growth stage logic
    ├── market.ts                   # Daily price generation & gold calculation
    ├── seasons.ts                  # Season detection and theme palettes
    ├── storage.ts                  # localStorage persistence, export/import helpers
    ├── achievements.ts             # Achievement definitions and unlock checker
    ├── customization.ts            # Background and decoration catalog
    └── audio.ts                    # Web Audio API sound & BGM manager
```

---

## Achievements Reference

| Title | Tier | Condition |
|---|---|---|
| First Harvest | 🥉 Bronze | 1 total harvest |
| Busy Farmer | 🥉 Bronze | 10 total harvests |
| Veteran Farmer | 🥈 Silver | 50 total harvests |
| Century Club | 🥇 Gold | 100 total harvests |
| On a Roll | 🥉 Bronze | 3-day streak |
| Week Warrior | 🥈 Silver | 7-day streak |
| Gold Hoarder | 🥉 Bronze | 1,000 total gold |
| Merchant | 🥈 Silver | 5,000 total gold |
| Merchant King | 🥇 Gold | 10,000 total gold |
| Long Haul | 🥉 Bronze | Complete a full 4-session cycle |
| Perfectionist | 🥉 Bronze | Finish a session without pausing |
| Productive Day | 🥈 Silver | 5 harvests in a single day |
| Night Owl 🦉 | 🥈 Silver | Harvest between midnight and 5 AM |
| Early Bird 🐦 | 🥈 Silver | Harvest between 5 AM and 7 AM |

---

## Contributing

Contributions are welcome! Feel free to open an issue or submit a pull request.

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit your changes: `git commit -m 'Add my feature'`
4. Push to the branch: `git push origin feature/my-feature`
5. Open a Pull Request

---

## License

This project is open source and available under the [MIT License](LICENSE).

---

Made with ☕ by [Tikoma](https://github.com/neppyywashere) · © 2026
