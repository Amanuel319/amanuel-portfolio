# Amanuel Gebrie Tamir — Portfolio

A responsive personal portfolio built with React, Vite, Framer Motion, and Lucide icons.
Visitors can choose a light or dark appearance and a pink, violet, or blue accent. The preference is saved in local storage.
Its ambient burgundy orbs, flowing light waves, drifting beams, floating particles, cursor parallax, and card lighting add subtle continuous motion; system reduced-motion preferences disable the motion.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`.

## Personalize

- Update name, emails, phone, social links, project descriptions, and project technologies in `src/data/portfolio.js`.
- Add each project's `githubUrl` when source repositories are ready; deployed demos are already linked.
- Add a CV file and set `cvUrl` in `src/data/portfolio.js` to enable the download buttons.
- Replace `public/images/amanuel-profile.jpg` to update the hero portrait.
- The contact form opens the visitor's email application addressed to both emails in `src/data/portfolio.js`.
- Live project thumbnails are rendered by the external thum.io screenshot service from each project's `liveUrl`; custom previews remain as a fallback if a screenshot cannot load.
- Appearance preferences are available in the centered navigation and persist for returning visitors.
- Customize ambient motion in `src/components/AnimatedBackground.jsx`: add or remove entries in the `particles` array to change particle density and adjust each `duration` to change its float speed. Mouse interaction is limited to fine pointers.
- Tune orb, wave, and beam colors, glow intensity, and movement speed in the ambient background rules near the end of `src/index.css`. Longer keyframe durations make motion slower; the spotlight and selected glows use the active `--accent-rgb` theme color.

The CV and source-code links remain placeholders until those files and repository URLs are supplied.
