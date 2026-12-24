# Laurel House Virtual Experience

The goal is a public URL where visitors can open and navigate a 3D walkthrough of Laurel House. This repository currently contains a static landing page and the project handoff. The walkthrough depends on access to the RunPod GPU pod and inspection of the source project.

## Repository layout

- `public/` contains the files served by Vercel.
- `vercel.json` points Vercel at the static site.
- [RunPod and deployment handoff](docs/handoff.md) covers access, open decisions, and verification.

Open `public/index.html` locally to see the scaffold. It has no package installation or build step.
