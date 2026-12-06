# Project Animus — Architecture

> **Project Animus** is a browser-only, single-page React experience that presents a personal portfolio as an interactive genetic-memory system. Its core is a small, explicit lifecycle state machine; persona and memory metadata drive the navigation; individual memory sequences own their presentation and local behavior.

This document describes the architecture as implemented in the repository. It distinguishes the active application from dormant/experimental components and records the contracts future changes should preserve.

## At a glance

| System | Icon | Responsibility |
|---|---|---|
| Animus shell | <img src="../src/assets/icons/Animus.svg" width="42" style="filter: invert(1)" alt="Animus mark" /> | Fullscreen entry, boot sequence, persona synchronization, and lifecycle orchestration. |
| Helix | <img src="../src/assets/icons/Helix.svg" width="42" style="filter: invert(1)" alt="Helix icon" /> | Memory navigation and resolution of a persona/memory pair to an implemented sequence or a placeholder. |
| Shifter | <img src="../src/assets/icons/Shifter.svg" width="42" style="filter: invert(1)" alt="Shifter icon" /> | In-session archetype switching with keyboard, pointer, and motion-aware behavior. |
| Pigeon | <img src="../src/assets/icons/Pigeon.svg" width="42" style="filter: invert(1)" alt="Pigeon icon" /> | Contact form, client-side validation, and EmailJS message delivery. |

These are source SVG assets, not an icon-font or sprite system. Helix renders its DNA strand as inline SVG; Pigeon draws its button-trace animation with inline SVG; several memory views also draw small inline SVG diagrams. The four subsystem assets above are imported by their corresponding components (the Animus mark is also available as a brand asset).

## Architectural invariants

The following boundaries are intentional and should remain explicit when the application grows:

- **The shell owns lifecycle.** Feature components may report completion or request a transition, but they do not independently replace the top-level lifecycle state.
- **Contexts coordinate; components own details.** Shared state belongs in the two application contexts only when multiple mounted subsystems need it. Hover, dialog, animation, and sequence state stays local.
- **Memory identity is a contract.** Persona IDs, Memory IDs, metadata, and sequence file paths must agree exactly, including case.
- **External integrations are optional enhancements.** A failed GitHub, language-color, or icon lookup must leave the relevant view usable through its local fallback.
- **The browser is the trust boundary.** There is no private application server. Anything compiled into `VITE_*` values or shipped to the browser must be treated as public.

## Project Map

```text
├── .github/workflows/
│   └── deploy.yml              # Tag-triggered Vercel production deployment
├── docs/
│   └── ARCHITECTURE.md         # You are here
├── public/
│   ├── favicon.ico
│   └── logo.webp
├── screenshots/                
├── index.html                  # Vite HTML entry
├── src/
│   ├── main.tsx                # React entry point and global stylesheet import
│   ├── App.tsx                 # Fullscreen-gated lifecycle and top-level screen selection
│   ├── context.tsx             # Shared lifecycle, persona, and memory state
│   ├── types.ts                # Lifecycle, persona, and memory ID contracts
│   ├── vite-env.d.ts           # Vite client type declarations
│   ├── index.css               # Global styles and Tailwind CSS
│   ├── components/
│   │   ├── Loading.tsx         # Standard boot and secret-loading entry
│   │   ├── SelectPersona.tsx   # Archetype selection and synchronization
│   │   ├── Helix.tsx           # Memory navigation and sequence resolution
│   │   ├── Shifter.tsx         # In-session persona switching
│   │   ├── Pigeon.tsx          # Contact form and EmailJS integration
│   │   ├── secrets/            # Secrets and Easter eggs
│   │   │   └── assets/
│   │   └── sequences/          # Six indexed memories per persona
│   │       ├── Casual/
│   │       ├── Gamer/
│   │       └── Professional/
│   ├── data/
│   │   ├── assassins.json      # Lineage entries
│   │   ├── memories.json       # Memory slot metadata
│   │   ├── personas.json       # Archetype definitions
│   │   └── skills.json         # Skills and icon metadata
│   ├── services/
│   │   ├── github.ts           # GitHub repository data
│   │   └── skillicons.ts       # Technology icon resolution
│   ├── assets/
│   │   ├── archetypes/         # Persona artwork
│   │   ├── assassins/          # Lineage portraits
│   │   ├── icons/
│   │   ├── logos/
│   │   ├── pics/
│   │   └── aclogo.webp
│   └── utils/
│       └── FullscreenGate.tsx # Fullscreen initialization gate
├── package.json                # Scripts and project dependencies
└── vercel.json                 # SPA rewrites and Git deployment setting
```

## System context

The site has no application server or database. React owns the interactive UI and in-memory state; Vite turns the TypeScript, JSON, CSS, and image assets into a static site. Runtime network calls are limited to the integrations shown below.

```mermaid
flowchart LR
  Visitor[Visitor / browser]
  Static[Static Vite build on Vercel]
  App[React SPA]
  GH[GitHub REST API]
  Colors[GitHub language-color JSON]
  Icons[Iconify, Dashboard Icons, LobeHub, Simple Icons]
  Mail[EmailJS REST API]
  Session[(sessionStorage)]

  Visitor --> Static --> App
  App -->|public repository list and language data| GH
  App -->|language palette| Colors
  App -->|skill icon search / SVG probes| Icons
  App -->|contact form POST| Mail
  App <-->|best-effort response cache| Session
```

**Trust and persistence boundaries**

- Portfolio content and persona definitions are checked-in JSON or component data, not fetched from a project API.
- GitHub profile data and skill icons are optional external enhancements. The app has local visual fallbacks for unavailable memories and unresolved skill icons.
- Repository metadata and language colors use `sessionStorage` opportunistically. Skill icon resolutions are cached in a module-level `Map` for the current page lifetime.
- Pigeon sends directly from the browser to EmailJS. Vite's `VITE_*` environment values are compiled into client code; only EmailJS's intended public client key belongs there. There is no private server-side credential boundary.
- The app does not persist selected persona or memory across reloads.

## Runtime and lifecycle

```mermaid
flowchart TD
  Entry["main.tsx<br/>React StrictMode + createRoot"]
  Gate["FullscreenGate"]
  Providers["AppProviders<br/>Animus + Persona contexts"]
  Loading["Loading"]
  Secret{"2% secret branch?"}
  Normal["Normal loading<br/>canvas field + progress"]
  SecretLoading["SecretLoading<br/>memory → collapse → repair"]
  Persona["SelectPersona"]
  Main["Main experience"]
  Helix["Helix<br/>MemoryView + navigator"]
  Shifter["Shifter"]
  Pigeon["Pigeon"]
  Sequence["Selected memory sequence"]
  Placeholder["Memory unavailable placeholder"]

  Entry --> Gate --> Providers --> Loading
  Loading --> Secret
  Secret -->|no| Normal
  Secret -->|yes| SecretLoading
  Normal -->|completeBoot| Persona
  SecretLoading -->|onComplete| Persona
  Persona -->|select persona; reset memory to mem-1| Main
  Main --> Helix
  Main --> Shifter
  Main --> Pigeon
  Helix -->|persona + memory ID| Sequence
  Helix -->|no matching sequence module| Placeholder
```

### Entry and fullscreen gate

[`src/main.tsx`](../src/main.tsx) mounts `<App />` under React `StrictMode` and imports the global stylesheet. [`src/App.tsx`](../src/App.tsx) wraps the application in [`FullscreenGate`](../src/utils/FullscreenGate.tsx); the providers and application content are children of the gate, so the experience does not begin until the gate permits it.

The gate checks the Fullscreen API and fullscreen display mode, with viewport-size heuristics as fallbacks. If fullscreen is not detected, it renders an initialization overlay. A click requests fullscreen; `F11`, resize, `fullscreenchange`, and display-mode changes trigger verification. The `onContinue` callback fires once when the gate transitions to the continued state.

### Lifecycle state

[`src/context.tsx`](../src/context.tsx) creates the two application contexts and initializes the lifecycle to `loading`. The state contract is defined in [`src/types.ts`](../src/types.ts):

| State | Owner / transition | Rendered experience |
|---|---|---|
| `loading` | Initial state; `Loading` calls `completeBoot` when done. | Standard loading screen, or the 2% secret loading branch. |
| `persona-selection` | Set by `completeBoot`. | `SelectPersona` lets the visitor preview and confirm a persona. |
| `main` | Set when a persona is selected. | Memory view and the Helix, Shifter, and Pigeon controls. |

`AppContent` uses `AnimatePresence` with `mode="wait"` for the loading and persona-selection transitions. The main controls render only when lifecycle is `main` and an active persona exists.

## State ownership and contracts

The contexts are intentionally small coordination stores rather than a general state framework.

| State | Owner | Meaning |
|---|---|---|
| `lifecycle` | Animus context | Which top-level phase the shell renders. |
| `activePersona` | Persona context | Current persona: `professional`, `casual`, or `gamer`; initially `null`. |
| `selectedMemoryID` | Persona context | The current memory slot (`mem-1` through `mem-6`); selecting a persona resets it to `mem-1`. |
| `isShifterActive` | Persona context | Prevents competing HUD shortcuts while the Shifter is open or switching. |
| **View-local state** | Owning component | Hover, modal, animation, form, selection, zoom, fetch, and game state that does not need to be shared. |

`useAnimus()` and `usePersona()` throw if used outside `AppProviders`; this makes provider wiring errors explicit. Keep transient interface state local unless another mounted subsystem needs to coordinate on it.

## Core subsystems

### Boot and onboarding

[`src/components/Loading.tsx`](../src/components/Loading.tsx) selects the normal or secret boot experience once when it mounts. The normal screen combines:

- A responsive 2D canvas particle/network field (`MemoryField`), capped for density and device-pixel ratio.
- Animated status messages, progress, branding, telemetry, and a zoom-out completion transition.
- Reduced-motion behavior for the canvas animation.

### Persona selection

[`src/components/SelectPersona.tsx`](../src/components/SelectPersona.tsx) reads persona presentation and memory labels from JSON. The selected persona determines the accent palette and background portrait; hover drives a preview panel without committing the selection. Arrow keys navigate, Enter/Space confirms, and pointer controls provide equivalent selection paths. Confirmation uses a short synchronization transition, bypassed when reduced motion is requested.

On confirmation, `AppContent` calls `selectPersona(persona)` and then advances lifecycle to `main`. `selectPersona` also resets the selected memory slot, so a persona switch always begins at `mem-1`.

### Helix

[`src/components/Helix.tsx`](../src/components/Helix.tsx) contains the `MemoryView`, `HelixNav`, and HUD toggle:

1. `memories.json` supplies the six labeled memory slots for the active persona.
2. At build time, Vite's eager `import.meta.glob('./sequences/**/*.tsx')` discovers sequence modules.
3. The persona and memory ID form the expected module key, such as `./sequences/Professional/Memory4.tsx`.
4. A matching module renders inside `MemoryView`; a missing module renders the slot title and an unavailable-state message.
5. The Helix navigator marks a node available when its module key exists. Clicking a node updates `selectedMemoryID`; `H` or the button toggles the HUD.

The sequence registry is convention-based, not a separate manifest. File path, persona ID, memory ID, and metadata must agree. The glob is **eager**, so sequence modules are discovered and included through Vite's build-time module graph rather than loaded on demand. This is the current implementation, not route-level code splitting. If sequence modules become substantially larger, evaluate `import.meta.glob` with lazy imports and measure the production bundle before changing the loading contract.

### Shifter

[`src/components/Shifter.tsx`](../src/components/Shifter.tsx) is the in-session persona switcher. Holding Shift opens the radial selector; releasing Shift commits the focused persona. The toggle and persona buttons support pointer interaction. Escape closes it; `H` and `P` are intercepted while the Shifter is active to prevent conflicting Helix and Pigeon actions.

During the open/switching states, Shifter publishes `isShifterActive`, disables body pointer events, and hides the Helix navigation. A short commit delay is skipped for reduced motion. Switching uses the shared `selectPersona` action, which resets the memory slot.

### Pigeon

[`src/components/Pigeon.tsx`](../src/components/Pigeon.tsx) owns the contact interface and submission lifecycle:

- The HUD button starts a timed SVG perimeter trace, then opens the dialog. Reduced motion opens it immediately.
- `P` opens it; Escape and the header button close it. It also recognizes `?contact`, `?pigeon`, `#contact`, and `#pigeon`, plus the `animus:open-pigeon` window event.
- Name, email, subject, and message are validated in the browser. A hidden honeypot field rejects likely automated submissions.
- Submission is a direct JSON `POST` to EmailJS, configured through `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, and `VITE_EMAILJS_PUBLIC_KEY`.
- Status distinguishes ready, transmitting, accepted, failed, and unconfirmed (`unknown`) delivery. A 15-second abort timeout is treated as an unconfirmed result, not a guaranteed failure.
- The dialog locks document scrolling while open and resets form state on close.

This is a frontend integration, not a backend mail service. Keep the public-key model and delivery limitations clear when changing the form.

## Memory sequence catalog

Each sequence is a React component with its own local state and colocated stylesheet. Shared shell state is limited to the active persona and selected memory ID.

| Persona / slot | Module | Content and notable behavior |
|---|---|---|
| Professional / `mem-1` | [`Memory1.tsx`](../src/components/sequences/Professional/Memory1.tsx) | Bio, social links, portrait, metadata, principles, and reduced-motion-aware typewriter/entrance effects. |
| Professional / `mem-2` | [`Memory2.tsx`](../src/components/sequences/Professional/Memory2.tsx) | Education archive; selecting a record updates its dossier and coursework locally. |
| Professional / `mem-4` | [`Memory4.tsx`](../src/components/sequences/Professional/Memory4.tsx) | Project repository vault backed by GitHub REST data; supports horizontal wheel/drag navigation and language breakdowns. |
| Professional / `mem-5` | [`Memory5.tsx`](../src/components/sequences/Professional/Memory5.tsx) | Skills board with pan/zoom, fit and 1:1 controls, randomized note layout, and resolved technology icons. |
| Casual / `mem-2` | [`Memory2.tsx`](../src/components/sequences/Casual/Memory2.tsx) | Editorial-style blog index and reader with tag filtering. Posts currently live in `MOCK_POSTS` in the component. |
| Gamer / `mem-3` | [`Memory3.tsx`](../src/components/sequences/Gamer/Memory3.tsx) | Assassin's Creed lineage, metadata, timeline, keyboard/pointer selection, and optimized image slices. |

The other twelve persona/memory combinations are intentional metadata-backed placeholders until a matching sequence file is added. Current labels are in [`src/data/memories.json`](../src/data/memories.json); do not infer availability from that file alone.

### Sequence-specific data and rendering

- **Professional Bio and Education:** Content is currently defined in the sequence modules; persona accent colors come from `personas.json`.
- **Projects:** `Memory4` loads non-fork public repositories, filters and prioritizes selected projects, then requests per-repository language weights. The view handles loading, error, and empty states. Repository, palette, and language results use best-effort `sessionStorage` caches.
- **Skills:** `skills.json` supplies category and skill names. `resolveSkillIcon` applies explicit overrides and aliases, searches/probes external icon sources with a timeout, memoizes work, and falls back to initials when no icon resolves.
- **Assassin lineage:** `assassins.json` is the metadata source; matching image files under `src/assets/assassins/` are discovered with a Vite glob. Up to three images are prepared concurrently, resized and encoded as WebP through `OffscreenCanvas` or a DOM canvas, and exposed through temporary object URLs that are revoked during cleanup. Keep the concurrency limit and object-URL cleanup behavior when changing this pipeline. If the source collection grows significantly, compare the current client-side conversion with pre-generated responsive derivatives; do not assume that source-resolution images should be sent to every visitor.

## Data, assets, and styling

### Static data contracts

| File | Contract |
|---|---|
| [`src/data/personas.json`](../src/data/personas.json) | Persona order, display names, accent colors, and portrait paths. |
| [`src/data/memories.json`](../src/data/memories.json) | Six stable memory IDs and display titles per persona. |
| [`src/data/skills.json`](../src/data/skills.json) | Categories and skills rendered by the Professional Skills sequence. |
| [`src/data/assassins.json`](../src/data/assassins.json) | Chronological-lineage records consumed by Gamer `mem-3`. |
| [`src/types.ts`](../src/types.ts) | TypeScript unions for lifecycle, persona IDs, and memory IDs. |

JSON is imported directly into the frontend and bundled by Vite. Treat IDs and case-sensitive sequence paths as shared interfaces: a rename may require updating TypeScript unions, JSON keys, component paths, and lookups together.

### Asset and icon conventions

- Persona portraits, the Animus mark, Assassin images, and profile logos live under `src/assets/`; Vite resolves imported assets into the production bundle.
- Subsystem icon assets are [`Animus.svg`](../src/assets/icons/Animus.svg), [`Helix.svg`](../src/assets/icons/Helix.svg), [`Shifter.svg`](../src/assets/icons/Shifter.svg), and [`Pigeon.svg`](../src/assets/icons/Pigeon.svg).
- The Helix, Shifter, and Pigeon toggles render their SVG asset in an `<img>` element. The Pigeon trace itself is a separate inline SVG layered over its button.
- **Subsystem icon color convention:** these four HUD marks should render as white monochrome artwork against the dark interface. For the source SVGs, change the intended black `fill` and `stroke` paint values to white while preserving transparency, `viewBox`, path geometry, and any non-black accent colors. Do not use a CSS inversion filter as the permanent fix: it changes every color in the asset and can produce unexpected results if an icon later gains colored details.
- Because an SVG loaded through `<img>` is an external image document, the parent button's CSS `color` does not flow into SVG `currentColor`. Use explicit white paint in these four source SVGs, or switch to an inline/component-based SVG approach if runtime theming is required.
- Other inline SVG uses are authored close to the feature that owns them (for example, the Helix strands, education crest, map marker, and project blueprint). There is no central SVG component registry.
- Keep imported SVGs decorative (`alt=""`, `aria-hidden`) when the surrounding button already has an accessible name; otherwise supply meaningful alternative text.

### CSS and animation

[`src/index.css`](../src/index.css) imports Tailwind CSS v4 and defines the shared theme tokens, custom utilities, and keyframes. Components style their UI with Tailwind utilities in TSX; persona accents and sequence-specific colors are passed through CSS custom properties such as `--accent`, rather than separate component stylesheets.

Motion, imported from `motion/react`, provides screen transitions and component-level animation. CSS transitions and keyframes handle local effects. Canvas 2D draws the normal loading particle field and resamples lineage images in the Gamer sequence. Prefer transform/opacity for large transitions, clean up animation frames and timers in effects, and respect `prefers-reduced-motion` for nonessential motion.

## Keyboard, pointer, and accessibility behavior

Several subsystems listen on `window`, so input ownership is part of the architecture:

| Input | Owner / behavior |
|---|---|
| `F11` | Fullscreen gate polls briefly after the key event and verifies the fullscreen state. |
| `←` / `→` / `Enter` | Persona selection navigation/confirmation; The Asssassin lineage also uses mouse clicks while its sequence is active. |
| `H` | Helix toggle, ignored while Shifter is active or focus is in an editable control. |
| `Shift` | Shifter hold-to-open and release-to-commit. |
| `P` / `Esc` | Pigeon open/close, except while another subsystem owns the interaction. |

The lineage component registers capture-phase keyboard handlers while mounted to keep its hold-to-inspect interaction from triggering HUD shortcuts. When adding another global shortcut, guard against repeated/modifier keys and editable targets, coordinate with `isShifterActive`, and remove listeners during cleanup.

Use semantic buttons for actions, accessible labels for icon-only controls, live/status regions for changing feedback, and reduced-motion alternatives. Existing memory pages selectively implement these patterns; preserve them when extending a sequence.

## Build, checks, and deployment

The project is a Vite + React + TypeScript frontend. Key commands in [`package.json`](../package.json):

| Command | Purpose |
|---|---|
| `npm run build` | Run TypeScript project builds, then produce the Vite production build. |
| `npm run typecheck` | Run the TypeScript project check without emitting. |
| `npm run lint` | Run ESLint over the repository. |
| `npm run preview` | Serve the built Vite output locally. |
| `npm run dev` | Start the Vite development server. |

There is no test script currently defined in `package.json`.

[`deploy.yml`](../.github/workflows/deploy.yml) runs on any Git tag push. It installs the Vercel CLI, pulls production environment information, builds production artifacts, then deploys those prebuilt artifacts. The workflow requires the `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, and `VERCEL_TOKEN` GitHub secrets. [`vercel.json`](../vercel.json) disables Vercel's automatic Git deployment so the tag workflow is the deployment path.

## Change recipes

### Add an implementation for an existing memory slot

1. Confirm the persona key and memory ID in `src/data/memories.json`.
2. Add `src/components/sequences/<Persona>/Memory<N>.tsx` using the exact case and the number represented by the slot ID (for example, `mem-4` maps to `Memory4.tsx`).
3. Run `npm run typecheck`, `npm run lint`, and `npm run build`.
4. Verify the Helix node becomes available and that the view renders for the correct persona.

No separate sequence registry update is needed: the eager Vite glob discovers matching files. The metadata entry controls the node's visible title; the file path controls whether it is implemented.

### Add a persona or change a memory contract

Update the relevant type union in `src/types.ts`, persona order/configuration in `personas.json`, memory entries in `memories.json`, image assets/paths, and any persona-specific accent handling. Then verify `SelectPersona`, `Shifter`, `Helix`, and every sequence lookup; these all rely on the same IDs and configuration.

### Add or change an external integration

Keep network logic in the owning service/module, define the loading/error/empty or unconfirmed states at the UI boundary, honor abort/cleanup where applicable, and document any required `VITE_*` public configuration. Do not move private credentials into frontend environment variables.