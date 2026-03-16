# 🌱 Turnip Market

A cozy Pomodoro productivity timer wrapped in a pixel-art farming game. Grow turnips while you focus, harvest them when your session ends, and sell them at the daily market.

> *"Grow your productivity, one turnip at a time."*

---

## Features

- **Pomodoro Timer** — configurable focus (default 25 min), short break (5 min), and long break (15 min) durations
- **Turnip Farm** — watch your turnip grow through 4 stages (seed → sprout → leaves → ready) as your focus session progresses
- **Daily Market Prices** — turnip prices fluctuate between 50–200 gold each day, seeded by date so they stay consistent throughout the day
- **4 Seasonal Themes** — the UI automatically matches the real-world season (Spring, Summer, Fall, Winter) with unique color palettes; can be overridden in settings
- **Stats Panel** — tracks total gold earned, total harvests, and today's session stats
- **Sound & BGM** — optional ambient background music and sound effects; individually toggleable
- **Persistent State** — all progress and settings are saved to `localStorage` automatically
- **Responsive Layout** — single-column on mobile, two-column sidebar on desktop

---

## Tech Stack

| Tool | Version |
|---|---|
| [Next.js](https://nextjs.org/) | 16 |
| [React](https://react.dev/) | 19 |
| TypeScript | 5 |
| [Tailwind CSS](https://tailwindcss.com/) | 4 |
| [Framer Motion](https://www.framer.com/motion/) | 12 |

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

1. **Plant** — Press the **Plant** button to start a focus session. Your turnip seed is planted.
2. **Focus** — Stay on task while your turnip grows. The timer counts down and the crop visually progresses.
3. **Harvest** — When the timer completes, click your turnip to harvest it and collect gold at today's market price.
4. **Break** — Take a short break while resting under the tree, then start your next session.
5. **Profit** — Watch your total gold and harvest count grow in the stats panel.

---

## Project Structure

```
src/
├── app/
│   ├── page.tsx          # Main app component and state machine
│   └── layout.tsx        # Root layout
├── components/
│   ├── TimerDisplay.tsx  # Countdown timer UI
│   ├── FarmView.tsx      # Turnip farm animation
│   ├── ToolBar.tsx       # Start / pause / reset controls
│   ├── StatsPanel.tsx    # Gold, harvests, and market info
│   ├── HarvestModal.tsx  # Harvest reward popup
│   ├── SettingsPanel.tsx # Timer and sound settings
│   └── PixelIcons.tsx    # SVG pixel-art icons
└── lib/
    ├── timer.ts          # Timer state machine and growth logic
    ├── market.ts         # Daily price generation
    ├── seasons.ts        # Season detection and themes
    ├── storage.ts        # localStorage persistence
    └── audio.ts          # Sound and BGM manager
```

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
