# Prahelikā — AI-powered riddle platform

**A full-stack puzzle platform for curious minds.**

Prahelikā (प्रहेलिका, Sanskrit for “riddle”) combines a curated collection of classic riddles with AI-assisted challenges, progressive hints, answer evaluation, and a player progression system.

[Play Prahelikā](https://riddlebot.vercel.app/) · [API health](https://prahelika-api.onrender.com/api/health) · [Source code](https://github.com/sharan4sid/RIDDLEBOT)

## Features

| Area | Capabilities |
| --- | --- |
| Classic play | Category and difficulty selection, curated riddles, guest practice |
| AI challenges | Gemini-generated riddles tailored to a category, difficulty, or custom topic |
| Answer evaluation | Normalized matching, accepted alternatives, and AI-assisted semantic evaluation where available |
| Learning | Three progressive hint levels, post-answer explanations, and a contextual AI companion |
| Progression | Scores, streaks, timed challenges, game history, achievements, and personalised recommendations |
| Leaderboard | Daily, weekly, monthly, and all-time rankings |
| Accounts | Registration, JWT-based authentication, and profile editing |
| Administration | Role-restricted dashboard, riddle management, and user management |

Guest practice uses a limited sample collection; guest scores are not saved. AI challenges and persistent progress require an account. AI requests can fall back to database-backed or deterministic responses when the provider is unavailable.

## Current release

The live application runs **Version 3 with the four-phase UI refresh**:

- A responsive landing page with a sample riddle, game-mode navigation and a distinct visual identity.
- A redesigned game setup, play interface, progressive hints, results, and answer recap.
- Player dashboard, profiles, leaderboard, authentication, achievements and administration views.
- Route-level lazy loading, accessible focus states, keyboard navigation, metadata, and loading/error states.

An additional editorial, minimalist redesign is available on the [`redesign/prahelika-minimal` branch](https://github.com/sharan4sid/RIDDLEBOT/tree/redesign/prahelika-minimal). It introduces paper-inspired typography, a forest-green palette, Light/Dark/System appearance preferences, and a combined profile and player dashboard. **This branch is a preview; it has not been published to the live site.**

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, React Router DOM, Vite, JavaScript, custom CSS |
| Backend | Node.js, Express, REST API |
| Database | MongoDB, Mongoose |
| AI | Google Gemini via the official `@google/genai` SDK |
| Authentication | JSON Web Tokens, bcryptjs, express-validator |
| Hosting | Vercel (frontend), Render (backend), MongoDB Atlas (database) |

## Architecture

```mermaid
flowchart LR
    U["Player / Administrator"] --> C["React + Vite client"]
    C -->|"HTTPS / JSON / JWT"| A["Express REST API"]
    A --> M["MongoDB / Mongoose"]
    A --> S["AI service"]
    S --> G["Google Gemini"]
    S -->|"Fallback"| M
```

The client handles navigation and gameplay presentation. The Express server exposes authentication, riddle, game, user, achievement, leaderboard, admin and AI endpoints. MongoDB stores users, riddles, game results and achievement records. The AI service handles generation, semantic evaluation, hints, explanations and recommendations, with structured-output validation and fallback paths.

## Run locally

### Prerequisites

- Node.js 20 or newer and npm (use a current supported LTS release).
- A local MongoDB instance or separate MongoDB Atlas **development** database.
- A Google Gemini API key (optional for database-backed operation).

### 1. Clone the project

```bash
git clone https://github.com/sharan4sid/RIDDLEBOT.git
cd RIDDLEBOT
```

### 2. Configure and start the API

Create `server/.env` from `server/.env.example`:

```dotenv
PORT=5000
MONGODB_URI=mongodb://localhost:27017/prahelika
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
```

| Variable | Purpose |
| --- | --- |
| `PORT` | Express server port |
| `MONGODB_URI` | MongoDB connection URI |
| `JWT_SECRET` | Secret used to sign authentication tokens |
| `JWT_EXPIRES_IN` | Token lifetime |
| `GEMINI_API_KEY` | Optional provider key; keep server-side |
| `GEMINI_MODEL` | Configurable Gemini model |

```bash
cd server
npm ci
npm test
npm run dev
```

To populate an **empty development database**, run `npm run seed` in the server directory. The seed script replaces the riddle and achievement collections and can create a default admin account. Never run it against production data; replace any seeded admin credentials before exposing the service.

### 3. Start the client

In `client/src/api/api.js`, change the local copy of `API_BASE` to `'/api'` for local development. This uses the Vite proxy to reach `http://localhost:5000`. The repository currently points to the deployed Render API by default; avoid submitting test data to production unintentionally.

In a second terminal:

```bash
cd client
npm ci
npm run dev
```

Open `http://localhost:5173`. The local API health endpoint is `http://localhost:5000/api/health`.

## REST API overview

All routes are prefixed with `/api`. Protected endpoints require an `Authorization: Bearer <JWT>` header.

| Module | Route prefix | Responsibility |
| --- | --- | --- |
| Health | `/health` | Service liveness |
| Authentication | `/auth` | Register, login, current user |
| Riddles | `/riddles` | Browse and check classic riddles |
| Games | `/games` | Store gameplay results |
| Users | `/users` | Profile, statistics, recent games |
| Leaderboard | `/leaderboard` | Rankings by period |
| Achievements | `/achievements` | Achievement progress |
| AI | `/ai` | Generate, evaluate, hint, explain, chat, personalise |
| Admin | `/admin` | Role-restricted management |

The password-recovery endpoint is currently a placeholder; a production email/reset-token workflow is still to be implemented.

## Security and reliability

- Passwords are hashed with bcrypt and protected routes use JWT verification.
- Administrator functions are protected by authentication and role middleware.
- AI routes use request rate limiting; the service validates structured output, sanitises custom topics, applies timeouts, and provides fallback responses.
- The AI companion includes guardrails intended to reduce solution leakage. These are not a guarantee against prompt injection.
- Database and Gemini credentials belong in server environment variables, not the browser bundle or repository.

Before a wider production rollout, prioritise restricted CORS origins, review token storage and score validation, implement password recovery, remove default seed credentials, and audit dependencies. AI rate limiting is currently in-memory and would need shared storage for multiple server instances.

## Testing and deployment

```bash
# AI service tests (from repository root)
cd server
npm test

# Frontend production build (from repository root)
cd ../client
npm run build
```

The server test suite covers answer normalization, riddle structure validation, hint progression, fallback evaluation, companion responses, recommendations and scoring. Browser smoke tests of the live UI and preview have covered guest play, hinted answers, results, leaderboard and protected navigation. Signed-in preview profile testing remains outstanding.

The Vercel project builds the `client/` directory (`npm run build`, output `dist/`). `client/vercel.json` rewrites deep links to the React application.

The Render service starts the `server/` directory with `npm start`, using the configured environment variables and MongoDB Atlas. Use `/api/health` for a liveness check.

## Repository structure

```text
RIDDLEBOT/
├── client/
│   ├── public/           # Brand assets
│   ├── src/
│   │   ├── api/          # REST API client
│   │   ├── components/   # Shared navigation and route protection
│   │   ├── context/      # Authentication state
│   │   └── pages/        # Game, home, leaderboard, account and admin
│   └── vercel.json
├── server/
│   ├── config/           # Database connection
│   ├── middleware/       # Authentication, roles and AI rate limiting
│   ├── models/           # Mongoose schemas
│   ├── routes/           # REST endpoints
│   ├── seeds/            # Development data
│   ├── services/         # Gemini integration and fallback logic
│   ├── tests/            # AI service tests
│   └── utils/            # Scoring logic
└── v1-archive/           # Earlier standalone implementation
```

## Author

**Siddharth Sharan** — Computer Science and Engineering student.

[GitHub: sharan4sid](https://github.com/sharan4sid)
