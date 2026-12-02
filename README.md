# Personal site

A fast, typographic personal site and living CV with a WordPress-style browser editor and a visual (Word-style) equation editor.

**Stack:** Astro (static HTML) · KaTeX (maths rendered at build time) · Decap CMS (`/admin`) · MathLive (visual equation input) · self-hosted fonts (Source Serif 4, Inter, JetBrains Mono).

## Writing a post (day to day)

1. Go to `https://YOUR-DOMAIN/admin` and log in with GitHub.
2. **Writing → New Post**. Type as you would in WordPress.
3. Use the **+** button in the editor toolbar:
   - **∑ Equation**: opens a visual equation editor. Type `x^2`, `/` for fractions, `sqrt`, `sum`, `int`, `alpha`, or click the symbol buttons. Use **⌨ More symbols** for the full keyboard.
   - **Theorem / proof**: a boxed Theorem, Lemma, Definition, Proof (with ∎), Remark and so on. Theorems and definitions are numbered automatically.
4. **Inline maths:** type `$x^2$` straight into a sentence.
5. **Sidenotes:** write `[^1]` where the note should attach and `[^1]: the note text` at the bottom. On desktop it shows in the margin; on mobile you tap the number. You can do this in **Markdown** mode (toggle top-right of the editor).
6. Click **Publish → Publish now**. The site rebuilds and is live in about a minute.

Profile, links, "Now" and the whole CV are under **Profile & CV** in the admin. The CV page has a **Download PDF** button that prints a clean one-page version from the same data.

## Run locally

```bash
npm install
npm run dev        # site at http://localhost:4321
npm run cms        # (second terminal) lets /admin/index.html edit local files without GitHub
```

## Deploy (free, about 15 minutes, once)

1. **Put the code on GitHub:** create a repo and push this folder.
2. **Netlify:** go to app.netlify.com, choose *Add new site → Import from Git*, and pick the repo. Build settings are read from `netlify.toml`.
3. **Admin login (GitHub OAuth):**
   - GitHub → Settings → Developer settings → OAuth Apps → *New OAuth App*.
     Homepage: your site URL. Callback URL: `https://api.netlify.com/auth/done`.
   - Netlify → Site configuration → Access & security → OAuth → *Install provider* → GitHub, then paste the Client ID and Secret.
4. **Edit `public/admin/config.yml`:** set `repo: your-username/your-repo` and `site_url`.
5. **Edit `astro.config.mjs`:** set `site:` to your domain (used for RSS, sitemap and canonical URLs).
6. Optional: add a custom domain in Netlify (Domain management).

(Cloudflare Pages also works, but the admin then needs a small OAuth worker. Netlify is the zero-code option.)

## Where things live

| What | Where |
|---|---|
| Posts | `src/content/posts/*.md` |
| Projects | `src/content/projects/*.md` |
| Profile / CV data | `src/data/site.json`, `src/data/cv.json` |
| Colours, fonts, spacing | `src/styles/global.css` (tokens at the top) |
| Admin config and equation widget | `public/admin/config.yml`, `public/admin/widgets.js` |
| Theorem blocks and sidenotes | `src/plugins/` |

## Signature details

- A generative Lissajous mark seeded from each page's URL. Every post gets its own glyph, which is drawn on load.
- Tufte-style margin sidenotes.
- Numbered theorem, definition and proof blocks.
- Hover any equation to **Copy LaTeX**.
- **⌘K / Ctrl-K** (or `/`) command palette that searches everything and toggles the theme.
- Paper and ink light/dark themes with subtle grain.
- Living CV with a timeline and a print-to-PDF layout.
