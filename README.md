# English Interest

A family-oriented English learning web application with gamification, role-based themes, and interactive mini-games. Designed for parents and children to learn English together through daily logging, quizzes, and spelling puzzles.

## Features

### Family Roles & Hogwarts Theme
- **Three family members** with unique identities: Baby (Sophia), Dad (Qinghai), Mom (Huiying)
- **Hogwarts house mapping**: Sophia → Gryffindor, Dad → Ravenclaw, Mom → Hufflepuff
- Dual theme system: default modern UI + Harry Potter magic style, freely switchable
- Role-specific home backgrounds and visual styles

### Learning Games
- **Quiz Challenge** — 4-question multiple choice quiz (max 8 points)
- **Spelling Puzzle** — 6-round letter-tile spelling game with adaptive difficulty (max 5 points)
  - 3 difficulty levels based on word length (3-4 / 5-6 / 7+ letters)
  - Streak bonuses and level-up/down mechanics
  - 90+ words across 10 categories (animals, fruits, colors, body, food, etc.)

### Daily Learning
- **Daily journal** — log English learning activities with auto-extracted keyword suggestions
- **Auto notebook** — automatically collects new English words from journal entries
- **Vocabulary builder** — browse and review saved words by category

### Gamification
- Point system with daily and monthly tracking
- Family leaderboard and champion display
- Reward redemption page

### Tech Highlights
- **Bilingual** (Chinese / English) with one-click toggle
- **Supabase backend** — user auth (email), cloud data sync
- **CSS custom properties** — 18 design tokens for easy theming
- **Speech synthesis** — text-to-speech for word pronunciation

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Routing | react-router-dom v6 |
| Styling | CSS custom properties + single-file styles.css |
| Backend | Supabase (Docker self-hosted) |
| Auth | Email + password (auto-confirm enabled) |
| Deployment | Nginx on remote server |

## Project Structure

```
src/
├── main.jsx                  # Entry point
├── App.jsx                   # Root with routes, theme, providers
├── styles.css                # Global styles & theme variables
├── components/
│   ├── AppShell.jsx          # Navigation & header
│   └── ErrorBoundary.jsx     # Error boundary
├── context/
│   ├── FamilyContext.jsx     # Global state management
│   └── LanguageContext.jsx   # i18n (zh/en)
├── data/
│   └── wordBank.js           # 90+ word bank with categories
├── lib/
│   └── familySync.js         # Supabase sync utilities
└── pages/
    ├── HomePage.jsx          # Dashboard & daily overview
    ├── GamePage.jsx          # Quiz + Spelling Puzzle
    ├── NotebookPage.jsx      # Daily journal
    ├── VocabPage.jsx         # Vocabulary collection
    ├── FamilyPage.jsx        # Family member profiles
    ├── HistoryPage.jsx       # Learning history
    ├── RewardsPage.jsx       # Reward redemption
    ├── FamilyJournalPage.jsx # Family shared journal
    ├── AdminPage.jsx         # Admin panel
    └── DashboardPage.jsx     # Stats dashboard
```

## Quick Start

### Prerequisites
- Node.js 18+
- Supabase instance (or [Docker](docs/SUPABASE_SETUP.md) self-hosted)

### Install & Run

```bash
# Clone the repo
git clone https://github.com/QinghaiZhang/English_Interest.git
cd English_Interest

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your Supabase URL and anon key

# Start dev server
npm run dev
```

### Build for Production

```bash
npm run build
# Output in dist/
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `VITE_SUPABASE_URL` | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Supabase anonymous key |

## Deployment

The project is deployed to a remote server via SSH tunnel:

```
Local → Jump host (47.97.20.220) → Internal server (172.16.80.97)
```

Build artifacts are served via Nginx at `/var/www/english-interest/`.

## Roadmap

- [ ] Expand word bank to 500+ words
- [ ] Add more quiz question types (listening, sentence completion)
- [ ] Mobile-responsive optimization
- [ ] Offline support with PWA
- [ ] Parent-child real-time sync
- [ ] Achievement badges system

## License

Private project — all rights reserved.
