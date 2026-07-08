# 🎵 Escalo — Aprenda Partitura de Forma Divertida

**Escalo** is a gamified web application for learning how to read sheet music (treble clef). Built with Next.js and Firebase, it transforms music theory practice into an engaging game-like experience with XP, levels, badges, streaks, and multiple learning modes.

> **Live demo:** escalo.vercel.app (or your deployment URL)

---

## 🧠 The Core Idea

Most music education apps either overcomplicate the interface or under-deliver on engagement. Escalo strips away the noise and focuses on a single, critical skill: **reading notes on the staff, fast and accurately.**

It works like a language-learning app (Duolingo-style) but for musical notation — bite-sized drills, immediate feedback, progression systems, and a clean, distraction-free interface.

---

## ✨ Features

### 🎮 Game Modes

| Mode | Description |
|------|-------------|
| **Modo Treino** | A note appears on the staff. Type its name (Dó, Ré, Mi…) and press Enter. Instant feedback. Great for beginners. |
| **Jogo de Velocidade** | Multiple notes appear simultaneously (increasing count by level). Name them all correctly before time runs out. Tests fluency under pressure. |
| **Flashcards** | Two decks: **Notas** (note-to-name recognition) and **Ritmo** (rhythm symbols). Tap to reveal, mark as learned, star favorites for focused study. |

### 🏆 Progression System

- **XP & Levels** — Earn 10 XP per correct answer, with streak bonuses (+20 at 5 streak, +50 at 10 streak). Levels scale exponentially to keep the challenge alive.
- **Badges** — 8 achievements to unlock (First Note, 10/50/100 Correct, Combo 10, Level 5, Level 10, Flashcard Collector).
- **Streaks** — Consecutive correct answers build streaks. Lose one and it resets to zero. Keeps you focused.
- **Stats Dashboard** — Track total exercises, accuracy, best streak, average response time, and daily history.

### 🎹 Audio

- **Piano synthesis** — Each note is played via the Web Audio API with realistic piano-like harmonics (triangle fundamental + 3 sine harmonics, ADSR envelope). No sample files needed.
- **Replay button** — Each game mode has a "Tocar nota(s)" button to replay the current notes on demand.
- **Sound settings** — Volume slider and mute toggle, persisted to localStorage.

### 🎨 User Experience

- **Landing page** — Full marketing page in PT-BR with parallax hero, animated floating music symbols, features grid, "Como funciona" steps, music staff preview, and scroll-triggered section reveals (Intersection Observer).
- **Auth** — Email/password and Google Sign-In via Firebase Auth.
- **Profile page** — Edit display name, view account info (provider, creation date).
- **Bottom navigation** — Persistent nav bar with icons (Início, Treino, Velocidade, Flashcards, Conquistas) — only visible when authenticated.
- **User menu** — Dropdown with profile link, sound settings panel, and sign out.
- **Firebase Cloud Sync** — Progress (XP, badges, stats, flashcards) syncs to Firestore when logged in. Merges intelligently (keeps the most advanced progress).

### 📐 Music Theory Coverage

- **Notes:** C4–G5 (12 positions covering the full treble staff)
- **Staff positions:** 5 lines + 4 spaces + ledger lines for C4 and G5
- **Rhythm symbols:** Semibreve (4 beats) through Semifusa (1/16 tempo) — 7 figures
- **Normalized input:** Accepts Portuguese (Dó, Ré, Mi…) and English (C, D, E…) names for answers

---

## 🏗️ Technical Architecture

### Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js 16 (App Router) |
| **UI** | React 19, Tailwind CSS v4 |
| **Auth** | Firebase Auth (email/password, Google) |
| **Database** | Firestore (cloud sync) |
| **Audio** | Web Audio API (synthesized, no audio files) |
| **Storage** | localStorage (offline-first progress) |
| **Language** | TypeScript |

### Project Structure

```
src/
├── app/
│   ├── page.tsx              # Landing page
│   ├── layout.tsx            # Root layout (AuthProvider wrapper)
│   ├── globals.css           # Tailwind + custom animations
│   ├── auth/page.tsx         # Login / Register / Reset password
│   ├── dashboard/page.tsx    # Dashboard (XP bar, stats, quick actions)
│   ├── profile/page.tsx      # Profile (display name editor)
│   ├── training/page.tsx     # Training mode
│   ├── speed-game/page.tsx   # Speed game mode
│   ├── flashcards/page.tsx   # Flashcard decks
│   ├── badges/page.tsx       # Badge collection view
│   └── stats/page.tsx        # Detailed stats & history
├── components/
│   ├── Navigation.tsx        # Bottom nav bar
│   ├── UserMenu.tsx          # User dropdown menu
│   ├── MusicStaff.tsx        # SVG musical staff renderer
│   ├── FlashCard.tsx         # Flashcard component
│   ├── RhythmSymbol.tsx      # Rhythm notation SVG renderer
│   ├── RevealOnScroll.tsx    # IntersectionObserver animation wrapper
│   ├── ParallaxLayer.tsx     # RAF-throttled parallax effect
│   └── SoundSettings.tsx     # Volume slider + mute toggle
├── contexts/
│   └── AuthContext.tsx       # React context for auth state
├── services/
│   ├── auth-service.ts       # Firebase Authentication wrapper
│   ├── storage.ts            # localStorage persistence layer
│   ├── xp-service.ts         # XP math, streak bonuses, level calc
│   ├── badges-service.ts     # Badge unlock logic & definitions
│   ├── audio-service.ts      # Web Audio piano synthesis
│   └── cloud-sync.ts         # Firestore sync service
├── lib/
│   ├── firebase.ts           # Firebase client init
│   ├── music-theory.ts       # Note definitions, staff positions, parsing
│   ├── rhythm-data.ts        # Rhythm figure definitions
│   └── utils.ts              # XP curve & helpers
└── types/
    └── index.ts              # All TypeScript interfaces
```

### Architecture Decisions

- **Offline-first:** All game progress is saved to localStorage immediately. Cloud sync (Firestore) is a secondary layer for cross-device continuity. This means the app works fully without an account.
- **Synthesized audio:** No audio sample files to load or license. Piano tones are generated in real-time via Web Audio API oscillators with harmonic content and ADSR envelopes.
- **No music library dependencies:** Staff rendering, note positioning, and rhythm symbols are all custom SVG/React components. Zero third-party music libraries.
- **Client-side game state:** Games are entirely client-rendered for instant feedback — no network latency on answer submission.

---

## 🎯 Target Audience

1. **Beginner musicians** — People learning an instrument (piano, guitar, violin, etc.) who need to read sheet music
2. **Music students** — Kids and teens in formal music education who need drill practice
3. **Self-taught players** — Hobbyists who never learned to read music properly
4. **Teachers** — Music educators looking for a tool to assign as homework or use in class

### Market Positioning

Escalo sits at the intersection of:
- **Edtech gamification** (Duolingo, Khan Academy)
- **Music education** (Yousician, Simply Piano, Musictheory.net)
- **Flashcard apps** (Anki, Quizlet)

Its advantage: laser-focused on **one skill** (note reading) with **real gamification** (not just points — streaks, levels, badges, compound bonuses) and **zero subscription fatigue** for the core features.

---

## 💰 Monetization Opportunities

### Recommended Strategy: Freemium with Hybrid Model

#### Free Tier (generous, hooks users)
- ✅ All 3 game modes (Training, Speed, Flashcards)
- ✅ Full progression system (XP, levels, badges)
- ✅ Basic stats dashboard
- ✅ Audio playback
- ⏹️ **Limited to notes C4–C5** (the first 8 notes)

#### Premium ($4.99/month or $39.99/year)
- ✅ **Full range expansion** — Extended to grand staff (bass clef), ledger lines, accidentals (sharps/flats)
- ✅ **Advanced rhythm training** — Clap/tap exercises with microphone detection
- ✅ **Unlimited stats history** — Detailed analytics (weak spots, accuracy by note, daily streaks calendar)
- ✅ **Custom exercises** — Pick specific notes, intervals, or time signatures to practice
- ✅ **Export progress** — PDF reports for teachers
- ✅ **Ad-free** (if ads are added to free tier)

#### One-Time Purchases / DLC
- **Instrument Packs** ($2.99 each): Piano fingering overlay, Guitar fretboard mapping, Violin finger positions
- **Theory Modules** ($4.99 each): Intervals, Scales (major/minor), Chords, Key Signatures
- **Print Packs** ($1.99): Customizable worksheet PDFs for teachers

#### Institutional / B2B
- **Classroom License** ($29/month for up to 30 students): Teacher dashboard with class progress, assignment creation, curriculum alignment
- **Music School Bundle** ($99/month for unlimited students): White-label option, usage analytics, priority support

### Growth Levers

1. **Onboarding funnel** — Users can play immediately without an account. After 3 correct answers → gentle "Criar conta para salvar seu progresso" prompt.
2. **Social proof** — "Você está no nível 5 — mais que 72% dos iniciantes!" (comparative stat bars)
3. **Streak notifications** — Email/Web push when a daily streak is about to break (classic Duolingo tactic)
4. **Shareable achievement cards** — "Desbloqueei o badge Mestre da Clave de Sol! 🎼 Tente me vencer no Escalo"
5. **Daily challenge** — A unique daily exercise — complete it to keep your streak alive (drives daily engagement)

### Competitive Edge

| App | Strengths | Gaps |
|-----|-----------|------|
| **Yousician** | Full instrument training, real-time mic detection | $19.99/mo, heavy, overwhelming for pure note-reading |
| **Simply Piano** | Great UI, real feedback | Piano-only, expensive ($14.99/mo), requires instrument nearby |
| **Musictheory.net** | Free, comprehensive | Ugly interface, no gamification, desktop-only |
| **Complete Music Reading Trainer** | In-depth theory | Poor UI, no cloud sync, one-time purchase feels dated |
| **Escalo** | **Gamified, beautiful, free core, works on any device** | **Limited to treble clef note reading (MVP)** |

### Suggested First Monetization Step

**Launch the "Full Range" upgrade** ($4.99/month or one-time $19.99):
- Add bass clef (F clef) with randomized grand staff exercises
- Add accidentals (C#, F#, Bb, etc.)
- Add ledger lines up to two positions above/below each staff
- This immediately doubles the content value while keeping the free tier useful

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Set up Firebase
# 1. Create a project at https://console.firebase.google.com
# 2. Enable Authentication (Email/Password + Google)
# 3. Create a Firestore database
# 4. Copy your Firebase config to .env.local:

# .env.local
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Run development server
npm run dev

# Build for production
npm run build
```

---

## 📄 License

Private project — all rights reserved.

---

*Escalo — because reading sheet music should feel like leveling up, not doing homework.*
