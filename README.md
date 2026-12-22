# Maison Noir

A three-page perfume-house site in black and silver: nine fragrances, a note pyramid you can open, and a three-vial discovery set.

**Live demo:** https://sabernasser-stack.github.io/maison-noir/

![Maison Noir home page](docs/preview.png)

## What this is

A **self-built demo by Eng Saber**, made to show front-end and interface work. Maison Noir is an invented house. The fragrances, the notes, the prices, the shops and the studio address are all invented, and nothing on the site can be bought. It is not client work and it is not a real brand.

## What it demonstrates

- **Three real pages** on one stylesheet and one navigation: `index.html`, `collection.html`, `atelier.html`.
- **A filterable collection**: nine fragrances, filter by family, search across names and every note, with a live result count and an empty state.
- **A note-pyramid detail view** that opens over the page: top, heart and base notes, longevity and sillage meters, three bottle sizes with the price recalculated per size, and a close on Escape, on the backdrop, or on the button.
- **A discovery set**: adding a fragrance increments a counter in the header (max three vials), remembers the choice across pages in the same tab, and shows a toast. Adding the same fragrance twice is blocked.
- **Deep links**: `collection.html#cendre` opens that fragrance's detail view directly, which is how the home page cards link into the collection.
- **A contact form** with real validation: name length, email shape, message length, per-field error text, and a success panel. It sends nothing.
- **Responsive down to 390px**: single-column cards, stacked form, a slide-down mobile drawer, 44px tap targets.
- **No image files at all.** The bottle is one inline SVG symbol reused everywhere, and every glow, halo and shadow is CSS.

## Pages

| Page | What is on it |
| --- | --- |
| `index.html` | Hero with the bottle, three signature fragrances, the four families, the house story |
| `collection.html` | Nine fragrances with family filters, note search, and the detail overlay |
| `atelier.html` | How a bottle is made, a quote from the nose, stockists, and the contact form |

## Screenshots

| Home, desktop | Home, 390px |
| --- | --- |
| ![Home](docs/preview.png) | ![Home on a phone](docs/preview-mobile.png) |

| Collection, desktop | Detail view |
| --- | --- |
| ![Collection](docs/collection.png) | ![Note pyramid](docs/note-pyramid.png) |

| Atelier, desktop | Collection, 390px |
| --- | --- |
| ![Atelier](docs/atelier.png) | ![Collection on a phone](docs/collection-mobile.png) |

## Files

```
index.html          the house: hero, signatures, families, story
collection.html     the nine fragrances, filters, search, detail overlay
atelier.html        how it is made, stockists, contact form
css/styles.css      all styling, one file, palette in custom properties
js/data.js          the nine fragrances and the three bottle sizes
js/site.js          nav drawer, reveal-on-scroll, signature cards, discovery set, toast
js/collection.js    filtering, search, note pyramid overlay, size and price switching
js/contact.js       contact form validation
docs/               screenshots used in this README
```

## Run it locally

No build step and no dependencies:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`.

## Notes

- Fonts come from Google Fonts (Cormorant Garamond, Inter). Everything else is hand-written HTML, CSS and vanilla JavaScript.
- The bottle is a single `<symbol>` in each page, referenced with `<use>`, so nine product cards cost one piece of artwork.
- Prices are in euro and are fictional. The demo banner at the top of every page says so.

---

Built by **Eng Saber** — front-end developer and UI designer.
[Mostaql](https://mostaql.com/u/sabernasser) · [Fiverr](https://www.fiverr.com/saber_nasser) · [Freelancer](https://www.freelancer.com/u/sabernasser) · [LinkedIn](https://www.linkedin.com/in/saber-nasser-b3685740b)
