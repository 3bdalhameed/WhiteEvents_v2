// src/lib/store.js
// Shared data layer — admin writes here, public site reads from here.
// Data lives in localStorage under STORAGE_KEY.

const STORAGE_KEY = "we_weddings_v2";

// ─── TEST WEDDINGS ───────────────────────────────────────────────────────────
// These are pre-loaded the very first time someone visits the site.
// Replace them with real weddings via the Admin panel at /admin-farah.
const DEFAULT_WEDDINGS = [
  {
    id: 1,
    title: "Layla & Karim",
    subtitle: "Grand Ballroom · Beirut",
    tag: "Luxury",
    description: "An opulent ballroom celebration filled with cascading crystal chandeliers, deep red florals, and an atmosphere of pure romance.",
    published: true,
    cover: "https://images.unsplash.com/photo-1519741497674-611481863552?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1519741497674-611481863552?w=1400&q=85",
      "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=1400&q=85",
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1400&q=85",
      "https://images.unsplash.com/photo-1606800052052-a08af7148866?w=1400&q=85",
      "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1400&q=85",
      "https://images.unsplash.com/photo-1591604021695-0c69b7c05981?w=1400&q=85",
    ],
    coverIdx: 0,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    title: "Sara & Ahmad",
    subtitle: "Garden Villa · Broummana",
    tag: "Outdoor",
    description: "A dreamy outdoor garden wedding surrounded by lush greenery, lantern light, and the scent of blooming jasmine.",
    published: true,
    cover: "https://images.unsplash.com/photo-1518049362265-d5b2a6467637?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1518049362265-d5b2a6467637?w=1400&q=85",
      "https://images.unsplash.com/photo-1469371670807-013ccf25f16a?w=1400&q=85",
      "https://images.unsplash.com/photo-1478146059778-26028b07395a?w=1400&q=85",
      "https://images.unsplash.com/photo-1529636444744-adffc9135a5e?w=1400&q=85",
      "https://images.unsplash.com/photo-1550005809-91ad75fb315f?w=1400&q=85",
    ],
    coverIdx: 0,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 3,
    title: "Nour & Ziad",
    subtitle: "Heritage Palace · Beiteddine",
    tag: "Indoor",
    description: "Timeless elegance in a historic Lebanese palace — ivory florals, candlelight, and centuries of architecture as a backdrop.",
    published: true,
    cover: "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=1400&q=85",
      "https://images.unsplash.com/photo-1519225421980-715cb0215aed?w=1400&q=85",
      "https://images.unsplash.com/photo-1513278974582-3e1b4a4fa21e?w=1400&q=85",
      "https://images.unsplash.com/photo-1507504031003-b417219a0fde?w=1400&q=85",
    ],
    coverIdx: 0,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 4,
    title: "Rima & Omar",
    subtitle: "Coastal Resort · Jounieh",
    tag: "Outdoor",
    description: "A breathtaking seafront celebration with panoramic views, barefoot elegance, and the Mediterranean as the backdrop.",
    published: true,
    cover: "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1400&q=85",
      "https://images.unsplash.com/photo-1444805388806-0bd044e2f43a?w=1400&q=85",
      "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=1400&q=85",
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1400&q=85",
    ],
    coverIdx: 0,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 5,
    title: "Dana & Samer",
    subtitle: "Rooftop Garden · Achrafieh",
    tag: "Luxury",
    description: "An intimate rooftop celebration above the city skyline — modern luxury, sculptural florals, and golden hour magic.",
    published: true,
    cover: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=1400&q=85",
      "https://images.unsplash.com/photo-1606800052052-a08af7148866?w=1400&q=85",
      "https://images.unsplash.com/photo-1591604021695-0c69b7c05981?w=1400&q=85",
      "https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1400&q=85",
      "https://images.unsplash.com/photo-1519741497674-611481863552?w=1400&q=85",
    ],
    coverIdx: 0,
    updatedAt: new Date().toISOString(),
  },
  {
    id: 6,
    title: "Maya & Elie",
    subtitle: "Vineyard Estate · Batroun",
    tag: "Garden",
    description: "Rows of vines, wild meadow florals, and the golden warmth of a Lebanese sunset — a celebration rooted in nature.",
    published: true,
    cover: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=1400&q=85",
      "https://images.unsplash.com/photo-1469371670807-013ccf25f16a?w=1400&q=85",
      "https://images.unsplash.com/photo-1518049362265-d5b2a6467637?w=1400&q=85",
      "https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=1400&q=85",
      "https://images.unsplash.com/photo-1529636444744-adffc9135a5e?w=1400&q=85",
    ],
    coverIdx: 0,
    updatedAt: new Date().toISOString(),
  },
];

// ─── PUBLIC API ───────────────────────────────────────────────────────────────

export function getWeddings() {
  if (typeof window === "undefined") return DEFAULT_WEDDINGS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
    // First visit — seed with defaults
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_WEDDINGS));
    return DEFAULT_WEDDINGS;
  } catch {
    return DEFAULT_WEDDINGS;
  }
}

export function saveWeddings(weddings) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(weddings));
  } catch (e) {
    if (e.name === "QuotaExceededError") {
      throw new Error("Storage limit reached — use fewer or smaller images.");
    }
    throw e;
  }
}

export function resetToDefaults() {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_WEDDINGS));
}
