# Amanuel Gebrie Tamir — Portfolio

A responsive personal portfolio built with React, Vite, Framer Motion, and Lucide icons.
Visitors can choose a light or dark appearance and a pink, violet, or blue accent. The preference is saved in local storage.
The background glow and subtle grid animate gently; system reduced-motion preferences disable those animations.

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

The CV and source-code links remain placeholders until those files and repository URLs are supplied.
