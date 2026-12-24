# Farley Hill Masjid website

A plain HTML, CSS and JavaScript site. There is no build step: the files here are the site.

Prayer times load in the visitor's browser from
[luton-prayer-times-data](https://github.com/tan-ahmed/luton-prayer-times-data), so a new timetable
appears without redeploying.

## Before you share it

Fill in `config.js`: phone, email and bank details. While `showBlanks` is `true`, missing
details show as orange labels so the masjid can see what is needed. Set it to `false` to hide any that are
still blank when you launch.

## Run it

```bash
npm start   # opens a local server; double-clicking index.html will not work
npm test
```

## Put it online with GitHub Pages (free)

1. Create a **public** GitHub repo and push these files to `main`.
2. In the repo, go to **Settings > Pages**. Under **Build and deployment**, choose
   **Deploy from a branch**, then `main` and `/ (root)`.
3. Wait a minute and check the `github.io` address it gives you.

Then connect the domain:

1. On the same page, set **Custom domain** to `farleyhillmasjid.com` and save.
2. In Namecheap, open **Domain List > Manage > Advanced DNS**, remove the parking records and add:

   | Type | Host | Value |
   |------|------|-------|
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | `tan-ahmed.github.io` |

3. When GitHub says the DNS check passed, tick **Enforce HTTPS**.

It also works on Cloudflare Pages or Netlify: no build command, and the output folder is the root.

## Files

| File | What it is |
|------|------------|
| `config.js` | Contact details, bank details, Jummah times, feed address |
| `index.html`, `styles.css` | The page |
| `js/times.js` | Works out the next jama'ah, Fridays and month ends (tested) |
| `js/main.js` | Puts the times on the page |
| `img/app.webp`, `img/tv.webp` | Screenshots of the app and TV view, to replace when they change |
| `brand/` | Logo files |

Fonts are Kufam and Anek Latin, under the SIL Open Font License (`fonts/`).

`google791dea234ac9b37d.html` proves ownership to Google Search Console. Keep it, or the site loses access there.
