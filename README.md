# Vakrat Brands

- `index.html` – the store. Everything editable comes from `products.json`.
- `admin.html` – content management: products, categories, site texts, shipping prices. Publishes straight to this repo (needs a fine-grained GitHub token with Contents: Read and write).
- `products.json` – `categories`, `settings` (shipping prices), `texts` (overrides for any element with `data-t` in `index.html`) and `products`.

To make another piece of text editable, add `data-t="unique.key" data-tl="label shown in admin"` to the element (text only, no child elements).
