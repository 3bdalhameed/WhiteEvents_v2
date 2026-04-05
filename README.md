# WhiteEvents by Farah

Luxury wedding planning website with a built-in admin panel.

---

## Quick Start

```bash
npm install
npm run dev
```

Then open:
- `http://localhost:3000` → Public website (with 6 sample weddings pre-loaded)
- `http://localhost:3000/admin-farah` → Admin panel (password: `farah2025`)

---

## Deploy to Vercel (Free)

1. Push this folder to a GitHub repo
2. Go to vercel.com → New Project → Import your repo
3. Click Deploy

Live URLs:
```
https://yoursite.vercel.app              ← Public site
https://yoursite.vercel.app/admin-farah  ← Admin panel
```

---

## Before Going Live — Change the Admin Password

Open `src/app/admin-farah/page.jsx` and change line 10:

```js
const ADMIN_PASSWORD = "farah2025";  // ← replace this!
```

---

## How the Admin Works

1. Go to `/admin-farah` and enter your password
2. Click **+ New Album**
3. Fill in couple name, location, category
4. Upload photos two ways:
   - **Upload Files** — drag & drop from your computer (auto-compressed)
   - **Paste URL** — paste any image link (Cloudinary, Google Drive, etc.)
5. Click an image to set it as the **cover photo**
6. Toggle **Published** on/off
7. Click **Create Album** → appears instantly on the public gallery

---

## Project Structure

```
src/
├── app/
│   ├── globals.css        ← fonts, animations, CSS variables
│   ├── layout.jsx         ← HTML shell + SEO metadata
│   ├── page.jsx           ← Full public website (Home, Gallery, About, Services, Booking)
│   └── admin-farah/
│       └── page.jsx       ← Password-protected admin panel
└── lib/
    └── store.js           ← Shared data layer (localStorage)
```

---

## Adding Real Images via Cloudinary (Recommended)

1. Sign up free at cloudinary.com
2. Upload your photos
3. Copy the URL from Cloudinary dashboard
4. In admin → **Paste URL** tab → paste and click Add

Cloudinary auto-optimizes images (WebP, CDN, responsive sizing).

---

## Test Data

6 sample weddings are pre-loaded on first visit. Replace them via the
admin panel — or edit `src/lib/store.js` → `DEFAULT_WEDDINGS` array.
