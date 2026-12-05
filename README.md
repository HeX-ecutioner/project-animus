<div align="center">
  <img src="./public/logo.webp" width="160" alt="Project Animus logo" />

  <h1>PROJECT ANIMUS</h1>
  <p><strong>A personal portfolio, reimagined as an interactive genetic-memory system. <br> Choose an archetype. Explore its memories. Follow the Helix.</strong></p>

  <p>
    <a href="./package.json">
      <img src="https://img.shields.io/badge/version-1.0.0-8b5cf6?style=for-the-badge" alt="Version 1.0.0" />
    </a>
    <a href="./package.json">
      <img src="https://img.shields.io/badge/codename-Whiteroom-06b6d4?style=for-the-badge" alt="Codename Whiteroom" />
    </a>
  </p>

  <p>
    <a href="#screenshots">Screenshots</a> ·
    <a href="#experience-the-memories">Explore</a> ·
    <a href="#get-started">Get started</a> ·
    <a href="./docs/ARCHITECTURE.md">Architecture</a>
  </p>
</div>

---

## 🧭 The experience

Project Animus is a cinematic, keyboard-friendly portfolio inspired by the memory interface of *Assassin's Creed* and the character switching of *Grand Theft Auto V*. Instead of presenting one long page, it lets you choose between three subject archetypes and explore their memories through an animated HUD.

### ✨ Core systems

| System | Icon | What it does |
|---|---|---|
| **Animus subsystem** | <img src="./src/assets/icons/Animus.svg" width="36" style="filter: invert(1)" alt="Animus mark" /> | Fullscreen initialization, animated synchronization, and persona selector. |
| **Helix** | <img src="./src/assets/icons/Helix.svg" width="36" style="filter: invert(1)" alt="Helix icon" /> | Browse six memory slots per persona and see which sequences are ready to explore. `[H]` |
| **Shifter** | <img src="./src/assets/icons/Shifter.svg" width="36" style="filter: invert(1)" alt="Shifter icon" /> | Open a radial archetype switcher without leaving the main experience. `[Shift] (Hold)` |
| **Pigeon** | <img src="./src/assets/icons/Pigeon.svg" width="36" style="filter: invert(1)" alt="Pigeon icon" /> | Send a message through a themed contact form with validation and delivery feedback. `[P]` |

The interface combines custom SVG icon assets, inline SVG HUD graphics, canvas effects, CSS, and Framer Motion transitions. Persona accents carry through the selector, memory navigation, and HUD controls.

## 📸 Screenshots

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./screenshots/1.png" alt="Animus boot screen with synchronization progress and particle network" width="100%" />
      <sub><b>01 · Loading screen</b></sub>
    </td>
    <td width="50%" align="center">
      <img src="./screenshots/2.png" alt="Persona selector with the Professional archetype selected and Casual preview open" width="100%" />
      <sub><b>02 · Choose your archetype</b></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./screenshots/3.png" alt="Persona selected and memories are being synchronized" width="100%" />
      <br />
      <sub><b>03 · Archetype construction confirmation</b></sub>
    </td>
    <td width="50%" align="center">
      <img src="./screenshots/4.png" alt="Professional biography memory with profile details and Helix HUD" width="100%" />
      <sub><b>04 · Professional — Bio</b></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./screenshots/5.png" alt="Casual persona personal blog with tag filters and memory navigation" width="100%" />
      <sub><b>05 · Casual — Personal Blog</b></sub>
    </td>
    <td width="50%" align="center">
      <img src="./screenshots/6.png" alt="Shifter radial HUD over an unavailable memory placeholder" width="100%" />
      <sub><b>06 · Gamer — Assassin's Creed</b></sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./screenshots/7.png" alt="Pigeon contact dialog with message fields and dispatch button" width="100%" />
      <sub><b>07 · Shifter and memory fallback</b></sub>
    </td>
    <td width="50%" align="center">
    <img src="./screenshots/8.png" alt="Assassin's Creed chronological lineage memory with animated character slices" width="100%" />
      <br />
      <sub><b>08 · Pigeon communication relay</b></sub>
    </td>
  </tr>
</table>

## 🧠 Experience the memories

Every archetype has six indexed memory slots. Implemented sequences open as interactive portfolio sections; unfinished slots remain visible as clearly labeled placeholders.

| Archetype | Available memories |
|---|---|
| 🧑‍💻 **Professional** | Bio · Education · Projects · Skills |
| 🎨 **Casual** | Personal Blog |
| 🎮 **Gamer** | Assassin's Creed lineage |

**6 of 18 memory sequences are implemented.** The current set includes:

- **Professional:** biography, academic archive, GitHub project vault, and an interactive skills board.
- **Casual:** mock editorial posts with tag filtering and a focused reading view.
- **Gamer:** an 18-character Assassin's Creed chronology with image-slice selection, character details, and an era timeline.

## 🎛️ Controls

| Input | Action |
|---|---|
| `F11` or click | Enter fullscreen to begin |
| `←` / `→` | Browse personas or move through lineage entries |
| `Enter` / `Space` | Confirm a persona or interact with the active sequence |
| `H` | Toggle the Helix memory navigator |
| Hold `Shift`, point to a persona, release | Open the Shifter and switch archetypes |
| `P` | Open the Pigeon contact form |
| `Esc` | Close an active dialog or selector |

The Assassin's Creed lineage also supports click-and-hold or arrow-key browsing. Individual memory views may provide their own controls; their on-screen hints take precedence.

## 🛠️ Get started

### Requirements

- **Node.js** `^20.19.0` or `>=22.12.0`
- npm (included with Node.js)

### Run locally

```bash
git clone https://github.com/HeX-ecutioner/project-animus.git
cd project-animus
npm ci
npm run dev
```

Open the local URL printed by Vite. To create and inspect a production build:

```bash
npm run build
npm run preview
```

### Configure Pigeon delivery

The portfolio and contact interface run without EmailJS configuration. To enable message delivery, copy `.env.example` to `.env.local` and add the public client values from your EmailJS dashboard:

```dotenv
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key
```

These `VITE_*` values are included in browser code. Use only EmailJS's designated public key here; never put private credentials in frontend environment variables. Restart the Vite server after changing environment values.

## 🧰 Built with

<table align="center">
  <tr>
    <td align="center" width="16%"><img src="https://api.iconify.design/devicon/react.svg" alt="React logo" height="44" /><br /><b>React</b></td>
    <td align="center" width="16%"><img src="https://api.iconify.design/devicon/typescript.svg" alt="TypeScript logo" height="44" /><br /><b>TypeScript</b></td>
    <td align="center" width="16%"><img src="https://api.iconify.design/devicon/vite.svg" alt="Vite logo" height="44" /><br /><b>Vite</b></td>
    <td align="center" width="16%"><img src="https://api.iconify.design/devicon/tailwindcss.svg" alt="Tailwind CSS logo" height="44" /><br /><b>Tailwind CSS</b></td>
    <td align="center" width="16%"><img src="https://api.iconify.design/logos/framer.svg" alt="Framer logo" height="44" /><br /><b>Framer Motion</b></td>
    <td align="center" width="16%"><img src="https://api.iconify.design/devicon/emailjs.svg" alt="EmailJS logo" height="44" /><br /><b>EmailJS</b></td>
  </tr>
</table>

- **React + TypeScript** for the single-page application and typed memory interfaces.
- **Vite** for development, asset processing, and production builds.
- **Tailwind CSS v4 + component stylesheets** for layout and visual systems.
- **Framer Motion** for cinematic transitions and interaction feedback.
- **Canvas 2D and SVG** for particle fields, game boards, diagrams, and HUD details.
- **GitHub REST API, Iconify, and SVG icon sources** for live project and technology details.
- **EmailJS** for optional client-side contact delivery.

## 🧪 Development commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start the local Vite development server. |
| `npm run typecheck` | Check TypeScript without emitting build output. |
| `npm run lint` | Run ESLint. |
| `npm run build` | TypeScript project build followed by the Vite production build. |
| `npm run preview` | Preview the production build locally. |

There is no automated test script configured yet.

## 🚀 Deployment

Production releases are deployed to Vercel by [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml). Git-based deployments are disabled in [`vercel.json`](./vercel.json), so production deployments are controlled by this workflow.

### One-time setup

1. Create a Vercel project for this repository.
2. Link a local checkout to that project with the Vercel CLI (`vercel link`). Add the `orgId` and `projectId` from `.vercel/project.json` as GitHub repository **Actions secrets** named `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`.
3. Create a Vercel access token and add it as the `VERCEL_TOKEN` GitHub repository **Actions secret**.

Keep the token private; do not commit it or add it to frontend environment variables. The workflow needs all three secrets to authenticate and deploy.

### Publish a production deployment

The workflow runs whenever a tag is pushed. Use a version tag for releases:

```bash
git tag vx.y.z
git push origin vx.y.z
```

The workflow pulls the production Vercel settings, builds production artifacts, then deploys those prebuilt artifacts. Check the run under the repository's **Actions** tab; the deployment is ready when the workflow completes successfully. Since the trigger matches any tag, only push tags when you intend to start a deployment.

## 🗺️ Project map

```yml
src/
├── App.tsx                 # Lifecycle orchestration and top-level screen selection
├── context.tsx             # Animus lifecycle and persona/memory shared state
├── types.ts                # Lifecycle, persona, and memory ID contracts
├── components/
│   ├── Loading.tsx         # Normal boot and randomized secret-boot entry
│   ├── SelectPersona.tsx   # Archetype selection and synchronization
│   ├── Helix.tsx           # Memory navigator and sequence resolver
│   ├── Shifter.tsx         # In-session persona switching
│   ├── Pigeon.tsx          # Contact form and EmailJS integration
│   ├── sequences/          # Persona-specific memory experiences
│   └── secrets/            # Secret loading and experimental easter eggs
├── data/                   # Persona, memory, skills, and lineage metadata
├── services/               # GitHub data and technology-icon resolution
├── assets/                 # SVG icons, portraits, logos, and lineage artwork
└── utils/                  # Fullscreen initialization gate
```

See **[Architecture](./docs/ARCHITECTURE.md)** for the lifecycle diagram, component boundaries, data contracts, integration behavior, keyboard ownership, and instructions for adding a memory sequence. Browse **[CHANGELOG](./CHANGELOG.md)** for release history.

## ⚠️ Current scope

- Twelve memory slots are still placeholders; Helix identifies them as unavailable.
- The Casual blog currently uses mock posts.
- The resume action in the Professional Bio is intentionally disabled.
- `HiddenGames` and `RandomCursor` exist as experimental components but are not mounted by the active app shell.

## 📄 License

This project is distributed under the [MIT License](./LICENSE).

<div align="center"><sub>Built with curiosity, code, and lots of care. ♥️</sub></div>