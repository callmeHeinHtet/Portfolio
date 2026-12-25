export interface ProjectMetric {
  label: string;
  value: string;
}

type ProjectImage = string | { cover: 'beat-deck' | 'restroflow' }

/** A screenshot from inside the app, for the case-study modal. */
export interface ProjectShot {
  src: string;
  /** Short button label for the gallery switcher. */
  label: string;
  /** Sentence shown under the image. */
  caption: string;
}

export interface Project {
  slug: string;
  title: string;
  description: string;
  featured?: {
    theme: 'hotel' | 'restaurant';
    label: string;
    highlight: string;
  };
  longDescription: string;
  image: ProjectImage;
  tags: string[];
  technologies: string[];
  features: { title: string; detail: string }[];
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

export function studyPath(slug: string) {
  return `/work/${slug}`
}

export const projects: Project[] = [
  {
    slug: 'aung-naing-thu-hotel',
    title: 'Aung Naing Thu Hotel',
    description:
      'I built a Next.js and PostgreSQL booking system for a 47-room hotel in Pyapon, Myanmar. The multi-room upgrade preserved all 3,870 booking records.',
    featured: {
      theme: 'hotel',
      label: 'Hotel management',
      highlight: 'Change Sunday’s rate in the demo and see which nights it affects.',
    },
    longDescription:
      'If a guest arrives on Friday and the rate goes up on Sunday, how much do they owe? I built the hotel’s billing system to price each night separately and show both rates on one receipt.',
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
      {
        title: 'One price for each night',
        detail: 'I stored the date each rate takes effect. The billing system looks up the rate for each night, even when a guest moves rooms. It groups consecutive nights at the same price on the receipt and keeps the extra bed price agreed at booking.',
      },
      {
        title: 'Six rooms, one reservation',
        detail: 'Guests can book up to six rooms together. Staff can check rooms in or out separately. During the upgrade, I compared all 18,775 existing records before and after the migration. Every field matched.',
      },
      {
        title: 'A lighter staff dashboard',
        detail: 'Each open dashboard used to download up to 500 bookings every minute. I replaced that download with a check of the latest update time and row count. Only a change triggers a full refresh.',
      },
      {
        title: 'A database move during business hours',
        detail: 'I migrated PostgreSQL from Neon to Supabase while the hotel continued taking bookings. I kept both databases in Singapore and retained the old instance as a fallback.',
      },
      {
        title: 'Private guest records',
        detail: 'I tightened access to guest details and moved request limits into Redis so they persist when a new server starts.',
      },
    ],
    link: 'https://aung-naing-thu.vercel.app',
    demo: 'https://aung-naing-thu.vercel.app',
    category: 'fullstack',
    status: 'completed',
    accent: '#8C4A2F',
    panelBg: '#F5EFE6',
    aspect: 'desktop',
    metrics: [
      { label: 'hotel rooms', value: '47' },
      { label: 'booking records preserved', value: '3,870' },
      { label: 'per update check', value: '≈30 B' },
    ],
    // Captured on the local guest site with sample availability and no guest records.
    gallery: [
      {
        src: 'images/ant-home.webp',
        label: 'Home',
        caption: 'Guests can check availability and book in English or Burmese.',
      },
      {
        src: 'images/ant-rooms.webp',
        label: 'Rooms',
        caption: 'Guests can compare room photos, amenities and nightly rates side by side.',
      },
      {
        src: 'images/ant-dates.webp',
        label: 'Dates',
        caption: 'The calendar shows the full stay across two months and counts the nights.',
      },
      {
        src: 'images/ant-booking.webp',
        label: 'Booking',
        caption: 'Three guests can book a double and a single together, choosing a rate for each room.',
      },
    ],
  },
  {
    slug: 'restroflow',
    title: 'RestroFlow',
    description:
      'I built a point-of-sale system in React and TypeScript for the restaurant next door. Staff can charge meals to a room and retry after a Wi-Fi drop without billing guests twice.',
    featured: {
      theme: 'restaurant',
      label: 'Restaurant POS',
      highlight: 'Simulate a Wi-Fi drop and retry a room charge without billing the guest twice.',
    },
    longDescription:
      'The Wi-Fi can drop after the hotel receives a room charge but before the waiter sees confirmation. I connected RestroFlow to Aung Naing Thu Hotel so staff can retry the charge without billing the guest twice.',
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
      {
        title: 'Three requests, one charge',
        detail: 'Each order has a reference that the hotel checks before adding it to a bill. In an integration test, two copies of a lunch order arrived together and a third arrived after checkout. Only one charge appeared on the bill.',
      },
      {
        title: 'Orders that survive a dropped connection',
        detail: 'The browser saves offline orders and payments in IndexedDB, then sends them in order on reconnect. Reusing the original operation ID lets the server recognize an order it already received.',
      },
      {
        title: 'Checkout stays independent',
        detail: 'After checkout, the hotel tells RestroFlow which room charges to mark as paid. If the restaurant is offline, the guest can still leave and staff can settle those charges manually.',
      },
      {
        title: 'A shared Wi-Fi network',
        detail: 'I set request limits per staff account so one busy waiter can’t use the whole team’s allowance. Eight simulated waiters completed 160 order cycles without a failure in a local load test.',
      },
      {
        title: 'A record of each change',
        detail: 'Admins, managers, waiters and cooks have separate permissions. An audit log records who edited or voided each order.',
      },
    ],
    link: 'https://restroflow-mu.vercel.app',
    demo: '/restroflow',
    action: 'Take an order',
    category: 'fullstack',
    status: 'completed',
    accent: '#C2703F',
    panelBg: '#F2EAE1',
    aspect: 'desktop',
    // Captured from a local instance seeded with invented orders and guest names —
    // the live POS holds the restaurant's real trading data.
    gallery: [
      {
        src: 'images/rf-pos.jpg',
        label: 'POS',
        caption: 'The dining room shows each table’s status, capacity and open orders. Select a table to start an order or add a dish.',
      },
      {
        src: 'images/rf-kitchen.jpg',
        label: 'Kitchen',
        caption: 'The kitchen display groups dishes by table and tracks wait times. Cooks can filter by station, mark items ready and print tickets.',
      },
      {
        src: 'images/rf-dashboard.jpg',
        label: 'Dashboard',
        caption: 'The dashboard tracks sales in kyat, orders by hour and the day’s most popular dishes. All figures shown are sample data.',
      },
    ],
    metrics: [
      { label: 'integration checks passed', value: '17/17' },
      { label: 'local test orders', value: '160' },
      { label: 'staff roles', value: '4' },
    ],
  },
  {
    slug: 'beat-deck',
    title: 'Beat Deck',
    description:
      'A six-voice drum machine for making loops and saving them as WAV files.',
    longDescription:
      'I built a browser drum machine you can edit while it plays. The tricky part was exporting a loop that lets the last hit ring into the first beat.',
    image: { cover: 'beat-deck' },
    tags: ['Audio synthesis', 'Sequencer', 'WAV export'],
    technologies: ['TypeScript', 'React', 'Web Audio API', 'OfflineAudioContext'],
    features: [
      {
        title: 'A clean loop boundary',
        detail: 'The WAV exporter renders two bars and saves the second. Any sound still ringing from the first bar carries over into the start of the file.',
      },
      {
        title: 'Timing independent of animation',
        detail: 'The browser generates each drum sound. The audio clock schedules hits ahead of time so a delayed animation frame doesn’t throw off the rhythm.',
      },
      {
        title: 'All 16 steps on a phone',
        detail: 'On narrow screens I split the grid into two groups of eight. The pads stay easy to tap without horizontal scrolling.',
      },
    ],
    link: '/beat-deck',
    action: 'Make a beat',
    category: 'frontend',
    status: 'completed',
    aspect: 'artwork',
    metrics: [
      { label: 'drum voices', value: '6' },
      { label: 'steps per loop', value: '16' },
      { label: 'beats per minute', value: '60–190' },
    ],
  },
  {
    slug: 'rsu-library',
    title: 'RSU Library',
    description:
      'A bilingual library assistant for Rangsit University, in English and Thai.',
    longDescription:
      'I built a library site for Rangsit University with a chat assistant that answers follow-up questions in Thai or English. The bright inks and halftone dots came from printed posters.',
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
      {
        title: 'Follow-up questions in context',
        detail: 'Gemini uses the last 20 turns of the chat. Switching languages starts a fresh conversation so previous messages don’t steer the next reply.',
      },
      {
        title: 'A private API key',
        detail: 'An Express server serves the site and forwards questions to Gemini. It keeps the API key on the server and limits requests per IP address.',
      },
      {
        title: 'Two poster palettes',
        detail: 'The light theme pairs cyan, pink and yellow with warm paper. For the dark theme I chose neon inks that stand out against a dark background.',
      },
    ],
    link: 'https://chatbot-omega-ecru-39.vercel.app',
    demo: 'https://chatbot-omega-ecru-39.vercel.app',
    github: 'https://github.com/callmeHeinHtet/rsu-library-assistant',
    category: 'ai',
    status: 'completed',
    accent: '#EC1E79',
    panelBg: '#FFFAF2',
    aspect: 'desktop',
    metrics: [
      { label: 'languages', value: '2' },
      { label: 'turns in memory', value: '20' },
      { label: 'themes', value: '2' },
    ],
  },
  {
    slug: 'stay',
    title: 'STAY/',
    description:
      'A Flutter hotel app for reservations, digital keys and room service.',
    longDescription:
      'I designed a Flutter app that follows a guest from booking to checkout. Guests can use a digital key, order room service and check the bill as they go.',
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
      {
        title: 'A stay you can try',
        detail: 'The first tap creates a demo account so visitors can explore a reservation without filling out a signup form.',
      },
      {
        title: 'A visible change of state',
        detail: 'The room number rolls into place when a booking is confirmed. The key fills the screen with an unlock confirmation, making the result easy to see at a glance.',
      },
      {
        title: 'A running total',
        detail: 'Room service updates the total on the home screen. At checkout an itemized receipt separates the room charge from the extras.',
      },
    ],
    link: 'https://hotelbooking-95a05.web.app',
    demo: 'https://hotelbooking-95a05.web.app',
    github: 'https://github.com/callmeHeinHtet/flutter-hotel-booking',
    category: 'mobile',
    status: 'completed',
    accent: '#C44A1F',
    panelBg: '#F0EBDD',
    metrics: [
      { label: 'screens', value: '12' },
      { label: 'themes', value: '2' },
      { label: 'demo signup required', value: 'No' },
    ],
  },
  {
    slug: 'splitr',
    title: 'Splitr',
    description:
      'Snap a receipt, assign dishes and send each friend a payment link.',
    longDescription:
      'I built Splitr so friends can split a dinner bill without creating accounts. Photograph the receipt, assign each dish to a name and send everyone a link to their own share.',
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
      {
        title: 'From photo to line items',
        detail: 'Gemini Vision reads the receipt. If a model fails, the app can try another one. Currency formatting follows the rules for each currency, including whole yen.',
      },
      {
        title: 'Fast taps, ordered saves',
        detail: 'I update the screen as soon as someone assigns a dish. The app groups quick edits and sends saves in sequence so a late response can’t overwrite the latest split.',
      },
      {
        title: 'One link per friend',
        detail: 'Each link opens a read-only view of that person’s share. The organizer can send all the links in one message and mark each payment as it comes in.',
      },
    ],
    link: 'https://splitr-omega-hazel.vercel.app',
    demo: 'https://splitr-omega-hazel.vercel.app',
    github: 'https://github.com/callmeHeinHtet/Splitr',
    category: 'fullstack',
    status: 'completed',
    accent: '#E0734D',
    panelBg: '#FFF2EC',
    metrics: [
      { label: 'receipt models', value: '4' },
      { label: 'shared links', value: 'Read-only' },
      { label: 'signup required', value: 'No' },
    ],
  },
];
