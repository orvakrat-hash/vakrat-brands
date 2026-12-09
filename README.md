# Vakrat Brands

- `index.html` – the store (hero, about, catalog, quality-video teaser, reviews strip, FAQ, cart and checkout).
- `quality.html` – quality videos page. `reviews.html` – customer reviews page.
- `common.js` – shared code for the pages (header, nav, data loading, escaping).
- `admin.html` – content management: products, categories, videos, reviews, FAQ, site texts, hero image, top bar and shipping prices. Publishes straight to this repo (needs a fine-grained GitHub token with Contents: Read and write).
- `products.json` – `categories`, `settings`, `texts` (overrides for any element with `data-t` in the HTML pages), `videos`, `reviews`, `faq` and `products`.

To make another piece of text editable, add `data-t="unique.key" data-tl="label shown in admin"` to the element (text only, no child elements).
Uploaded videos go to `videos/`, images to `images/`.
