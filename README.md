# zemlicka

Personal professional website of Zemlicka – portfolio of web and software projects, development services, and AI workshops for companies.

Live at **https://zemlicka.hrot.org**.

## Stack

Plain static HTML and CSS, no build step and no dependencies. Hosted on GitHub Pages; the custom domain is set in `CNAME`.

## Structure

- `index.html` – the whole site (Czech).
- `styles.css` – styles (black, grey and light green #d4f26a; floating header, bento tiles with a pointer spotlight, pixel headings).
- `main.js` – small enhancements: interactive dot-matrix screen in the hero (reacts to the pointer and taps, cycles through the services), counters and filter with a sliding pill, headings that "decode" when they appear, navigation highlight and scroll progress, reveal on scroll, before/after slider, full-page viewer, copy-email button with a pixel burst. Optional; the site works without JavaScript and respects `prefers-reduced-motion`.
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
