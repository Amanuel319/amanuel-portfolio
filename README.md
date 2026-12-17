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

## Portfolio AI assistant

The chat widget uses the Vercel Serverless Function in `api/chat.js` and Google's official `@google/genai` SDK. Vercel detects and deploys this function alongside the Vite site. Configure `GEMINI_API_KEY` and `GEMINI_MODEL` as server-side environment variables in Vercel; neither should use a `VITE_` prefix.

The Vercel deployment serves the function at `/api/chat` by default. Vercel-hosted frontend requests use that same-origin path. To use the Vercel endpoint from the Render-hosted frontend, set `VITE_AI_API_URL` in Render's build environment to the full Vercel URL, for example `https://your-portfolio.vercel.app/api/chat`. Set `ALLOWED_ORIGINS` in Vercel to both comma-separated frontend origins, for example `https://your-portfolio.vercel.app,https://your-portfolio.onrender.com`; by default, Vercel deployment origins are allowed and other cross-origin sites are not. The API also limits each message to 1,200 characters, chat history to 12 messages, request bodies to 12 KB, provider requests to 8 seconds, and applies a best-effort per-instance rate limit of 12 requests per minute.

In Vercel project settings, add `GEMINI_API_KEY` (from Google AI Studio) and `GEMINI_MODEL` (the Gemini model ID enabled for your API key), plus `ALLOWED_ORIGINS` with the deployed Vercel and Render frontend origins. Redeploy after setting these values. In Render's frontend build environment, set only `VITE_AI_API_URL` to the Vercel function URL; keep the Gemini key exclusively on the Vercel server.

Run the API handler tests with `node --test api/chat.test.js`.

## Contact form email

The contact form submits directly to the Vercel function at `/api/contact`, which sends the message with Resend. In Vercel project settings, configure `RESEND_API_KEY` (server-side Resend API key), `CONTACT_TO` (`amanigebre5@gmail.com`), and `CONTACT_FROM` (a sender address verified with Resend). Keep all three out of frontend `VITE_` variables and redeploy after setting them. The endpoint validates and HTML-escapes form content, limits the request and field sizes, and applies a best-effort per-function-instance limit of five valid submissions per client IP per ten minutes. Requests without a verifiable client IP are not grouped under a shared proxy address.

Run the contact endpoint tests with `node --test api/contact.test.js`. The form sends over the site connection and does not open the visitor's email application.

## Personalize

- Update name, emails, phone, social links, project descriptions, and project technologies in `src/data/portfolio.js`.
- Add each project's `githubUrl` when source repositories are ready; deployed demos are already linked.
- Add a CV file and set `cvUrl` in `src/data/portfolio.js` to enable the download buttons.
- Replace `public/images/amanuel-profile.jpg` to update the hero portrait.
- Live project thumbnails are rendered by the external thum.io screenshot service from each project's `liveUrl`; custom previews remain as a fallback if a screenshot cannot load.
- Appearance preferences are available in the centered navigation and persist for returning visitors.
- Customize ambient motion in `src/components/AnimatedBackground.jsx`: add or remove entries in the `particles` array to change particle density and adjust each `duration` to change its float speed. Mouse interaction is limited to fine pointers.
- Tune orb, wave, and beam colors, glow intensity, and movement speed in the ambient background rules near the end of `src/index.css`. Longer keyframe durations make motion slower; the spotlight and selected glows use the active `--accent-rgb` theme color.

The CV and source-code links remain placeholders until those files and repository URLs are supplied.
