# zemlicka

Personal professional website of Zemlicka – portfolio of web and software projects, development services, and AI workshops for companies.

Live at **https://zemlicka.hrot.org**.

## Stack

Plain static HTML and CSS, no build step and no dependencies. Hosted on GitHub Pages; the custom domain is set in `CNAME`.

## Structure

- `index.html` – the whole site (Czech).
- `styles.css` – styles: black base, fluorescent green #39ff14 as the accent, each project with its own colour; projects as an accordion, a separate AI workshops section, gentle fades on scroll.
- `main.js` – small enhancements: fade-in on scroll, navigation highlight, opening a project from a link, before/after slider, full-page viewer, copy-email button. Optional; the site works without JavaScript (projects are native `<details>`) and respects `prefers-reduced-motion`.
- `fonts/` – self-hosted Archivo, a variable font whose width axis gives both the condensed headings and the body text (SIL Open Font License, see `fonts/OFL-Archivo.txt`).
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
