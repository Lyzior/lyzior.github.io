The site is published from the `gh-pages` branch. Push every change to both: `git push origin HEAD:main HEAD:gh-pages`

## How it is made

- `data/site.json` holds everything that is shown: places (`nodes`), pictures, articles, videos, links, words in 6 languages, design.
- `manage/build.js` makes every page from it. By hand: `node manage/build.js`, then commit. Never edit a generated page (list: `built` in `site.json`): it is overwritten.
- `splash.js`: the opening of the home page, 100 tarot cards drawn by code, one per visit. Look at one: `/?card=1` to `/?card=100`.
- `site.css`, `site.js`, `gallery.js`, `splash.js` are written by hand. `custom.css` is made by Manage, Design.
- A place with nothing in it is not shown.

## Manage (`/manage/`)

Private app to run the whole site from a phone: publish, edit, move, hide, design, files, history. Linked from nowhere, `noindex`, useless without the GitHub key, which stays in the browser, encrypted with the password. No password nor hash is stored here.
Files: `app.js` (screens), `core.js` (key, GitHub, pictures), `help.js` (free AIs of OVHcloud: writing, translation), `build.js`, `app.css`, `sw.js` (offline, sharing). When one changes, raise `V` in `sw.js` and the `?v=` numbers in `sw.js` and `index.html`.
Each action is one commit, signed "Lyzior", on `gh-pages`, then on `main`. Pull before working by hand.

The site is anonymous: only the name "Lyzior" appears, in pages, code and commits.
