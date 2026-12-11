# Fineprint — Zero-Chat Contract, Lease & Job Offer Negotiator

> **Built for the OpenUI "Burn The Chat" Buildathon (Application Track)**
>
> **Live demo:** https://fineprint-openui.vercel.app

People paste leases, startup equity offers, and freelance MSAs into ChatGPT and get a 1,000-word wall of passive markdown text. **Fineprint literally burns the chat**: zero chat bubbles, zero prose walls—the entire viewport *is* a living **OpenUI Lang 1.0** workspace that morphs into the exact bespoke decision screen for each step of contract negotiation.

---

## Screenshots

| 01 · Triage & Risk Radar | 02 · Redline Negotiator |
| :---: | :---: |
| ![Fineprint Triage & Risk Radar](./docs/screenshots/01-triage.png) | ![Fineprint Redline Negotiator](./docs/screenshots/02-redline.png) |

| 03 · Financial Scenario Simulator | 04 · "Burn the Chat" Comparison |
| :---: | :---: |
| ![Fineprint Financial Scenario Simulator](./docs/screenshots/03-scenarios.png) | ![Fineprint Burn the Chat Comparison](./docs/screenshots/04-burn-compare.png) |

---

## What Fineprint Does

1. **Instant Intake or Custom Contract Upload**
   - Launch one of 3 deeply realistic, dollar-quantified contracts in one tap:
     - **NYC Apartment Lease** ($4,250/mo, hidden $6,470 mandatory amenity & broker fees, 8% silent auto-renewal, $17,000 punitive early-exit penalty, unlawful 60-day deposit hold)
     - **Series B Staff Engineer Offer & Equity Grant** ($215k base, 0.18% ISOs, $333k 90-day post-termination exercise window trap, overbroad PIIA IP grab, 24-month 100% sign-on clawback)
     - **Agency Freelance MSA & SOW** ($28k fixed fee, uncapped consequential indemnity, pre-existing studio toolkit IP transfer, unlimited revisions trap, Net-60 payment delay)
   - Or **paste / drop any `.txt` or `.md` contract**—Fineprint's heuristic clause engine extracts financial traps, builds a live OpenUI Risk Radar, and drafts calibrated redlines immediately.

2. **Four Morphing OpenUI Decision Screens (Tap & Click, Zero Chat)**
   - **01 · Triage & Risk Radar:** SVG radial risk gauge (0–100 + letter grade + 4 vector bars), live KPI exposure strip, reactive `$severity` filter chips (`All` / `Critical` / `Negotiate` / `Standard`), expandable legal excerpts, and per-clause **Push Back / Accept / Rewrite** controls that recalculate live savings in real time.
   - **02 · Redline Negotiator:** Interactive 3-stop **Negotiation Firmness Dial** (`Collaborative` / `Balanced` / `Firm`) bound to `$tone` that rewrites every crimson-vs-emerald counter-clause live, with checkbox toggles to assemble your exact counter-offer package.
   - **03 · Financial Scenario Simulator:** Contract-specific interactive sliders & quick presets bound to `$exitMultiple`, `$tenureMonths`, `$earlyExitMonth`, and `$rentBump` driving a live SVG comparison chart (`As-Written` vs. `With Fineprint Redlines`).
   - **04 · Counter-Offer Mailer:** Editable send-ready counter-offer email pre-filled with every clause you flagged for Push Back, tone-synced via `$tone`, with one-click **Copy Email** (`@CopyToClipboard`) and **Download Redline Packet (.md)** (`@DownloadRedline`).

3. **Signature "Burn the Chat" Toggle + Live OpenUI Lang 1.0 Inspector**
   - Click **See ChatGPT Output** in the workspace bar to view the 800-word chatbot prose dump for your active contract, then hit **Burn the Chat** to incinerate it with an ember-wipe transition back into the live OpenUI workspace.
   - Open **Inspect OpenUI Lang** at any time to watch syntax-highlighted OpenUI Lang 1.0 streaming over SSE alongside live `$state` bindings, statement counts, and parser validation (`0 Parser Errors`).

---

## Architecture

```mermaid
flowchart LR
  User["Intake / Tap / Slider / Toggle"] --> Shell["FineprintApp (Zero-Chat Shell)"]
  Shell -->|"POST /api/stream (SSE)"| API["/api/stream Dual-Mode Engine"]
  API -->|"Default: Zero-Key SSE"| Gen["OpenUI Lang 1.0 Program Generator + Heuristic Analyzer"]
  API -->|"BYOK Mode"| LLM["OpenUI Gateway / OpenAI / Nebius / Anthropic\ngenerateSystemPrompt({ library })"]
  API -->|"SSE OpenUI Lang 1.0"| Renderer["@openuidev/react-lang <Renderer />"]
  Renderer <-->|"Query(get_document_state)\nMutation(toggle_clause_stance)"| Tools["Live Document ToolProvider"]
  Renderer -->|"onAction"| Actions["@ToggleClause · @SwitchView\n@CopyToClipboard · @DownloadRedline"]
  Renderer --> Inspector["Live OpenUI Lang Inspector Drawer"]
```

---

## OpenUI Lang 1.0 Features Used (`@openuidev/react-lang` & `@openuidev/lang-core` v1.3.0)

- **19 Domain-Specific Components (`createLibrary` + `defineComponent`):**
  `Workspace`, `RiskRadar`, `ExposureStrip`, `FilterBar`, `ClauseCard`, `RedlineDiff`, `LeverageDial`, `ScenarioControls`, `ScenarioChart`, `CounterEmail`, `ActionDock`, `Stack`, `Card`, `TextContent`, `Tag`, `Callout`, `Button`, `Table`, `Col`.
- **Custom `@` Functions (`defineFunction`):**
  - `@FormatUSD(amount)` — Formats dollar exposure & savings (`$18,420`).
  - `@CalcSavings(clauses, mode)` — Computes active Push Back savings or total contract risk dynamically over `Query` results.
  - `@RiskLabel(score)` — Maps 0–100 scores to risk grades (`Severe Exposure`, `High Risk`, etc.).
- **Custom Actions (`defineAction` + `action()` + `useTriggerAction`):**
  - `@ToggleClause(clauseId, stance)` — Updates clause stance live and refreshes `docState`.
  - `@SwitchView(view, focusClauseId?)` — Morphs the workspace into the next decision screen.
  - `@CopyToClipboard(content, label)` — Copies the live counter-offer email.
  - `@DownloadRedline(filename, content)` — Exports a Markdown redline brief & email packet.
- **Reactive Bindings & Live Data (`reactive()` + `useStateField` + `Query` + `Mutation`):**
  - `$severity`, `$tone`, `$exitMultiple`, `$tenureMonths`, `$earlyExitMonth`, `$rentBump`, `@Set(...)`, `@Filter(...)`, `@Count(...)`, `@Each(...)`.
  - Real `toolProvider` implementing `Query("get_document_state", ...)` and `Mutation("toggle_clause_stance", ...)`.
- **Prompt & Parser Verification:**
  - Server-side `generateSystemPrompt({ library })` for live BYOK LLM mode.
  - Automated `createParser(library.toJSONSchema(), library.root)` verification in `bun test` asserting zero parser errors across every preset, custom contract, and view.

---

## Quickstart

### Prerequisites
- [Bun](https://bun.sh) v1.2+

### Install & Run

```bash
bun install
bun run dev
```

Open [http://localhost:3000](http://localhost:3000). Works immediately out of the box with **zero API keys**.

### Live LLM BYOK Mode (Optional)

Click **Instant SSE** in the top-right header to switch to **Live LLM BYOK** and plug in an API key (or configure server environment variables):

- `THESYS_API_KEY` — OpenUI Gateway (`https://api.thesys.dev/v1/embed`)
- `OPENAI_API_KEY` — OpenAI (`gpt-4.1-mini`, etc.)
- `NEBIUS_API_KEY` — Nebius Token Factory (`https://api.studio.nebius.com/v1`)
- `ANTHROPIC_API_KEY` — Anthropic Claude (`claude-sonnet-4-20250514`)

### Build, Typecheck & Test

```bash
bun run build
bunx tsc --noEmit
bun test
```
