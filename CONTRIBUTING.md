# Contributing

Changes are made by pull request. Once a pull request is merged into `main`, the site rebuilds itself within a few minutes.

## Fix or change text on a page

1. Open the page on the site and click **Edit this page on GitHub** in the footer.
2. Edit the text. Leave the surrounding `<div class="…">` tags alone unless you mean to change the layout.
3. Describe the change and open the pull request.

Each language has its own copy: `content/en/discover.md` is the English Discover page, `content/de/discover.md` the German one. A page that is missing in a language falls back to English.

### Why some pages are HTML

The designed pages (home, discover, ecosystem, get ERG, community, wallet app) were carried over from the previous site and keep its layout, so their files contain HTML with the text inline. Plain pages (legal, privacy policy), blog posts, news items and any new page are ordinary markdown.

Inside any page you can use:

| Write | Result |
|---|---|
| `{{lang}}` | the language code of the page, for links: `/{{lang}}/discover/` |
| `{{svg name}}` | the drawing in `site/svg/name.svg` |
| `{{t key}}` | a label from `site/i18n/<lang>.yml` |
| `{{latest-posts}}` / `{{latest-news}}` | cards for the three newest blog posts / news items |

## Add a blog post

Create `content/<lang>/blog/<year>-<month>-<day>-short-title.md`. The file name becomes the address.

```markdown
---
title: My post
date: 2026-01-31
author: Ergo Platform
authorPhoto: /img/uploads/logotype_white.svg
blogPhoto: /img/uploads/my-picture.png
tags:
  - Building Ergo
---
The text of the post, in markdown.
```

Put pictures in `static/img/uploads/`.

## Add a news item

Create `content/<lang>/news/<date>-short-title.md` with only a header:

```markdown
---
title: Something happened
date: 2026-01-31
subtitle: One or two sentences.
link: https://example.org/the-full-story
---
```

## Add a new page

Create `content/en/my-page.md`. It appears at `/en/my-page/` (and in every other language, in English, until translated).

```markdown
---
title: My page
description: One sentence for search engines.
---
Markdown text.
```

## Menus, footer and buttons

Their labels are in `site/i18n/<lang>.yml`. Their structure is in `site/partials/header.html` and `site/partials/footer.html`.

## Add a language

1. Add it to `languages:` in `site/site.yml`.
2. Copy `site/i18n/en.yml` to `site/i18n/<code>.yml` and translate it.
3. Copy the pages you want to translate from `content/en/` to `content/<code>/`.

## Look and feel

`static/css/site.css` is the theme carried over from the previous site (compiled, so treat it as read-only). Put new styles in `static/css/extra.css`.
