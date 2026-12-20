# fih's blog

Hugo site using the [PaperMod](https://github.com/adityatelange/hugo-PaperMod) theme.

## Where things live

| To change | Edit |
| --- | --- |
| Colours, fonts, spacing | `assets/css/extended/site.css` (tokens at the top of the file) |
| Code block colours | `assets/css/extended/code.css` |
| Home page layout | `layouts/index.html`, `layouts/partials/post-feature.html`, `assets/css/extended/home.css` |
| Loading screen, Falcon button, progress bar | `assets/css/extended/effects.css`, `assets/js/site.js` (artwork in `static/images/`) |
| A post row (home, writeups, tags) | `layouts/partials/post-item.html` |
| Header and menu | `layouts/partials/header.html`, `[[menus.main]]` in `hugo.toml` |
| Name line, intro text, social links | `author`, `intro` and `socialIcons` in `hugo.toml` |
| Fonts | the Google Fonts link in `layouts/partials/extend_head.html` |

The light and dark palettes are the two blocks of CSS variables at the top of
`site.css` (`:root` and `:root[data-theme="dark"]`). The accent colour is
`--accent`.

## Local preview

```
hugo server
```

Requires Hugo 0.146 or newer (the deploy workflow pins 0.158.0).
