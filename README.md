# zemlicka

Personal professional website of Zemlicka – portfolio of web and software projects, development services, and AI workshops for companies.

Live at **https://zemlicka.hrot.org**.

## Stack

Plain static HTML and CSS, no build step and no dependencies. Hosted on GitHub Pages; the custom domain is set in `CNAME`.

## Structure

- `index.html` – the whole site (Czech).
- `styles.css` – styles (black and white, pixel accents).
- `main.js` – small enhancements: navigation highlights the current section, scroll progress bar, reveal on scroll, before/after slider, full-page viewer, project filter, copy-email button, interactive pixel mark. Optional; the site works without JavaScript and respects `prefers-reduced-motion`.
- `fonts/` – self-hosted Jersey 15 (pixel headings and numbers), Doto (large dot-matrix numbers) and Geist (body text) (SIL Open Font License, see the `OFL-*.txt` files in `fonts/`).
- `img/` – portfolio screenshots (WebP).
- `404.html` – not-found page.
- `og.png`, `apple-touch-icon.png` – share preview and home-screen icon.
- `robots.txt`, `sitemap.xml` – for search engines.
- `favicon.svg` – pixel icon.
- `CNAME` – custom domain for GitHub Pages.
- `.nojekyll` – serve files as-is, without Jekyll processing.

## Local preview

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.
