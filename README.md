# Phonebase — Device Specs

A React and TypeScript device catalog. Search by model or chipset, filter by brand, and compare up to three devices across nine specifications. Comparison links restore the selected devices.

The React app uses a small **fictional catalog**. It runs without PHP, an API key, or live requests to GSMArena.

| Device catalog | Side-by-side comparison |
| --- | --- |
| ![React device catalog with a search field, brand filter, and six sample phones](docs/screenshots/react-catalog.png) | ![Three selected phones compared across nine specifications](docs/screenshots/react-comparison.png) |

## Run the React app

```bash
cd device-specs
npm ci
npm run dev
```

Use Node.js 20.19+ (20.x) or 22.12+. For static hosting, run `npm run build` in `device-specs/` and publish the generated `device-specs/dist/` directory.

## Legacy PHP viewer and JSON API

The original PHP app continues to live at the repository root. Its API routes are unchanged.

<p align="center">
  <img src="docs/banner.png" alt="Phonebase — phone specifications from GSMArena as a UI and JSON API" width="100%">
</p>

<h3 align="center">Type a brand, pick a model, read the full spec sheet — plus a JSON API for the same data.</h3>

<p align="center">
  <img alt="PHP 7.2+" src="https://img.shields.io/badge/PHP-7.2%2B-777BB4?logo=php&logoColor=white">
  <img alt="Composer" src="https://img.shields.io/badge/Composer-managed-885630?logo=composer&logoColor=white">
  <img alt="JSON API" src="https://img.shields.io/badge/API-JSON-38bdf8">
  <img alt="Status" src="https://img.shields.io/badge/status-2021%20%C2%B7%20legacy-64748b">
</p>

> **Legacy, 2021.** This is not a phone database: it queries GSMArena live on every request. It is kept as a reference for the scraping + JSON API pattern, not as a maintained service. It still runs: the screenshots below were captured from this codebase on PHP 8.5.

## Screenshots

| Home | Brand autocomplete |
| --- | --- |
| ![Home page](docs/screenshots/home-desktop.webp) | ![Brand autocomplete](docs/screenshots/brand-autocomplete.webp) |

| Spec sheet | Mobile |
| --- | --- |
| ![Samsung Galaxy F70 spec sheet](docs/screenshots/spec-sheet.webp) | ![Mobile home](docs/screenshots/home-mobile.webp) |

Captured from `php -S` with live GSMArena data (November 2026 build, Safari-style Chrome viewport 1440×900 and 390×844).

## What it is

Phonebase is a small PHP app with two faces:

1. **A single-page spec viewer** — brand autocomplete, model list, full spec sheet grouped the way GSMArena groups it (network, launch, body, display, platform, memory, cameras, battery…), share links, and deep links via `?q=<model-slug>`.
2. **A read-only JSON API** — the same three operations the UI uses, exposed for other clients.

Both are backed by `Mcdavidsh\Lib\GSMAPI\Gsm`, which fetches and parses GSMArena pages with cURL.

## Architecture

```mermaid
flowchart LR
  B[Browser] -->|autocomplete| A[core/controllers/lib/index.php]
  A -->|?brands| G[Gsm class]
  A -->|?query| G
  A -->|?slug| G
  G -->|cURL + simple_html_dom| S[(gsmarena.com)]
  S -->|HTML| G
  G -->|JSON| A
  A -->|JSON| B

  H[index.php] -->|PHP-rendered shell| B
  I[install/] -->|writes config.json| H
```

## API

All endpoints are `GET`, return `application/json`, and allow CORS from any origin.

| Endpoint | Returns |
| --- | --- |
| `core/controllers/lib/index.php?brands=1` | Brand list for the autocomplete |
| `core/controllers/lib/index.php?query=<brand or model>` | Search results |
| `core/controllers/lib/index.php?slug=<model-slug>` | Full detail for one model |

```bash
# brands
curl -s "https://your-host/core/controllers/lib/index.php?brands=1"

# search
curl -s "https://your-host/core/controllers/lib/index.php?query=samsung%20galaxy"

# detail
curl -s "https://your-host/core/controllers/lib/index.php?slug=samsung_galaxy_s21-10686"
```

Detail responses contain `title`, `img`, and spec groups keyed by the GSMArena table headers, each a list of label/value pairs.

## Features

- Brand autocomplete and model search with no database required
- Full spec sheet rendered in collapsible groups, with key specs surfaced first
- Social share links and `?q=` deep links
- JSON API with CORS enabled
- Installer wizard for site name, tagline, URL and newsletter opt-in
- Bootstrap 5 + jQuery UI + Select2 front end, all vendored locally

## Requirements

- PHP **7.2+** with `curl`, `json` and `zip` extensions, served by Apache (the `.htaccess` maps `.html`/`.htm` to PHP)
- Composer
- Outbound HTTPS access to `gsmarena.com`

## Setup

```bash
composer install
```

1. Serve the repository root with Apache (a document root, not a subfolder, is assumed by the asset paths). For a quick local run, the built-in server is enough:

   ```bash
   php -S 127.0.0.1:8000 -t .
   ```

2. Open `/install/` and fill in the application name, tagline and URL.
3. The wizard writes `../config.json` and redirects to the site root.
4. `config.json` is empty in this checkout, which is what the installer expects. If you skip the wizard, create it by hand:

   ```json
   { "sitename": "Phonebase", "tagline": "Phone specifications, fast", "siteurl": "http://127.0.0.1:8000/" }
   ```

No database is created or needed.

## Compatibility

Verified on **PHP 8.5** with the built-in server. Three small fixes were needed for that:

- Dynamic properties (`$simbol`, `$kata`) are declared, removing PHP 8.2+ deprecation notices.
- The class logs errors instead of printing them, so warnings no longer corrupt JSON responses.
- Scraper parsing is null-safe and no longer aborts when a paginated brand page has no `.makers` block; the first brand in the list also matches correctly (`array_search` returning `0` was treated as "not found").

GSMArena keeps changing its markup, so treat any scraper failure as expected bit rot rather than a regression.

## Dependencies

From `composer.json` / `composer.lock`:

| Package | Use |
| --- | --- |
| `visualappeal/php-auto-update` | Present but not wired into a visible update flow |
| `mervick/aes-everywhere` | Present; not referenced by the visible code |
| `monolog/monolog`, `desarrolla2/cache`, `composer/semver` | Transitive |

Vendored (not Composer): `simple_html_dom.php`, Bootstrap 5, jQuery, jQuery UI, Select2, Fancybox, Notiflix.

## Legal and operational notes

- **Specs and images belong to GSMArena.** The app scrapes their public pages; use it for personal or educational purposes, keep request volume low, and respect their terms. Do not republish scraped content commercially.
- The scraper breaks whenever GSMArena changes its markup — parsing is positional, not schema-based.
- Every request is a live scrape, so latency and availability track GSMArena.

## Security notes

- `CURLOPT_SSL_VERIFYPEER` and `VERIFYHOST` are disabled in the scraper.
- Errors are logged, not printed, but nothing rate-limits outbound requests.
- The installer is reachable until `config.json` exists; it also posts the email/newsletter opt-in to a hard-coded third-party endpoint (`api.softhood.net`).
- `.htaccess` treats `.html` as PHP, which widens the upload/handler surface if you add file uploads.
- Vendored `simple_html_dom` is unmaintained.

## License

`composer.json` declares `proprietary`. GSMArena content is not licensed by this repository.
