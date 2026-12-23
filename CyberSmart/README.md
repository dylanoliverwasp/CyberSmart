# CyberSmart — Everyday Online Safety Web App

Built from the **CyberSmart Onboarding & UI/UX Experience** brief (including the confirmed audience age bands addendum) and the **CyberSmart Complete App Writeup (v1.1)**.

## Running locally

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```

## Cross-device sync (optional — anonymous Supabase sync code)

CyberSmart works **100% locally** out of the box with no accounts or servers. To enable automatic real-time **anonymous cross-device sync** using a 16-character sync code (no email, name, or password required, and only a SHA-256 hash stored in Postgres):

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query**, paste the full contents of [supabase/schema.sql](supabase/schema.sql), and click **Run**.
3. Copy [.env.example](.env.example) to `.env` (never commit `.env`!) and add your values from **Project Settings → API**:
   ```env
   VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   VITE_SUPABASE_ANON_KEY=YOUR-ANON-PUBLIC-KEY
   ```
4. Restart `npm.cmd run dev` (and add the same two variables in Vercel / Netlify / Cloudflare Pages when hosting).

Even before connecting Supabase, learners can use **Settings → Backup file** to export/import progress as JSON.

## What’s included

- **Four-screen onboarding** (under 1 minute, zero personal details collected):
  1. Welcome — *“Your digital world. Your rules.”* with custom shield illustration and `Skip introduction` shortcut.
  2. Discover how it works — *Learn → Try → Prove it*.
  3. Choose your learning mode — exact labels **`Kids Mode · Ages 8–14`** and **`Teens & Adults · Ages 15+`**.
  4. Make it yours — Kids mascot greeting + optional sound-effects toggle (default **off**), or Teens & Adults summary + optional reduced-motion toggle.
- **Two distinct experiences on one shared React + Tailwind platform**:
  - **Kids Mode (`Ages 8–14`)**: warm cream canvas, sunny yellow/sky/violet/mint accents, rounded cards, **Pip** the reactive mascot companion, winding mission map, sticker badges, and simple language.
  - **Teens & Adults (`Ages 15+`)**: clean calm off-white/navy surfaces, crisp blue/cyan accents, restrained green states, realistic scenarios, clean card grid, and expandable **Go deeper** notes.
- **Full 12-lesson curriculum stored as structured JSON (`src/data/lessons/*.json`)**:
  - **Core Path (9 lessons)**:
    1. Passwords & Your First Line of Defence
    2A. Spotting Fake Messages / Phishing
    2B. Dangerous Links & Mind Games / Social Engineering
    3. Your Personal Info & Digital Footprint
    4. Spotting Fake Websites & Safe Online Shopping
    5. Oops! What To Do When Something Goes Wrong
    6. Social Media Privacy Settings
    7. Safe Downloads & App Permissions
    8. Screen Time & Healthy Habits
  - **Bonus Tracks (3 mode-specific lessons)**:
    - Public Wi-Fi & Safe Networks (**Teens & Adults only**)
    - AI Scams & Deepfakes (**Teens & Adults only**)
    - Cyberbullying & Being Kind Online (**Kids focus**, plus an optional Teen/Adult Digital Ally variant)
- **Signature `Spot-the-Danger` interaction**: interactive fictional emails, websites (including padlock myth decoy), game chats, links, QR prompts, Wi-Fi lists, voicemails, and social quizzes — distinguishing **strong evidence**, **clues to check**, and **normal items**.
- **Privacy-conscious local progress**: `localStorage` persistence with **completely separate progress, streaks, and badges per mode**, no accounts or login forms, and confirmation dialogs before resetting progress.
- **Accessibility & tone**: British English throughout, keyboard-accessible controls with visible focus rings, 44×44 px+ minimum touch targets, non-colour-only state indicators, reduced-motion support (system + toggle), larger text and high-contrast toggles, and supportive retry feedback (never harsh red error states).


