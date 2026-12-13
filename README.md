# ergoplatform.org

The Ergo Platform website as a plain static site. Markdown and templates in, HTML out. There is no database and no server-side code, so there is nothing on the host to break into.

## How it works

1. Everything people read lives in `content/` as text files, one folder per language.
2. On every push to `main`, a GitHub Action runs `node build.js` and publishes the finished HTML to the `live` branch.
3. The web host serves a checkout of the `live` branch and updates itself with `git pull`.

```
content/<lang>/            pages, one file per page (index.md is the home page)
content/<lang>/blog/       blog posts (markdown)
content/<lang>/news/       news items (markdown header with title, date, link)
site/site.yml              languages, site address, repository address
site/i18n/<lang>.yml       menu, footer and button labels
site/partials/             header, footer and the community post screens
site/backdrops/, site/svg/ background art and icons used by the pages
static/                    files copied as they are (css, js, fonts, images)
community/                 who may publish community posts (see community/README.md)
build.js                   the generator
```

## Editing a page

Every page has an **Edit this page on GitHub** link in its footer. It opens the right file in GitHub's editor; change the text and open a pull request. See [CONTRIBUTING.md](CONTRIBUTING.md) for the details, including how to add a blog post, a new page or a new language.

## Running it locally

```bash
npm ci
```

```bash
npm run serve
```

Then open http://localhost:8080. Only Node.js 20 or newer is needed.

## Hosting

Serve the `live` branch from any static web server:

```bash
git clone --branch live --single-branch https://github.com/andrehafner/ErgoPlatform.git /var/www/ergoplatform
```

and update it on a timer:

```bash
git -C /var/www/ergoplatform fetch origin live && git -C /var/www/ergoplatform reset --hard origin/live
```

(`reset --hard` rather than `pull`, because each build replaces the `live` branch with a single fresh commit.) Point the server's "not found" page at `/404.html`.

## Community posts

Community members publish articles and announcements by minting a token from their own wallet; the site reads them straight from the Ergo blockchain. The rules, the on-chain format and how to add or revoke a member are in [community/README.md](community/README.md).

## Third-party code

The pages load no scripts from other hosts. Three libraries are bundled into `static/js/vendor/` for the community post screens: Fleet SDK (builds transactions), marked (markdown) and DOMPurify (sanitising). `npm run vendor` rebuilds them from the versions pinned in `package.json`.
