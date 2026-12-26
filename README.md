# Hein Htet Soe · Interactive portfolio

[Open the portfolio](https://heinhtetsoe.cc) · [Try Room 204](https://heinhtetsoe.cc/#projects) · [Play Beat Deck](https://heinhtetsoe.cc/beat-deck) · [Take a restaurant order](https://heinhtetsoe.cc/restroflow)

I built this site with Next.js and TypeScript so you can try the interactions behind my projects. Change the price of a hotel night, retry a meal charge after a lost reply, or draw a line for a pixel character to walk on.

[![Aung Naing Thu Hotel with its interactive three-night sample bill](./docs/work.png)](https://heinhtetsoe.cc/#projects)

## Inside the code

| Interaction | How it works |
| --- | --- |
| [Room 204](./src/components/Room204.tsx) | The hotel and POS share one sample bill in React context. A retry uses the same order ID. [See the standalone billing model and tests](https://github.com/callmeHeinHtet/room-204). |
| [Mini Hein](./src/components/play/buddyMotion.ts) | The character can stand on a heading, fall onto a hand-drawn line and slide down a ramp. [Physics tests](./tools/buddy.test.mjs) cover throws and collisions. |
| [Gravity](./src/components/play/Playground.tsx) | The page loads the rigid-body engine only when someone turns gravity on. |
| [Beat Deck](./src/app/beat-deck/audio.ts) | Web Audio schedules drum hits independently of the visual playhead. |

## Explore the page

Press **Play with Hein** to release a pixel character onto the page. Tap him to jump or drag and throw him. With the character focused, use the arrow keys to steer and jump.

Play switches the page to pixel mode and brings up three controls. Use Draw to build a bridge for Hein or Gravity to drop and throw letters, artwork and project cards. Tap the active tool again to stop it. Done clears the page effects and returns Hein to the laptop. Escape also resets the project previews. The contact form keeps its contents.

The hotel and RestroFlow project cards and case studies share a sample Room 204 bill. Change the Sunday rate or retry a meal charge after a simulated Wi-Fi drop. Reset or reload to start over. No guest data or live payment services are involved.

An element marked `data-toy` can be moved, and `data-platform` makes its upper edge walkable. Mark nested controls with `data-play-control` to keep them interactive. Strokes and collisions use document coordinates. The physics tests run with `node --test tools/buddy.test.mjs` on Node 24.

## Local development

Use Node.js 24 and npm. [GitHub Actions](./.github/workflows/checks.yml) also runs the character tests, lint and production build on a clean install.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Use `npm run lint` and `npm run build` to check changes. After building, `npm start` serves the production version.

The contact form uses the Node runtime and Gmail SMTP. Set `GMAIL_USER` and `GMAIL_APP_PASSWORD` in the server environment to enable delivery. Without them the endpoint returns 503. Keep local credentials in the ignored `.env.local` file. The app requires a server for both API routes.

## Interactive projects

- **Gallery** previews include a room key, a restaurant receipt, a Beat Deck loop, a library stamp, a hotel pass and a bill with transferable coins. Use the arrows to browse the hotel and restaurant screens. Opening a case study keeps the selected screen. Each project has a labeled case study or app preview button.
- **Rooftop Rush** opens as a hidden game. Type `ROOF` outside a form, find the cat in About or move the portrait to reveal the cartridge. Tap or press Space to jump, jump again in midair and press Escape to pause. Only the high score is saved in local storage.
- **Beat Deck** at `/beat-deck` schedules six synthesized instruments on the Web Audio clock and renders a single loop to a WAV file.
- **RestroFlow** at `/restroflow` shares its receipt design with the gallery cover. Use the illustrated dishes or the quantity buttons to edit a sample order, then follow it through kitchen service and hotel checkout. The demo runs locally in the browser. Only the staff sign-in link leads to the separate restaurant system.

## Previous demos

The earlier demo components remain in source for reuse. The homepage no longer loads them.

- **AI** runs a small neural network locally. See inside displays the 16 × 16 input grid and three highest scores as the visitor draws. Drawing input stays in the browser. The weights in `public/pendigits.bin` were trained on augmented strokes from E. Alpaydin and F. Alimoglu’s [UCI PenDigits dataset](https://doi.org/10.24432/C5MG6K), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). To retrain, run `python tools/train_digits.py` with NumPy, OpenCV and gzip installed. The site runs without Python.
- **Frontend** lets visitors drag and release an SVG flower. A damped spring supplies the keyframes for the Web Animations API. The motion honors reduced-motion preferences.
- **Backend** submits a baht amount and a party size to `POST /api/split`. The handler computes shares in whole satang without storing data. For example, `{"amount":"100.00","people":3}` returns `{"totalSatang":10000,"sharesSatang":[3334,3333,3333]}`.

## Work and assets

Edit `src/data/projects.ts` to change projects, categories, case studies and optional screenshot galleries. The `featured` field promotes a project to a wide row with engineering highlights. Put optimized images in `public/images`. Use `aspect: 'desktop'` for desktop frames or `aspect: 'artwork'` for a full-bleed cover. The default preview is a phone. Only use public or seeded data for screenshots.

To add a skill badge, save the official image in `public/images` and prepend an entry to [the badge list](./src/data/badges.ts). Include a short name, the official title, what you built, the date earned (`YYYY-MM-DD`), the image path and a public verification URL. A custom sticker is optional. About showcases the first five badges. From the sixth onward, **View all** opens a compact list of every award.

The résumé is served from `public/resume.pdf`. Fonts are served locally through Fontsource.
