# Project Animus — Copilot Instructions

## Architecture & Source of Truth
- Read `docs/ARCHITECTURE.md` before modifying routing, HUD state, or data schemas.
- Static React 19 + TypeScript + Vite SPA with no backend; external integrations are client-side only (`src/services/github.ts`, `src/services/skillicons.ts`, EmailJS `send-form` in `src/components/Pigeon.tsx`).
- Core data lives in `src/data/` (`personas.json`, `memories.json`, `assassins.json`, `skills.json`). Keep types strict in `src/types.ts` and component files (`npm run build` must pass with zero TypeScript errors).

## Styling & Motion
- Use Tailwind CSS v4 syntax (`border-(--accent)`, `text-(--accent)`, `color-mix(in srgb, var(--accent) ...)`) and the custom font classes defined in `src/index.css` (`font-ui-mono`, `font-ac-hud`, `font-ac-display`, `font-ac-serif`, `font-vault-hud`, `font-vault-mono`, `font-board-title`). Do not introduce Bootstrap or external UI component libraries.
- Import animations exclusively from `motion/react` (`motion`, `AnimatePresence`, `useReducedMotion`)—never `framer-motion`. Always honor `useReducedMotion()`.
- Inject the active persona accent via inline CSS custom property (`style={{ '--accent': accent } as CSSProperties}`) resolved from `usePersona()` (`src/context.tsx`) and `src/data/personas.json`.

## Keyboard & HUD Isolation
- Global HUD shortcuts are `H` (Helix), `P` (Pigeon), and `Shift` hold (Shifter).
- Any modal, game, or interactive sequence with keyboard handlers must ignore `e.repeat` and editable targets (`INPUT`, `TEXTAREA`, `SELECT`, `[contenteditable="true"]`), respect `isShifterActive`, and call `e.stopImmediatePropagation()` in capture phase when overriding `H`, `P`, or `Shift`.

## Assets, Docs & Deployment
- Serve pre-optimized static media from `public/` via root-relative paths (`/assassins/*.webp`, `/icons/*.svg`). Never re-encode pre-compressed `.webp` assets at runtime with `<canvas>`.
- Do not modify `src/assets/icons/*.svg` fills in place (components apply Tailwind `invert`). Use dedicated white SVGs in `public/icons/` for `README.md` because GitHub strips `style` and `class` attributes.
- Production deploys are triggered strictly by pushing `v*` Git tags (`.github/workflows/deploy.yml`); `vercel.json` keeps branch auto-deployments disabled.