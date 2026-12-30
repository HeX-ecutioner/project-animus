# Changelog

All notable changes to **Project Animus** are documented in this file. The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [1.1.0-beta.1-meadow] - 2026-12-31

### ⚠️ This is an early beta release that contains known bugs and is not recommended for critical use. For the latest stable version, please continue using v1.0.3.

### Added
- Added Easter egg discovery support through `Bonnie`, an HUD control that appears after the first hidden feature is found.
- Added hidden Snake, Tetris, and Sokoban games, activated by typing `snake`, `tetris`, or `sokoban` and lazy-loaded for faster initial startup.
- Added a project metadata terminal activated by typing `metadata`, with Escape and backdrop controls.
- Added a randomized cursor-effects Easter egg activated by the Konami Code.
- Included `copilot-instructions.md` and `sequences.instructions.md` inside `.github` to enforce architecture, Tailwind v4, motion/react, and HUD keyboard-isolation rules.

### Changed
- Updated SVG language weights and allowed Linguist detection for Markdown files inside `.github`.

### Known Bugs
- `Bonnie` Toggle Glitch: The Konami Code for `RandomCursor` or `Sokoban` conflicts because of the `B` key.
- Easter egg features are implemented but require further polishing and refinement.

## [1.0.3-whiteroom] - 2026-12-11

### Changed
- Updated skills list in `skills.json` for accuracy and completeness.

### Fixed
- Adjusted tech icon label sizing and wrapping in `Professional/Memory5`.
- Preserved exact input field colors and typography across focus, autofill, and validation states in `Pigeon`.
- Prevented `Pigeon` from closing upon clicking outside the dialog box.
- Updated badge links in `README.md` that sync with version and codename changes.

## [1.0.2-whiteroom] - 2026-12-07

### Added
- Centralized Tailwind CSS v4 `@theme` design tokens (custom fonts, `@keyframes` animations, and `@utility` helpers including `mask-grid-radial` and `no-scrollbar`) in `src/index.css`.
- Consolidated Google Fonts loading into a single `<link>` in `index.html`.

### Changed
- Replaced `framer-motion` with `motion` 15.0.1 and migrated animation imports to `motion/react`.
- Migrated all components and memory sequences to Tailwind CSS v4 utilities.
- Updated `iconify` to version 6.0.5.
- Refreshed `Architecture`'s styling and animation details for Tailwind, Motion, and current Canvas 2D usage.
- Simplified the Skills Bulletin Board to a single `dossier` note design with a centered pin.
- Replaced the asset count fraction in `Gamer/Memory3` with a rounded percentage (0%–100%).

### Removed
- Deleted all 12 legacy component `.css` stylesheets (4,427 lines of Vanilla CSS).
- Removed several skills from `skills.json` that were unnecessary.
- Stripped `FullscreenGate` off of several unused utility classes.

### Fixed
- Added a click event handler to `Shifter`, now mouse clicks don't toggle the HUD.
- Resolved ESLint errors:
  - By avoiding state/ref writes during render and render-time randomness.
  - By clarifying intentionally ignored storage exceptions.
- Narrowed `import.meta.glob` in `SelectPersona` and `Shifter`, resolving Vite build warnings and keeping Assassin assets lazy-loaded.

### Optimized

#### Professional/Memory1
- Updated the typewriter animation to honor reduced-motion preferences without effect-driven state updates.

#### Professional/Memory5
- Made the note ordering and styling deterministic with seeded randomization.
- Eliminated pan/zoom lag by replacing the idle `requestAnimationFrame` loop with on-demand scheduling.
- Rendered `SkillChip` tooltips only on hover, and isolated note paint with `contain-[layout_style_paint]`.

#### Assets
- Compressed the files in the `archetypes` folder and `15-arno.jpg` without sacrificing quality.

## [1.0.1-whiteroom] - 2026-12-06

### Fixed
- Added visibility control to `Gamer/Memory3.css` for metadata elements, now the bottom left buttons and Helix don't obstruct the view.

### Changed
- Updated file imports to replace `.png` with `.webp` wherever necessary.
- Limited quote width in `Gamer/Memory3`.
- Updated image handling in `SelectPersona` and `Shifter` to use dynamic asset globbing.

### Removed
- Removed `@types/three` and `three` from dependencies.
- Removed unused styles from `SelectPersona.css`.

### Optimized
- Compressed most files in the `assassins` folder and reduced total size by ~60%.
- Adjusted loading screen zoom animation duration and completion timeout to refine exit pacing.

## [1.0.0-whiteroom] - 2026-12-05

Initial public release of **Project Animus** (codename: Whiteroom), a GTA V and Assassin's Creed–inspired interactive portfolio built with React, TypeScript, Vite, Tailwind CSS, and Framer Motion.

#### Build & Deployment
- GitHub Actions workflow configured to build and deploy prebuilt production artifacts to Vercel on Git tag pushes.

### Added

#### Implemented Memory Sequences (6 / 18)
- **Professional — Bio (`mem-1`):** Sequential typewriter introduction, portrait scanline frame, social profile links, current roles/focus metadata grid, and operating principles.
- **Professional — Education (`mem-2`):** Academic archive view with animated crest dial, interactive cards for B.Tech CSE (MAKAUT / BPPIMT), ISC (Class XII), and ICSE (Class X), Google Maps venue links, and coursework dossier.
- **Professional — Projects (`mem-4`):** *"Project Legacy"* horizontal drag/wheel-scrollable repository vault powered by the GitHub REST API and `github-colors`, featuring `sessionStorage` caching, featured repo prioritization, geometric blueprints, live deployment badges, and language breakdown bars.
- **Professional — Skills (`mem-5`):** Interactive pan-and-zoom *"Skills Bulletin Board"* displaying 20 technical categories as randomized pinned notes with multi-source icon resolution (Iconify, Dashboard Icons, LobeHub, Simple Icons) and `FIT` / `1:1` zoom controls.
- **Casual — Personal Blog (`mem-2`):** Editorial essay index and reader view with tag filtering (`#design`, `#web`, `#thoughts`, `#workflow`).
- **Gamer — Assassin's Creed (`mem-3`):** Interactive chronological lineage viewer covering 18 Assassin's Creed protagonists (`431 BCE`–`1918 CE`) with diagonal clip-path slice expansion, `OffscreenCanvas` WebP image optimization, keyboard scrubbing, and epoch timeline.

### Changed
- Streamlined persona definitions in `personas.json`, and standardized memory mappings in `memories.json`.
- Batched `resize` and `fullscreenchange` listeners inside `requestAnimationFrame` (`{ passive: true }`).
- Replaced interval polling with self-canceling recursive `setTimeout` checks for `F11` transitions, 
- Scoped component stylesheets to prevent global CSS collisions.
- Improved loading-screen status animation and alignment, and refined HUD styling and controls.

### Fixed
- Made the persona confirmation button interactive and kept its preview panel available while hovered.

### Optimized
- Improved `Pigeon` dialog close behavior, close controls and trace timing.
- Updated `Helix` styling and reduced-motion behavior and capped animation updates to 60 FPS.
- Simplified `SecretLoading` lifecycle and markup, added reduced-motion handling.

## [0.9.6-iota] - 2026-11-13

### Changed
- Updated the ESLint context-module override to cover the root `src/context.tsx` file.
- Corrected `Helix` navigation callback dependencies for React Compiler compatibility.
- Reset `SecretLoading` repair progress during the collapse-to-repair transition.

## [0.9.5-iota] - 2026-11-12

### Changed
- Replaced the redundant topline in `Loading` to include the current date and time as a UTC string.
- Changed the loading screen circle to be a more streamlined dot.

## [0.9.4-iota] - 2026-11-11

### Changed
- Refactored `SelectPersona` and refined the synchronzing screen to make fit the aesthetic of the project theme.
- Removed redundant temporary state and render variables from the component's code.

## [0.9.3-iota] - 2026-11-10

### Fixed
- Updated Helix styles to prevent scrollbars from appearing unnecessarily.

## [0.9.2-iota] - 2026-10-27

### Changed
- Removed the unnecessary outline for focus-visible state on button components.

## [0.9.1-iota] - 2026-10-27

### Changed
- Streamlined component structure and improved readability in multiple files.
- Improved the button tracing animation of `Pigeon`. Now it sits exactly on the button border.

## [0.9.0-iota] - 2026-10-27

### Added
- Added a new `SecretLoading` component that has a 2% chance of being loaded in place of the normal loading screen.
- Streamlined the `Loading` component and added logic to handle the `SecretLoading` component.

## [0.8.0-theta] - 2026-10-26

### Fixed
- Replaced rigid window size checks in FullscreenGate with standard Fullscreen API and CSS media queries so the prompt automatically disappears as soon as full screen is active.
- Converted the gate into a React wrapper component that automatically mounts portfolio content when full screen is detected.

### Added
- Added high-DPI monitor scaling support, browser window resize listeners, and continuous polling after pressing F11.
- Added a click handler fallback so users on Mac, mobile, or touch devices can click anywhere to enter full screen.

## [0.7.3-eta] - 2026-10-25

### Fixed
- Adjusted button spacing along the perimeter and added active Shifter state detection to prevent shortcut conflicts.
- Disabled automatic focus capture on the Name input field when opening the delivery window.

## [0.7.2-eta] - 2026-10-25

### Fixed
- Fixed Pigeon form reset behavior when selecting `DISPATCH ANOTHER`.
- Restored the `Esc` keyboard shortcut to close the Pigeon dialog.
- Consolidated duplicate CSS rules and simplified repeated form-field rendering.

## [0.7.1-eta] - 2026-10-25

### Fixed
- Corrected Pigeon HUD border-trace alignment.
- Fixed the `P` keyboard shortcut so it no longer closes the Pigeon window.
- Improved EmailJS submission timeout handling.

### Changed
- Updated the Pigeon email template to present incoming messages as letters delivered through the Animus communication system.
- Adjusted Pigeon window scaling to match the intended visual size.

### Notes
- Pigeon remains under active refinement. Further fixes may follow as additional issues are identified.

## [0.7.0-eta] - 2026-10-25

### Added
- Introduced Pigeon, a contact form with name, email, subject, and message fields, with a custom icon.
- Added EmailJS-based message delivery with validation, status feedback, timeout handling, and honeypot protection.

### Notes
- The component is heavily bugged, fixes will be released soon.

## [0.6.1-zeta] - 2026-10-11

### Changed
- Refactored `Shifter` radial layout from discrete orbit nodes to a 4-quadrant diagonal `clip-path` wheel.
- Added a dedicated Shifter control with a custom icon.
- Calibrated persona portrait transforms via CSS custom properties to cleanly frame character heads within individual sector wedges.
- Debloated React component logic and CSS stylesheet by removing dead selectors, redundant state handlers, and unneeded DOM nodes.

## [0.6.0-zeta] - 2026-10-11

### Added
- Introduced Shifter, a GTA V-inspired hold-to-select radial HUD selector for switching personas.
- Added hold `Shift` to invoke the radial selector with live archetype focus and synchronization telemetry.
- Added release `Shift` to commit archetype synchronization.
- Added automatic HUD coordination between Shifter and Helix, temporarily suppressing Helix navigation while Shifter is active and restoring previous visibility upon close.
- Added `RELEASE SHIFTER FIRST` feedback when attempting to toggle Helix (`H`) while holding Shift.
- Added reduced-motion support for instant archetype switching without synchronization delay.

## [0.5.3-epsilon] - 2026-10-11

### Added
- Added a dedicated Helix control with a custom icon.
- Added the `H` keyboard shortcut to toggle Helix navigation visibility.
- Added click-based visibility toggling as an alternative to keyboard input.

## [0.5.2-epsilon] - 2026-10-11

### Changed
- Replaced flat CSS 3D transforms (`rotateY`) with math-driven sine/cosine calculations to render volumetric, depth-layered SVG strands without paper-thin rendering artifacts.
- Added a progressive phase offset to create a domino propagation wave that initiates spin from the leftmost strand.
- Updated container background from solid grey to a frosted glass translucent style with a backdrop blur.

## [0.5.1-epsilon] - 2026-10-11

### Changed
- Updated Helix to allow navigation to all configured memory strands, regardless of implementation status.
  - Added availability indicators to distinguish implemented memories from unavailable ones.
  - Updated selection and hover feedback to reflect memory availability.
- Removed availability-based restrictions on selecting memory strands.
- Corrected Helix navigation behavior for memories that have not yet been implemented.

## [0.5.0-epsilon] - 2026-10-10

### Added
- Introduced Helix, the primary navigation interface for the main Animus experience.
- Added persona-aware navigation with interactive selection, hover, and keyboard-focus feedback.
- Added availability detection for dynamically registered modules and a fallback state for unavailable modules.

### Changed
- Integrated Helix into the main Animus lifecycle following persona selection.

### Refactored
- Simplified `App.tsx` by removing the previous placeholder screen and legacy memory navigation logic.

## [0.4.1-delta] - 2026-10-10

### Added
- Created `src/data/memories.json` to centralize memory metadata for each persona.

### Changed
- Removed memory placeholder entries from `src/data/personas.json`.
- Updated `SelectPersona.tsx` to work with the revised persona configuration structure.

## [0.4.0-delta] - 2026-10-10

### Added
- Added memory types for six memory identifiers.
- Added JSON-based configuration support for persona data.
- Enabled `resolveJsonModule` in the TypeScript configuration to support importing JSON files.

### Changed
- Updated the persona configuration structure to centralize shared persona data and simplify future maintenance.

### Refactored
- Extracted persona configuration from `SelectPersona.tsx` into `src/data/personas.json`.

## [0.3.5-gamma] - 2026-10-05

### Refactored
- Refactored `SelectPersona.tsx` and purged bloat from `SelectPersona.css`.
  - Removed over 100 lines of dead CSS rules (`.persona-card` legacy styles, unused badge classes, and obsolete layout rules).
  - Replaced the `imageFor()` switch function with a static `PERSONA_IMAGES` lookup object for archetype image assets.
  - Removed empty DOM elements and redundant inline styles from the telemetry header.
  - Consolidated responsive media queries and removed unused animation rules.

## [0.3.4-gamma] - 2026-10-05

### Changed
- Removed the secret 2% loading screen and its mechanics.
  - The secret loading experience will be added in a future update.

## [0.3.3-gamma] - 2026-10-05

### Added
- Added a GTA V + Assassin's Creed inspired favicon.

## [0.3.2-gamma] - 2026-10-04

### Changed
- Added an explicit cinematic exit animation to the normal loading screen:
  - zooms outward slightly
  - fades out
- Replaced SelectPersona’s simple opacity fade with a staged entrance:
  - uses a subtle inset reveal
  - sharpens and expands into the full screen

## [0.3.1-gamma] - 2026-10-04

### Changed
- Enhanced the SelectPersona screen with the visual treatment and updated persona presentation.
- Refined SelectPersona layout, styling, responsive behavior, and interaction details.

## [0.3.0-gamma] - 2026-10-04

### Added
- Added three new archetype assets:
  - Casual
  - Professional
  - Gamer
- Added the Animus loading screen with synchronization progress, telemetry, animated effects, and reduced-motion handling.
- Added a reusable FullscreenGate component for fullscreen initialization.
- Added the SelectPersona experience with:
  - Persona navigation and selection
  - Keyboard controls
  - Persona-specific characteristics and statistics
  - Confirmation and synchronization flow
  - Responsive Animus/GTA-inspired styling

### Changed
- Refactored the application flow to transition from loading into persona selection and then the main experience.
- Replaced the initial character image set with the new archetype assets.
- Removed outdated character images and unused SVG/image assets.
- Simplified the global stylesheet after moving screen-specific styling into component styles.

## [0.2.0-beta] - 2026-10-04

### Added
- Added the Animus loading screen with synchronization progress, telemetry, animated effects, and reduced-motion handling.
- Added the initial Animus lifecycle and persona-selection application flow.

### Changed
- Refactored the application shell to use loading state and lifecycle context.
- Simplified the global stylesheet by removing unused starter variables and styles.

## [0.1.0-alpha] - 2026-10-04

### Added
- Initialized Project Animus using Vite, React TSX, Motion, and Tailwind.
- Added the initial application shell, favicon, starter assets, and build configuration.
- Added Animus lifecycle and persona types.
- Added context providers for lifecycle state and persona management.