# zemlicka

Personal professional website of Zemlicka – portfolio of web and software projects, development services, and AI workshops for companies.

Live at **https://zemlicka.hrot.org**.

## Stack

Plain static HTML and CSS, no build step and no dependencies. Hosted on GitHub Pages; the custom domain is set in `CNAME`.

## Structure

- `index.html` – the whole site (Czech).
- `styles.css` – styles (black and white, pixel accents).
- `main.js` – small enhancements: scroll reveal and the hero pixel field. Optional; the site works without JavaScript and respects `prefers-reduced-motion`.
- `fonts/` – self-hosted Geist, Geist Mono and Silkscreen (SIL Open Font License, see the `OFL-*.txt` files in `fonts/`).
- `favicon.svg` – pixel icon.
- `CNAME` – custom domain for GitHub Pages.
- `.nojekyll` – serve files as-is, without Jekyll processing.

## Local preview

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.
