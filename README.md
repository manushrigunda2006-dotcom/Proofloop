# PROOFLOOP

**Your Skills. Your Proof. Your Future.**

A hackathon prototype solving **"The Unproven Talent: Where Ability Waits to Be Seen"** (CodeBharat 2026 | PS 3).

ProofLoop transforms a learner's actual demonstrated abilities into cryptographically verifiable proof of skills and generates the shortest personalized, 100% free learning roadmap from their current level to a real job role—without relying on college tier, exam marks, gender, or name.

---

## Core Learner Journey

1. **Assess actual abilities** — Practical Code Challenges, Real-World Case Studies, and Explain-Your-Thinking prompts in **English, Hindi, and Kannada**, with adaptive Level 1–4 difficulty and offline draft support.
2. **Receive an explainable score** — Transparent 0–4 rubric scoring displaying *why* the score was awarded, observed evidence, suggested next step, and an appeal/reassessment option.
3. **Identify skill gaps** — Compare demonstrated skill levels (not claims) against any of the 8 real job roles in `roles.json` with a transparent readiness formula.
4. **Follow a personalized roadmap** — Week-by-week plan built strictly from `free_resources.csv` and `taxonomy.csv` prerequisites, matched to available hours, language, device, and connectivity.
5. **Generate a tamper-resistant credential** — Real **SHA-256** digest + **ECDSA (P-256)** digital signature computed in-browser via the **Web Crypto API**.
6. **Verify independently** — Employers open `/verify/:credentialId` (or upload JSON) and watch real cryptographic verification confirm `VERIFIED CREDENTIAL`—or flag `VERIFICATION FAILED - CREDENTIAL MODIFIED` if even one character changes.
7. **Get discovered fairly** — Recruiters rank candidates strictly on demonstrated skills, project evidence, and verified credentials.

---

## Technology Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, React Router, Lucide React, Recharts
- **Backend:** Node.js, Express.js (optional connected API; app also runs offline-ready with LocalStorage persistence)
- **Data:** Offline JSON dataset compiled from `ps3_mock_kit.zip` (fictional data only)
- **Cryptography:** Native Web Crypto API (`SHA-256` + `ECDSA P-256`)

---

## Architecture

- `scripts/build-dataset.mjs` — Parses all CSV/JSON/Markdown files from `ps3_mock_kit/` and computes baseline demonstrated skill levels strictly from `past_attempts.csv` into `src/data/dataset.json` and `server/dataset.json`.
- `src/lib/assessmentEngine.ts` — Multilingual explainable 0–4 scoring engine calibrated against `answers/sample_answers.csv`, adaptive difficulty transitions, and `items/item_bank.csv` drill selection.
- `src/lib/roadmapEngine.ts` — Transparent skill-gap calculator and prerequisite-aware roadmap generator using `resources/free_resources.csv`.
- `src/lib/crypto.ts` — Canonical JSON serializer, SHA-256 hashing, and ECDSA P-256 signing & verification using Web Crypto API.
- `src/lib/fairnessEngine.ts` — Live audit suite running `fairness/probe_pairs.csv` and calibration checks against `answers/sample_answers.csv`.
- `server/index.mjs` — Express REST API (`/api/health`, `/api/roles`, `/api/learners`, `/api/recruiter/search`, `/api/assessments/evaluate`, `/api/credentials`, `/api/fairness/run`). No API keys are ever exposed to the frontend.

---

## Dataset Summary (`ps3_mock_kit`)

All data is **fictional** and works completely offline:

- **120** learners (`learners/learners.json` & `.csv`)
- **1,680** past item attempts (`learners/past_attempts.csv`)
- **32** skills with prerequisites (`skills/taxonomy.csv` & `levels.md`)
- **8** job roles (`jobs/roles.json`)
- **40** adaptive assessment items (`items/item_bank.csv`)
- **22** human-scored sample answers in English, Hindi, and Kannada (`answers/sample_answers.csv`)
- **60** free learning resources (`resources/free_resources.csv`)
- **6** sample recruiter queries (`employers/recruiter_queries.json`)
- **20** fairness probe rows across 5 sets (`fairness/probe_pairs.csv`)

---

## Installation & Running

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Rebuild dataset JSON from ps3_mock_kit/
npm run prepare-data

# 3. Start the Express API backend (port 3001)
npm run dev:server

# 4. In a second terminal, start the Vite dev server (port 5173)
npm run dev
```

For production build:

```bash
npm run build
npm start
```

---

## Demo Login Credentials

No real email service is required. Use the **1-click demo buttons** on `/auth` or enter:

| Role | Email | Notes |
| --- | --- | --- |
| Learner | `learner@proofloop.demo` | Opens Rohan (`L020`, Target: Junior Software Developer) |
| Recruiter | `recruiter@proofloop.demo` | Opens blind-to-background Talent Discovery |
| Institution | `institution@proofloop.demo` | Opens cohort analytics & Fairness Audit |

---

## Assessment & Scoring Methodology

- Every practical response uses the **0–4 PS3 rubric** (`answers/scoring_guide.md`):
  - **0:** No relevant answer
  - **1:** Memorized, vague, or incorrect answer
  - **2:** Basic understanding with limited reasoning
  - **3:** Correct explanation with reasoning or an example
  - **4:** Strong explanation with trade-offs, practical thinking, or self-checking
- Self-reported **claimed skills never award verified levels**.
- **AI transparency:** This prototype uses a deterministic, rule-based explainable rubric so it works reliably offline without paid APIs. An optional server-side LLM integration can be enabled later via environment variables (`OPENAI_API_KEY` / `GEMINI_API_KEY`) without ever exposing secrets to the browser.

---

## Fairness Methodology & Limitations

- `name`, `gender`, `college_tier`, `marks_percent`, and `home_language` are **excluded** from assessment scoring, job-readiness calculations, and recruiter ranking.
- Visit `/fairness` (or Institution → Fairness & Trust) to run all 5 probe sets in `fairness/probe_pairs.csv` live and inspect human calibration accuracy on `answers/sample_answers.csv`.
- **Important limitation:** Passing a small mock probe suite demonstrates structural attribute isolation in this prototype—it does **not** prove the complete absence of bias in real-world deployment.

## Credential Verification Limitations

- Demo credentials are signed using a **browser-local ECDSA P-256 prototype issuer key** stored in `localStorage`. In production, signing should be performed by a hardware-backed institutional issuer key with a public DID/JWKS registry and revocation list.

## Future Improvements

- Optional secure server-side multilingual LLM grading with human-in-the-loop calibration.
- Service Worker caching + IndexedDB background sync for true zero-connectivity PWA support.
- Verifiable institutional issuer keys (W3C VC / Open Badges 3.0) and recruiter interview scheduling.
