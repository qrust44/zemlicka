# zemlicka

Personal professional website of Zemlicka – portfolio of web and software projects, development services, and AI workshops for companies.

Live at **https://zemlicka.hrot.org**.

## Stack

Plain static HTML and CSS, no build step and no dependencies. Hosted on GitHub Pages; the custom domain is set in `CNAME`.

## Structure

- `index.html` – the whole site (Czech).
- `styles.css` – styles, with automatic light/dark mode.
- `favicon.svg` – site icon.
- `CNAME` – custom domain for GitHub Pages.
- `.nojekyll` – serve files as-is, without Jekyll processing.

## Local preview

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.
