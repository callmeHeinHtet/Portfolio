# Hein Htet Soe — Portfolio

A Next.js 14 and TypeScript portfolio. The opening illustration switches between a sketch and pixel art. The page inspector reads element dimensions and typography as visitors move through the page.

The homepage toolbar lets visitors pull and release headline letters, draw SVG strokes, drop and throw the letters with Matter.js, or edit and copy live CSS variables. The physics engine loads only when someone selects Gravity. Escape exits the active tool. Reset clears visitor edits, which stay in memory until the page reloads.

## Local development

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Use `npm run lint` and `npm run build` to check changes. After building, `npm start` serves the production version.

The contact form uses the Node runtime and Gmail SMTP. Set `GMAIL_USER` and `GMAIL_APP_PASSWORD` in the server environment to enable delivery. Without them the endpoint returns 503. Keep local credentials in the ignored `.env.local` file. The app requires a server for both API routes.

## Interactive projects

- **Rooftop Rush** runs in the homepage arcade. Tap or press Space to jump, jump again in midair and press Escape to pause. Hitboxes displays the same bounds as the collision checks. Only the high score is saved in local storage.
- **Beat Deck** at `/beat-deck` schedules six synthesized instruments on the Web Audio clock and renders a single loop to a WAV file.
- **RestroFlow** at `/restroflow` shares its receipt design with the gallery cover. Use the illustrated dishes or the quantity buttons to edit a sample order, then follow it through kitchen service and hotel checkout. The demo runs locally in the browser. Only the staff sign-in link leads to the separate restaurant system.

## Previous demos

The earlier demo components remain in source for reuse. The homepage no longer loads them.

- **AI** runs a small neural network locally. See inside displays the 16 × 16 input grid and three highest scores as the visitor draws. Drawing input stays in the browser. The weights in `public/pendigits.bin` were trained on augmented strokes from E. Alpaydin and F. Alimoglu’s [UCI PenDigits dataset](https://doi.org/10.24432/C5MG6K), licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). To retrain, run `python tools/train_digits.py` with NumPy, OpenCV and gzip installed. The site runs without Python.
- **Frontend** lets visitors drag and release an SVG flower. A damped spring supplies the keyframes for the Web Animations API. The motion honors reduced-motion preferences.
- **Backend** submits a baht amount and a party size to `POST /api/split`. The handler computes shares in whole satang without storing data. For example, `{"amount":"100.00","people":3}` returns `{"totalSatang":10000,"sharesSatang":[3334,3333,3333]}`.

## Work and assets

Edit `src/data/projects.ts` to change projects, categories, case studies and optional screenshot galleries. Put optimized images in `public/images`. Use `aspect: 'desktop'` for desktop frames or `aspect: 'artwork'` for a full-bleed cover. The default preview is a phone. Only use public or seeded data for screenshots.

The résumé is served from `public/resume.pdf`. Fonts are served locally through Fontsource.
