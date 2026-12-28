# LokeshVerse

Lokesh Hazra’s original playable voxel world. Press Start to collect energy or skip the game to visit the portfolio. The intro, Villager, Structures, Trophy Chamber and Inventory remain accessible without WebGL. Open RoboPulse under Structures for the interactive sensor demo and rotatable arm. The original WASD controls work alongside touch arrows. Ctrl/Command + K opens quick travel once inside the portfolio.

## Development

Use Node 22.18 or newer. Install with `npm ci`, then run `npm run dev`. Check with `npx tsc --noEmit`, `node --test tests/*.test.mjs` and `npm run build`. TanStack generates nine pages under `dist/client`. Keep the Vercel output directory and the existing environment settings. Route lists live in vite.config.ts and public/sitemap.xml. Update the site URL in work.ts, robots.txt and sitemap.xml when changing domains.

## Data and services

- Case studies and notes live in src/components/lab/work.ts. The project grid, skill links and guide use catalog.ts in the same directory. The AiSOME page uses handwritten examples to explain the three labels. The certificate index is in HallOfKnowledge.tsx.
- Recorded sensor values in events.json are six selected events from [Robot Execution Failures, UCI](https://archive.ics.uci.edu/dataset/138/robot+execution+failures), LP1, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Saved validation predictions, scores and dashboard screenshots come from [RoboPulse](https://github.com/Lokesh-069/RoboPulse). The replay shows a fixed held-out result for each complete event. No model runs in the browser.
- Public GitHub activity falls back to a profile link. The contact form uses the dedicated LokeshVerse contact template in the portfolio owner’s EmailJS account. To override it, set all three VITE_EMAILJS variables from .env.example and rebuild. Leave all three unset to use the defaults. A partial configuration enables manual email only. Never include a private key in browser settings.
- The EmailJS template sets a fixed destination of lokeshhazraiem28@gmail.com, with `{{reply_to}}` for replies. It receives `from_name`, `from_email`, `subject` and `message`. Allow your deployment domain in EmailJS if origin restrictions are enabled. The form clears only on provider acknowledgement. A failed or uncertain request keeps a draft in the form and offers manual email and copy actions.
- The guide ranks local project passages and links to sources. Optional AI summaries require a Vercel server function and an operator-configured HTTPS chat-completions endpoint. Only enable VITE_ENABLE_GUIDE_API=true after setting GUIDE_ENDPOINT, GUIDE_MODEL and GUIDE_API_KEY on the server. Keep the key private. The function limits requests per instance. Set a provider budget and a deployment-wide rate limit before enabling. With the default settings, questions stay on the device.
- Fonts are self-hosted with licences in public/fonts.
