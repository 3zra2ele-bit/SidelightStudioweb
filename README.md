# SideLight Studio — official website

Static, bilingual (English / Arabic) marketing site for **SideLight Studio**, featuring:

- **UNION10 — Old Pc, Old Year** (Arabic: *الخميس الأزرق*): PS1-style Arabic horror/mystery, out now as a playable demo on Android and Windows.
- **Echo in 8 Realms**: the next game, marked **In development · Coming soon** (no release date or platforms are claimed anywhere).

No build step, no frameworks and no external requests: plain HTML, CSS and JavaScript with self-hosted fonts and images. Ready to deploy on Vercel as-is.

---

## Structure

```
Sidelight Studio/
├── index.html                     Single-page site (English copy in markup, Arabic alongside)
├── styles.css                     All styles (dark/retro theme, RTL support, responsive, reduced-motion)
├── script.js                      Language switch, mobile nav, scroll reveal, lightbox
├── vercel.json                    Static config: clean URLs, caching, download headers, CSP/security headers
├── site.webmanifest               PWA manifest / icons
├── favicon.ico
├── README.md
├── assets/
│   ├── brand/                     Logo mark/full/wordmark, app icons, og-image.png (1200×630)
│   ├── fonts/                     Space Grotesk, JetBrains Mono, Cairo (variable), Tajawal Bold
│   └── img/                       Real UNION10 screenshots, cover art, hero/Echo ocean backdrop
└── downloads/
    ├── old-pc-old-year-android.apk   UNION10 demo — Android (arm64-v8a)
    └── old-pc-old-year-windows.zip   UNION10 demo — Windows 10/11 64-bit
```

> **Privacy note:** a real Discord capture (`discord.webp`) was intentionally left out of `assets/img/` because it showed real usernames and chat messages. Do not add raw chat screenshots; use anonymised captures only.

---

## Preview locally

From this folder:

```powershell
python -m http.server 8080
```

Then open <http://localhost:8080>. (Or simply double-click `index.html`; everything except the Vercel headers works from `file://` too.)

Quick checks:

- `http://localhost:8080/?lang=ar` opens the Arabic (RTL) version directly.
- Toggle **EN / العربية** in the header; the choice is saved in `localStorage` (`sls-lang`), English is the default.
- Click any screenshot to open the lightbox (← / → to browse, Esc to close, click outside the image to close).

---

## Deploy to Vercel

This project is pure static files, so no build command or environment variables are needed.

**Option A — Dashboard:** drag this folder onto <https://vercel.com/new> (or import the Git repository). Framework preset: *Other*. Build command: none. Output directory: `.` (root).

**Option B — CLI:**

```powershell
npm i -g vercel
cd "C:\Users\my\Desktop\Sidelight Studio"
vercel        # first deploy / preview
vercel --prod # production deploy
```

**After the first deploy (when you know the domain):**

1. In `index.html`, replace the relative `og:image` / `twitter:image` values with absolute URLs, e.g.
   `https://YOUR-DOMAIN/assets/brand/og-image.png`, and add `<meta property="og:url" content="https://YOUR-DOMAIN/">`.
2. Add `<link rel="canonical" href="https://YOUR-DOMAIN/">` in `<head>`.
3. Optionally add the domain to `README.md` here.

No placeholder domain is invented in the markup on purpose.

`vercel.json` adds:

- `cleanUrls` + no trailing slash.
- Long-lived cache for `/assets/*`; 1-hour cache for `/downloads/*`.
- `Content-Type` + `Content-Disposition` so the APK/ZIP download as attachments with clean filenames.
- Security headers: CSP (self-only, no inline styles/scripts), `nosniff`, `X-Frame-Options: DENY`, referrer policy, permissions policy.

If you ever add inline scripts/styles, update the CSP in `vercel.json` accordingly.

---

## Downloads (current builds)

| Platform | File | Size | Requirements |
|---|---|---|---|
| Android | `downloads/old-pc-old-year-android.apk` | 95,568,747 B (≈ 95.6 MB) | Android 7.0+, 64-bit ARM only (arm64-v8a) |
| Windows | `downloads/old-pc-old-year-windows.zip` | 65,840,400 B (≈ 65.8 MB) | Windows 10/11 64-bit, WebView2 runtime (`WebView2Loader.dll` is in the ZIP) |

The Windows ZIP contains a top-level folder `Old-Pc-Old-Year-Windows/` with `OPOY.exe`, `OPOY.pck`, `godot_wry_union10.dll`, `WebView2Loader.dll` and `README.txt`. No installer is required.

**SHA-256**

```
Android APK:  d83abbca298f03ece158886a1e12ad06ca003e458338459cb2eb294c47c3e876
Windows ZIP:  4a00962a21c82fade701b08dc5a47d536daa76f3c8a404cebcd8f324145141e7
```

Both builds were exported from the game project after the live-chat fix (in-game Discord now polls every second and keeps updating while the Discord tab is open).

### Replacing the builds later

1. Export the game (Windows release preset + Android release preset) from `D:\NewGame\new-game-project`.
2. Rebuild `old-pc-old-year-windows.zip` with the same top-level folder and `README.txt` inside.
3. Replace both files in `downloads/`. (On this machine the APK is an NTFS hard link to `C:\Users\my\Desktop\OPOY\Android\OPOY.apk`, so copying/overwriting the Desktop APK updates the site file automatically. If you copy the site folder to another drive, the APK is copied as a normal file.)
4. Update the sizes, SHA-256 values and download-button labels in `index.html`, then redeploy. Because `/downloads/*` is cached for 1 hour, purge/redeploy after swapping binaries.

---

## Editing content

- **Bilingual copy:** each translatable element contains two spans:
  `<span class="t-en" lang="en">English</span><span class="t-ar" lang="ar">العربية</span>`.
  CSS shows only the active language based on `<html data-lang="en|ar">`.
- **Translated attributes** (`alt`, `aria-label`): use
  `data-i18n="aria-label" data-en="…" data-ar="…"` (or `data-i18n="alt"`). `script.js` applies them on switch.
- **Meta/title:** edit the `META` object at the top of `script.js` **and** the default English tags in `index.html` (`<title>`, `meta[name=description]`, Open Graph/Twitter tags).
- **Arabic typography:** Arabic spans get Cairo (body) / Tajawal (headings & buttons) automatically via `[lang="ar"]`; RTL layout uses CSS logical properties, so adding sections should stay RTL-safe (prefer `margin-inline`, `padding-inline`, `inset-inline-*`).
- **Screenshots:** copy `assets/img/*.webp` files, then add a `<li class="shot-item reveal">` with a `.shot` button to the gallery in `index.html`. A shot button needs `data-full`, `data-caption-en`, `data-caption-ar`, `data-alt-en`, `data-alt-ar`, plus your own `aria-label`/`data-en`/`data-ar` for accessibility. The lightbox picks everything up automatically (the counter reads the number of `.shot` buttons).
- **Echo in 8 Realms:** keep it framed as *In development / Coming soon* only — no invented gameplay, platforms or dates until the studio announces them.

---

## Credits (UNION10 — Old Pc, Old Year)

- **Developers:** Ent2am & hzm.v
- **Testing:** Blackbar
- **Special thanks:** mikha and the برج الجوهرة server
- **Studio:** SideLight Studio

© 2026 SideLight Studio. All rights reserved.
