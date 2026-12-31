# advancedinventorybd

The website of **Advanced Inventory BD**, a lab for apps, games and research: https://advancedinventorybd.com/

Plain HTML and CSS, plus one small script for the notebook, with no build step, served by GitHub Pages from the root of `master`.

## See it on this computer

```bash
python3 -m http.server 8000     # then open http://localhost:8000/
```

## What is on the page

One notebook, with six topics. Each has a tab on the notebook's edge and its own link:

| Topic | Link | Left page | Right page |
| --- | --- | --- | --- |
| Register | `#register` | Headline and what the lab is | List of projects and their status |
| Investment | `#investment` | About the app, with links | Screenshots |
| Hishab Nikash | `#hishab-nikash` | About the app, with links | Screenshots |
| Twenty-Nine | `#twenty-nine` | About the game, with links | Screenshots |
| The lab | `#lab` | What the lab does | Projects by kind, and copyright line |
| Contact | `#contact` | Short invitation to write | The message form |

How it moves:

- **On load** the notebook is closed. The first scroll, or a click on it, opens it. Scrolling back to the top closes it.
- **Scrolling** closes the notebook and reopens it at the next topic; scrolling up does the same in reverse.
- **Clicking** a tab, or a project's name, keeps the notebook open and turns a page straight to that topic.
- **A link to a topic**, such as `/#investment`, opens the notebook there.
- **Without the notebook:** with reduced motion, no JavaScript, or a window too small for the text, all pages lie open one after another.

## Files

| File | What it does |
| --- | --- |
| `index.html` | All the words and links |
| `assets/site.css` | The look, including the closed book |
| `assets/site.js` | Opening, closing and page turns. Also adds the cover, tabs and bookmark |
| `assets/img/` | Logo, link preview (`og.png`), cloth texture, project icons and screenshots |
| `assets/fonts/` | Fonts and their licences |
| `404.html` | "Page not found" |
| `CNAME`, `.nojekyll` | GitHub Pages settings: the domain, and serving the files as they are |
| `robots.txt`, `sitemap.xml` | For search engines |

After changing `site.css` or `site.js`, raise the `?v=` number in `index.html` and `404.html`, so browsers fetch the new file.

## Add a project

List a project only once people can open it.

1. In `index.html`, add a row to the register, linking to the project's id.
2. Copy a project's `<section class="spread">` and place it before "The lab". Give it its own id, class and `data-name`
   (the text on its tab), and put its screenshots in `assets/img/`.
3. Add the project to the list in "The lab".
4. In `assets/site.css`, give it colours: `--brand`, `--btn-hover` and `--plate` on its class, `--tab` on its tab,
   `--mark` for the bookmark, and a desk colour under `.live .binder[data-at=…]`.
5. In the same file, raise the height of `.live .binder` by `100vh` and `100svh`. It is 100 per topic, plus 40 for the
   closed notebook at the top.

Keep the words short. If any page's text does not fit, the whole site falls back to pages laid out one after another.

## Design

A shop's red-cloth ledger (*lal khata*): the lab's inventory is its own work.

- **Colours:** desk `#2A070E`, cloth red `#A81529`, dark red `#8E0F20`, paper `#FDFBF7`, ruled lines `#E6C6CA`, ink `#1C1A20`, ballpoint blue `#27408B`.
- **Type:** Tiro Bangla for headings, Anek Bangla for text, self-hosted (SIL Open Font License).
  `tiro-bangla-bengali.woff2` holds only the letters of "মালামালের খাতা"; get a new one from Google Fonts if the Bangla text changes.
- **The closed book:** spine, thread, corners and label are drawn in CSS over `cloth.webp`, a seamless texture.
- **Projects** keep their own brand colours, icons and screenshots, copied from their own site repos.

## Go live

The Contact page shows the message form from `contact.advancedinventorybd.com`, a separate project (`app-contact-page`), in a frame.
**That form must allow this site to frame it before this site goes live**, or the page stays empty. On `localhost`, the frame
uses the form's local server instead (`npm run dev` in that project). The domain is registered at Spaceship,
but its DNS has been at Cloudflare since 2026-12-31: make DNS changes there.

1. GitHub Pages needs a public repo, or a paid GitHub plan for a private one.
2. Settings > Pages: deploy from branch `master`, folder `/ (root)`. The custom domain comes from `CNAME`.
3. At Cloudflare, replace only the `@` and `www` records with these, each set to "DNS only" (grey cloud) so GitHub can issue
   its certificate. **Leave every other record alone**: `api`, `mail` and its subdomains, `contact`, `cf-bounce`, MX and TXT.

   | Type | Host | Value |
   | --- | --- | --- |
   | A | `@` | `185.199.108.153` |
   | A | `@` | `185.199.109.153` |
   | A | `@` | `185.199.110.153` |
   | A | `@` | `185.199.111.153` |
   | CNAME | `www` | `<owner of this repo>.github.io` |

4. When GitHub has issued the certificate, tick "Enforce HTTPS".
