---
applyTo: "src/components/sequences/**/*.tsx"
---

# Memory Sequence Component Guidelines

## Naming & Registration
- Place sequence components at `src/components/sequences/<Persona>/Memory<N>.tsx` (`Casual`, `Gamer`, or `Professional`) matching the slot definitions in `src/data/memories.json`.
- Export a default function named `<Persona>Memory<N>` (for example, `export default function GamerMemory3()`) so `Helix.tsx`'s `import.meta.glob` resolves the module dynamically.

## Layout & HUD Clearance
- Fill the viewport (`h-dvh w-screen` or `h-full w-full overflow-hidden`) with `select-none` so sequence interactions never trigger accidental text selection.
- Keep interactive controls and primary metadata clear of the fixed bottom HUD bar (`Helix`, `Shifter`, `Pigeon`) and top-right fullscreen/audio controls across desktop and `< 800px` mobile viewports.

## Theme, Motion & Performance
- Pull the persona accent color from `usePersona()` and `src/data/personas.json`, applying it via `--accent`.
- Wrap entrance and clip-path/transform transitions with `useReducedMotion()` fallbacks.
- Prefer GPU-composited transforms (`translate3d`, `scale`, `opacity`, `clipPath`) and `decoding="async"` on images; avoid animating multi-layer `box-shadow` or running per-item `useEffect` fetch loops.