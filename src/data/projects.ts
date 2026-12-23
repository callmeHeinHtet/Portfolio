
export interface ProjectMetric {
  label: string;
  value: string;
}

type ProjectImage = string | { cover: 'beat-deck' | 'pixel-press' | 'restroflow' }

/** A screenshot from inside the app, for the case-study modal. */
export interface ProjectShot {
  src: string;
  /** Short button label for the gallery switcher. */
  label: string;
  /** Sentence shown under the image. */
  caption: string;
}

export interface Project {
  title: string;
  description: string;
  longDescription: string;
  image: ProjectImage;
  tags: string[];
  technologies: string[];
  features: string[];
  link: string;
  demo?: string;
  /** Primary action for projects that can be tried directly in this portfolio. */
  action?: string;
  github?: string;
  category: 'frontend' | 'fullstack' | 'mobile' | 'ai';
  status: 'completed' | 'in-progress' | 'concept';
  accent?: string;
  panelBg?: string;
  metrics?: ProjectMetric[];
  /**
   * Screenshots from inside the app, shown in the case-study modal. For the production
   * systems the interesting screens sit behind a staff login, so a visitor can never see
   * them — these are captured from a local instance seeded with invented data. Never
   * screenshot the live instances: they hold real guest names and real revenue.
   */
  gallery?: ProjectShot[];
  // Frame shape for the showcase preview. Defaults to 'phone' (portrait
  // mobile screenshot in a 9:19 frame). Use 'desktop' for landscape web
  // screenshots — they get a 16:10 frame at a larger max-width.
  aspect?: 'phone' | 'desktop' | 'artwork';
}

export const projects: Project[] = [
  {
    title: 'Aung Naing Thu Hotel',
    description:
      'Bookings, nightly rates and billing for a 47-room hotel in Pyapon, Myanmar.',
    longDescription:
      'I built the public booking site, staff dashboard and billing engine for Aung Naing Thu Hotel. The tricky part was keeping each guest’s bill accurate to the kyat, even as rates change, while keeping guest records private and hosting costs low.',
    image: 'images/ANT.webp',
    tags: [
      'Production System',
      'Real Revenue',
      'Billing Correctness',
      'Security Hardening',
      'Cost Engineering',
    ],
    technologies: [
      'Next.js 14',
      'TypeScript',
      'Prisma',
      'PostgreSQL (Supabase)',
      'Upstash Redis',
      'Vercel',
      'Tailwind CSS',
      'GitHub Actions',
    ],
    features: [
      'Migrated the production database from Neon to Supabase while the hotel kept taking bookings — same Singapore region to hold latency, row-level security on, and the old instance retained as a cold rollback behind a single env swap.',
      'Date-effective pricing: a RoomRate history table bills every night at the rate in force on that night, so a mid-stay change never reaches a guest already booked and a raise applies only from its effective date forward. Extra-bed rates are snapshotted per booking for the same reason.',
      'Cut database egress ~99% and kept the whole system inside a free hosting tier. The admin dashboard polls a 30-byte change-token endpoint — a hash of the newest timestamp and row count — and only pulls the full dataset when that token moves. Staff see changes within 60s and instantly on tab focus; an idle dashboard costs almost nothing.',
      'Hardened through two self-run pentests: closed unauthenticated data-leak endpoints, an X-Forwarded-For rate-limit bypass, and guest enumeration on booking lookup. Rate-limit state moved to Upstash Redis so it survives serverless cold starts, fail-open so a cache outage can never block a booking.',
    ],
    link: 'https://aung-naing-thu.vercel.app',
    demo: 'https://aung-naing-thu.vercel.app',
    category: 'fullstack',
    status: 'completed',
    accent: '#8C4A2F',
    panelBg: '#F5EFE6',
    aspect: 'desktop',
    metrics: [
      { label: 'YEAR', value: '2026' },
      { label: 'ROOMS', value: '47' },
      { label: 'EGRESS', value: '-99%' },
      { label: 'STATUS', value: 'LIVE' },
    ],
    // Public flow only. The staff admin — where most of the work is — holds real guest
    // names, phone numbers and NRC numbers, so it is deliberately not shown.
    gallery: [
      {
        src: 'images/ANT.webp',
        label: 'Home',
        caption: 'Public site — the booking front door for a 47-room hotel in Pyapon, bilingual EN/Burmese.',
      },
      {
        src: 'images/ant-booking.webp',
        label: 'Booking',
        caption: 'Four-step booking wizard. Availability is resolved server-side per date range, so what a guest is offered is what the database can actually sell.',
      },
    ],
  },
  {
    title: 'RestroFlow',
    description:
      'Restaurant orders and karaoke room charges on a single hotel bill.',
    longDescription:
      'I connected a restaurant’s point of sale to the hotel next door. Guests can order a meal and pay at checkout. Waiters can take orders offline, and retrying a charge leaves a single entry on the guest’s bill.',
    image: { cover: 'restroflow' },
    tags: [
      'Production System',
      'Systems Integration',
      'Idempotency',
      'Offline-First',
      'RBAC',
    ],
    technologies: [
      'Next.js 16',
      'React 19',
      'TypeScript',
      'Prisma 6',
      'PostgreSQL (Neon)',
      'NextAuth',
      'IndexedDB',
      'Vercel',
    ],
    features: [
      'Charges post to the hotel folio idempotently. Every post carries the order\'s own identity as an externalRef; the hotel dedupes on it and answers deduped: true if it has seen it before. A double-click, a retry, or an offline replay can never bill a guest twice for the same meal. Verified against the live contract end-to-end — 17/17 assertions, including the same ref twice leaving exactly one charge row.',
      'Settlement runs in reverse, automatically. When the hotel marks a booking checked out it calls back into the POS to flip every room charge on that booking to settled. The call is fire-and-forget on a 5s timeout, so a POS that is slow or down can never delay or fail a guest checkout — and a manual settle endpoint stays as the fallback for charges posted while the callback was unavailable.',
      'Offline order-taking with an IndexedDB write outbox. Orders and payments taken without a connection queue locally and replay FIFO on reconnect; the operation id doubles as the idempotency key, so the create endpoint returns the existing order unchanged if that id already landed. No external sync library — the whole thing is a few hundred lines.',
      'Rate limiting keyed per user, not per IP. Every device in the building — waiter tablets, the kitchen display, the cashier, the KTV pads — leaves the same WiFi through one NAT address, so an IP-keyed limit hands the entire restaurant a single shared budget and starts throttling the floor at the exact moment it is busiest. Load-tested against a local Docker copy of the schema: 8 concurrent waiters running 32 full order cycles, 160/160 requests clean, p50 32ms, no deadlocks or order-number races.',
      'Five roles (admin / manager / waiter / kitchen / KTV) enforced at three independent layers — middleware redirects, per-handler session checks, and UI gating — plus constant-time PIN comparison with per-IP lockout on the KTV room pads, and an append-only audit log on every sensitive mutation, so "who voided that bill" always has an answer.',
    ],
    link: 'https://restroflow-mu.vercel.app',
    demo: '/restroflow',
    action: 'Try a sample order',
    category: 'fullstack',
    status: 'completed',
    accent: '#C2703F',
    panelBg: '#F2EAE1',
    aspect: 'desktop',
    // Captured from a local instance seeded with invented orders and guest names —
    // the live POS holds the restaurant's real trading data.
    gallery: [
      {
        src: 'images/rf-pos.webp',
        label: 'POS',
        caption: 'Waiter POS — the floor at a glance: 9 tables in use, 3 free, each showing seats and open orders. One tap opens a table.',
      },
      {
        src: 'images/rf-kitchen.webp',
        label: 'Kitchen',
        caption: 'Kitchen display — live tickets per table with the waiter who took them, item counts, and a running wait timer. Cooks never touch a keyboard.',
      },
      {
        src: 'images/rf-dashboard.webp',
        label: 'Dashboard',
        caption: 'Owner dashboard — takings, average order value, hourly revenue and the day\'s top sellers, all in MMK.',
      },
      {
        src: 'images/rf-ktv.webp',
        label: 'KTV',
        caption: 'KTV room pad — guests enter a room PIN to open a tab and order without a waiter. PIN check is constant-time with a per-IP lockout.',
      },
    ],
    metrics: [
      { label: 'YEAR', value: '2026' },
      { label: 'ROLES', value: '05' },
      { label: 'CONTRACT', value: '17/17' },
      { label: 'STATUS', value: 'LIVE' },
    ],
  },
  {
    title: 'Beat Deck',
    description:
      'A six-voice drum machine for making loops and saving them as WAV files.',
    longDescription:
      'I built a browser drum machine that lets you edit a beat while it plays. Start with a preset or clear the pads, change the tempo and tap out a rhythm. The hard part was getting the last hit to ring into the first beat when the file loops.',
    image: { cover: 'beat-deck' },
    tags: ['Audio synthesis', 'Sequencer', 'WAV export'],
    technologies: ['TypeScript', 'React', 'Web Audio API', 'OfflineAudioContext'],
    features: [
      'Oscillators, filtered noise and short volume curves generate the drum sounds in the browser.',
      'The audio clock schedules each hit a little ahead of time. The position lights can update independently of the rhythm.',
      'The WAV exporter renders two bars and saves the second, so the tail of the previous bar is already present at the loop boundary.',
      'On narrow screens the grid splits into two banks of eight steps, keeping all 16 steps available without horizontal scrolling.',
    ],
    link: '/beat-deck',
    action: 'Make a beat',
    category: 'frontend',
    status: 'completed',
    aspect: 'artwork',
    metrics: [
      { label: 'VOICES', value: '6' },
      { label: 'STEPS', value: '16' },
      { label: 'TEMPO', value: '60–190 BPM' },
      { label: 'EXPORT', value: '16-bit WAV' },
    ],
  },
  {
    title: 'Pixel Press',
    description:
      'Turn a photo into pixel art with six color palettes and adjustable dithering.',
    longDescription:
      'I built a small image editor to explore how a handful of colors can suggest a whole landscape. Try the sunset scene or drop in a photo. You can change the resolution, compare palettes and save a crisp PNG without uploading your image.',
    image: { cover: 'pixel-press' },
    tags: ['Pixel art', 'Image processing', 'PNG export'],
    technologies: ['TypeScript', 'React', 'Canvas API', 'File API'],
    features: [
      'The editor scales the image to a small grid, preserving its proportions. Each pixel takes the closest palette color, with extra weight given to differences in green.',
      'Optional Floyd–Steinberg dithering spreads the color error across neighboring pixels to suggest intermediate shades.',
      'The preview and download use the same canvas. Integer scaling with smoothing disabled keeps each pixel square in the exported PNG.',
    ],
    link: '/pixel-press',
    action: 'Open the editor',
    category: 'frontend',
    status: 'completed',
    aspect: 'artwork',
    metrics: [
      { label: 'PALETTES', value: '6' },
      { label: 'RESOLUTION', value: '32–256 px' },
      { label: 'SCALE', value: '1×–12×' },
      { label: 'EXPORT', value: 'PNG' },
    ],
  },
  {
    title: 'RSU Library',
    description:
      'A bilingual library assistant for Rangsit University, in English and Thai.',
    longDescription:
      'I built a four-page library site with a Gemini assistant that remembers the conversation. Switching languages clears the previous conversation. I designed the light and dark themes around the bright inks and halftone dots of a printed poster.',
    image: 'images/Chatbot.webp',
    tags: [
      'AI Chatbot',
      'Riso/Comic Design',
      'Bilingual EN/TH',
      'Backend Proxy',
      'Vanilla JS',
    ],
    technologies: [
      'Vanilla JS',
      'Express 5',
      'Node.js',
      '@google/generative-ai',
      'Gemini 2.5 Flash Lite',
      'Funnel Display',
      'CSS custom properties',
      'localStorage i18n',
    ],
    features: [
      'Risograph/comic-poster design system: cyan + pink + yellow on ink/paper',
      'Express proxy keeps the Gemini API key server-side, never reaches the browser',
      'Multi-turn chat memory via Gemini startChat() with 20-turn rolling history',
      'EN/TH language switch — chat resets on language flip via CustomEvent',
      'Neon-nighttime-poster dark mode (not a desaturated invert)',
      'Per-IP rate limit: 30 req/min sliding window + 1500ms frontend send gate',
      'Mobile navbar wraps to a 2-row layout — all 4 nav links stay reachable',
      'Single Express server: same port serves /api/* and the static frontend',
    ],
    link: 'https://chatbot-omega-ecru-39.vercel.app',
    demo: 'https://chatbot-omega-ecru-39.vercel.app',
    github: 'https://github.com/callmeHeinHtet/Chatbot',
    category: 'ai',
    status: 'completed',
    accent: '#EC1E79',
    panelBg: '#FFFAF2',
    aspect: 'desktop',
    metrics: [
      { label: 'YEAR', value: '2026' },
      { label: 'PAGES', value: '05' },
      { label: 'LANGUAGES', value: 'EN/TH' },
      { label: 'STATUS', value: 'LIVE' },
    ],
  },
  {
    title: 'STAY/',
    description:
      'A Flutter hotel app for reservations, digital keys and room service.',
    longDescription:
      'I designed the stay from the guest’s perspective. Pick a room, see the booking confirmation roll into place, then use your phone as the room key. The app keeps a running bill for room service and shows an itemized receipt at checkout.',
    image: 'images/Stay.webp',
    tags: [
      'Mobile App',
      'Brutalist Design',
      'Cinematic UI',
      'Live Animations',
      'End-to-End',
    ],
    technologies: [
      'Flutter',
      'Dart 3',
      'Firebase Auth',
      'Cloud Firestore',
      'Firebase Hosting',
      'Provider',
      'google_fonts',
      'device_preview',
    ],
    features: [
      'Custom brutalist design system: Archivo Black + Fraunces + JetBrains Mono',
      'Live luxury credit card preview that updates as you type each digit',
      'Slot-machine room-number confirmation reveal animation',
      'Cinematic room detail with giant hero number breaking the boundary',
      'Digital key unlock with full-screen black-flash + UNLOCKED reveal',
      'Active stay home with running bill (room + services live total)',
      'Room service item picker + housekeeping time slot picker',
      'Itemized check-out screen with PAID reveal animation',
      'Demo account auto-creates on first tap — testers skip signup',
      'Bottom tab navigation with light/dark adaptive theming',
    ],
    link: 'https://hotelbooking-95a05.web.app',
    demo: 'https://hotelbooking-95a05.web.app',
    github: 'https://github.com/callmeHeinHtet/hotelbookingtesting',
    category: 'mobile',
    status: 'completed',
    accent: '#C44A1F',
    panelBg: '#F0EBDD',
    metrics: [
      { label: 'YEAR', value: '2026' },
      { label: 'SCREENS', value: '12' },
      { label: 'ANIMATIONS', value: '04' },
      { label: 'STATUS', value: 'LIVE' },
    ],
  },
  {
    title: 'Splitr',
    description:
      'Snap a receipt, assign dishes and send each friend a payment link.',
    longDescription:
      'I wanted friends to split a dinner bill without creating accounts. Gemini Vision reads the line items from a receipt photo. Tap a name, assign the dishes and share a link so each person can check their amount and choose how to pay.',
    image: 'images/Splitr.webp',
    tags: [
      'AI Vision',
      'Mobile-First',
      'No-Auth UX',
      'End-to-End',
      'Production',
    ],
    technologies: [
      'Next.js 16',
      'TypeScript',
      'Postgres (Supabase)',
      'Prisma 7',
      'Vercel AI SDK',
      'Gemini Vision',
      'Tailwind CSS v4',
      'Web Share API',
    ],
    features: [
      'AI receipt parsing with multi-model Gemini fallback chain',
      'Tap-to-assign UX — select a person, tap items to toggle',
      'Personalized share URLs so friends only see their own amount',
      'Bulk group-message share that works with any messenger',
      'Optimistic UI with debounced, serialized save (no save races)',
      'Currency-aware formatting via Intl (auto-handles JPY, MMK, EUR, USD…)',
      'Manual paid-tracking with progress bar and history of past bills',
      'Read-only mode for shared URLs via localStorage ownership',
    ],
    link: 'https://splitr-omega-hazel.vercel.app',
    demo: 'https://splitr-omega-hazel.vercel.app',
    github: 'https://github.com/callmeHeinHtet/Splitr',
    category: 'fullstack',
    status: 'completed',
    accent: '#E0734D',
    panelBg: '#FFF2EC',
    metrics: [
      { label: 'YEAR', value: '2026' },
      { label: 'SIGNUP', value: 'None' },
      { label: 'AI MODELS', value: '04' },
      { label: 'STATUS', value: 'LIVE' },
    ],
  },
];
