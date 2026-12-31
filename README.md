# CHRONOGRAPH // 2026 — Interactive Builder Archive & Gemini Time-Capsule Studio

> Built for the **DEV New Year Challenge (2026 → 2027)** — **Build Your 2026 Archive** & **Best Use of Google AI** prize track.

**CHRONOGRAPH // 2026** turns a year of shipped open-source engineering into an interactive flight recorder powered by the official **`@google/genai`** SDK (**Interactions API**).

## Live Demo

- **GitHub Pages**: `https://dgh19981102-max.github.io/chronograph-2026/`

## Key Features

1. **Verifiable 2026 Engineering Flight Recorder**
   - Showcases 10 shipped 2026 open-source systems spanning **Agent & MCP Infrastructure**, **Neuro-Symbolic & Agentic Web**, **3D Graphics & Media**, and **Systems & Optimization** — complete with real benchmarks (`-87.6%` MCP token reduction, `0.12ms` agent firewall latency, `97.6%` F1 compliance AI, `100 FPS` zero-disk video rendering).
   - Supports track filtering, expandable engineering postmortems, and **2-project cross-architecture comparison**.

2. **Gemini Archive Copilot (`@google/genai` Interactions API)**
   - Uses `client.interactions.create()` with:
     - Current models: `gemini-helium` (default), `gemini-4-neon`, and `gemini-3.5-flash-lite`
     - Real-time streaming (`stream: true`)
     - Server-side stateful multi-turn memory (`previous_interaction_id`)
     - **4 Visitor Lenses**: *Engineering Peer*, *Tech Recruiter*, *Client / Founder*, and *Devil's Advocate* (blind-review critique).

3. **2026 → 2027 Time-Capsule Card Studio (Structured JSON → 2× Retina PNG)**
   - Visitors can enter **their own** 2026 wins and 2027 North Star goal.
   - Uses Gemini's `response_format: { type: "text", mime_type: "application/json", schema }` to synthesize a strict JSON payload (codename, builder archetype, 5-axis capability telemetry scores, 2027 North Star, and January 30-day quest).
   - Renders a **2400×1350 (2× Retina 16:9)** flight card with an HTML5 Canvas 5-axis radar chart and one-click PNG export.

4. **Dual-Mode Architecture (Zero-Key Demo + Live Google AI)**
   - Works immediately with zero configuration via a deterministic local simulator so judges and visitors can explore every workflow instantly.
   - Paste a free Google AI Studio API key in the top telemetry bar (stored strictly in browser `sessionStorage`) to switch seamlessly to live `gemini-helium` / `gemini-4-neon` calls.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```

## Privacy & Security

- Zero backend storage of API keys — keys stay strictly inside your browser's `sessionStorage` and can be cleared in one click.
- Strictly public telemetry only: zero credentials, private emails, or financial details.

## License

MIT
