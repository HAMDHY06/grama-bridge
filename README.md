# Grama-Bridge · Voice-First Trilingual Civic AI Assistant

**Developed by Digital Demon Team** for **DevFest AI Kasthiram · DevFest Sri Lanka 2026** (Track: **Government Digitalisation**).

Grama-Bridge helps Sri Lankan citizens—especially Sinhala, Tamil, Singlish, Tanglish speakers and non-tech-savvy users—turn everyday spoken requests or photos of confusing government notices into print-ready official letters, verified checklists, and plain-language guidance for Divisional Secretariats, Municipal Councils, Ministries, and any Sri Lankan public office.

---

## Key Features
- **Trilingual UI & Dialect Intake (`EN` / `සිංහල` / `தமிழ்`):** Understands spoken or typed Sinhala, Tamil, English, Singlish, and Tanglish via voice recording, photo upload, or text across 5 civic workflows.
- **Real-Time AI Answer Verification & Single-Question Flow:** Guides citizens one question at a time and validates 10-digit (`V/X`) and 12-digit Sri Lankan NIC formats.
- **Google Search Grounding Office Lookup:** Automatically identifies the relevant Divisional Secretariat and District from a citizen's address using Gemini's `google_search` tool (`/api/lookup-office`).
- **Gemini Vision Supporting Document Cross-Check (`/api/cross-check`):** Compares uploaded Utility Bills, NICs, or Land Deeds against entered details and flags mismatches before the citizen visits the office.
- **Formal A4 Letter, Inline Editor, Signature Pad & TTS (`/api/generate-letter`, `/api/tts`):** Decodes NIC birth year/gender for culturally accurate honorifics, generates formal letters, includes a drawable signature pad, interactive checklist with live Readiness %, `1919` helpline guidance, 1-tap WhatsApp share, and **Gemini 3.8 Flash TTS** readback.
- **Sri Lanka Public Office Finder & Local Drafts:** District-based office directory with Google Maps links and privacy-safe browser-local draft saving.
- **Privacy-First (`/terms`):** Ephemeral Gemini API calls (`store: false`), automatic NIC/phone masking in logs and Officer Summary Cards, and clear Terms & Developer Notice.

---

## Tech Stack
- **Frontend:** Next.js 16 (App Router), React, TypeScript, Tailwind CSS
- **Google AI:** `@google/genai` SDK (`gemini-3.5-flash-lite` with structured JSON output + Google Search grounding, `gemini-3.8-flash-tts`)
- **Hosting:** Google Cloud Run (`https://grama-bridge-667730413931.europe-west1.run.app/`)

---

## How to Run Locally

1. **Clone the repository:**
   ```bash
   git clone https://github.com/HAMDHY06/grama-bridge.git
   cd grama-bridge
   ```
2. **Install dependencies:**
   ```bash
   npm install
   ```
3. **Configure environment variables:**
   Copy `.env.local.example` to `.env.local` and add your Google AI Studio Gemini API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```
4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.
