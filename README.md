<div align="center">
  <img src="./public/logo.webp" width="160" alt="Project Animus logo" />
  <h1>PROJECT ANIMUS</h1>
  <p>
      <img src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FHeX-ecutioner%2Fproject-animus%2Fmain%2Fpackage.json&query=%24.version&label=version&color=00640f&style=for-the-badge" alt="Version" />
      <img src="https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FHeX-ecutioner%2Fproject-animus%2Fmain%2Fpackage.json&query=%24.codename&label=codename&color=00579a&style=for-the-badge" alt="Codename" />
      <img src="https://img.shields.io/badge/license-MIT-ff6100?style=for-the-badge" alt="License" />
  </p>

  <p>
    <a href="#️-get-started">Get started</a> ·
    <a href="#-deployment">Deployment</a> ·
    <a href="./screenshots/">Screenshots</a> ·
    <a href="./docs/ARCHITECTURE.md">Architecture</a>
  </p>
</div>

## 🧭 The Experience

***Project Animus*** is a cinematic personal portfolio reimagined as an interactive genetic-memory interface inspired by ***Assassin's Creed*** and ***Grand Theft Auto V***. Instead of a traditional scrolling page, it lets visitors switch between three distinct subject archetypes and explore their memories through an animated HUD.

## ✨ Core Systems

| System | Icon | Function |
|---|---|---|
| **Animus Subsystem** | <img src="./src/assets/icons/Animus.svg" width="36" style="filter: invert(1)" alt="Animus" /> | Fullscreen initialization, animated synchronization, and persona selector. |
| **Helix** `[H]` | <img src="./src/assets/icons/Helix.svg" width="36" style="filter: invert(1)" alt="Helix" /> | Browse six memory slots per persona and see which sequences are ready to explore. |
| **Shifter** `(Hold) [Shift]` | <img src="./src/assets/icons/Shifter.svg" width="36" style="filter: invert(1)" alt="Shifter" /> | Open a radial archetype switcher without leaving the main experience.  |
| **Pigeon** `[P]` | <img src="./src/assets/icons/Pigeon.svg" width="36" style="filter: invert(1)" alt="Pigeon" /> | Send a message through a themed contact form with validation and delivery feedback. |

*Persona accents carry through the selector, memory navigation, and HUD controls.*
## 🧰 Tech Stack Used

<table align="center">
  <tr>
    <td align="center" width="12.5%"><img src="https://api.iconify.design/catppuccin/typescript-react.svg" alt="React" height="44" /><br /><b>React</b></td>
    <td align="center" width="12.5%"><img src="https://api.iconify.design/devicon/typescript.svg" alt="TypeScript" height="44" /><br /><b>TypeScript</b></td>
    <td align="center" width="12.5%"><img src="https://api.iconify.design/thesvg-color/vite.svg" alt="Vite" height="44" /><br /><b>Vite</b></td>
    <td align="center" width="12.5%"><img src="https://api.iconify.design/devicon/tailwindcss.svg" alt="Tailwind CSS" height="44" /><br /><b>Tailwind CSS</b></td>
    <td align="center" width="12.5%"><img src="https://api.iconify.design/devicon/motion.svg" alt="Motion" height="44" /><br /><b>Motion</b></td>
    <td align="center" width="12.5%"><img src="https://api.iconify.design/devicon/emailjs.svg" alt="EmailJS" height="44" /><br /><b>EmailJS</b></td>
    <td align="center" width="12.5%"><img src="https://api.iconify.design/devicon/vercel.svg" alt="Vercel" height="44" /><br /><b>Vercel</b></td>
    <td align="center" width="12.5%"><img src="https://api.iconify.design/logos/github-actions.svg" alt="GitHub Actions" height="44" /><br /><b>GitHub Actions</b></td>
  </tr>
</table>

- **React + TypeScript** — Single-page architecture with strictly typed memory interfaces.
- **Vite** — Fast HMR development, asset bundling, and optimized production builds.
- **Tailwind CSS v4** — Utility-first layout engine and dynamic theme token system.
- **Motion** — Choreographed transitions and tactile interaction feedback.
- **EmailJS** — Client-side contact form delivery without a backend server.
- **Vercel** — Automated preview deployments and edge hosting.
- **GitHub Actions** — Continuous integration and automated build pipelines.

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

Every archetype has six indexed memory slots. Implemented sequences open as interactive portfolio sections.

| Archetype | Available memories |
|---|---|
| 🧑‍💻 **Professional** | Bio · Education · Projects · Skills |
| 🎨 **Casual** | Personal Blog |
| 🎮 **Gamer** | Assassin's Creed |

**6 of 18 memory sequences are implemented.** The current set includes:

- **Professional:** Biography, academic archive, GitHub project vault, and an interactive skills board.
- **Casual:** Mock editorial posts with tag filtering and a focused reading view.
- **Gamer:** An 18-character Assassin's Creed chronology with image-slice selection, character details, and an era timeline.

## 🎛️ Controls

| Input | Action |
|---|---|
| `F11` or click | Enter fullscreen to begin |
| `←` / `→` | Browse personas or move through lineage entries |
| `Enter` | Confirm a persona or interact with the active sequence |
| `H` | Toggle the Helix memory navigator |
| (Hold) `Shift`, point to a persona, release | Open the Shifter and switch archetypes |
| `P` | Open the Pigeon contact form |
| `Esc` | Close an active dialog or selector |


## 🛠️ Get started

### Requirements

- **Node.js** `^20.19.0` or `>=22.12.0`
- npm (included with Node.js)
- **Tailwind CSS v4** `^4.2.2`
- **Motion** `^15.0.1`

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

⚠️ These `VITE_*` values are included in browser code. Use only EmailJS's designated public key here; never put private credentials in frontend environment variables. Restart the Vite server after changing environment values.

## 🧪 Development commands

| Command | Purpose |
|---|---|
| `npm run typecheck` | Check TypeScript without emitting build output. |
| `npm run lint` | Run ESLint. |
| `npm run build` | TypeScript project build followed by the Vite production build. |
| `npm run preview` | Preview the production build locally. |
| `npm run dev` | Start the local Vite development server. |

## 🚀 Deployment

Production releases are deployed to Vercel by [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml). Git-based deployments are disabled in [`vercel.json`](./vercel.json), so production deployments are controlled by this workflow.

### One-time setup

1. Create a Vercel project for this repository.
2. Link a local checkout to that project with the Vercel CLI (`vercel link`). Add the `orgId` and `projectId` from `.vercel/project.json` as GitHub repository **Actions secrets** named `VERCEL_ORG_ID` and `VERCEL_PROJECT_ID`.
3. Create a Vercel access token and add it as the `VERCEL_TOKEN` GitHub repository **Actions secret**.

⚠️ Keep the token private; do not commit it or add it to frontend environment variables. The workflow needs all three secrets to authenticate and deploy.

### Publish a production deployment

The workflow runs whenever a tag is pushed. Use a version tag for releases:

```bash
git tag vx.y.z
git push origin vx.y.z
```

The workflow pulls the production Vercel settings, builds production artifacts, then deploys those prebuilt artifacts. Check the run under the repository's **Actions** tab; the deployment is ready when the workflow completes successfully. Since the trigger matches any tag, only push tags when you intend to start a deployment.

## ⚠️ Current scope

- Twelve memory slots are still placeholders; Helix identifies them as unavailable.
- The Casual blog currently uses mock posts.
- The resume action in the Professional Bio is intentionally disabled.

## ⚖️ License

This project is distributed under the [MIT License](./LICENSE).

<div align="center"><sub>Built with curiosity, code, and lots of care. ♥️</sub></div>