# Maison Noir — a perfume house, built as a front-end demo

![Maison Noir at work: the hero, a fragrance liked, the collection, and the cart drawer](docs/preview.gif)

A three-page storefront for an invented extrait de parfum house, in black, gold and silver.

**Live demo:** https://sabernasser-stack.github.io/maison-noir/

**This is a self-built demo by Eng Saber.** Maison Noir does not exist. The nine fragrances, the
prices, the stockists and the studio are invented. Nothing is for sale, no order can be placed and
no money is taken anywhere on this site.

## The three pages

- **Maison** (`index.html`) — hero, the three signature fragrances, the four families, the house.
- **Collection** (`collection.html`) — all nine fragrances, filter by family, search by note,
  a "Liked" filter, and a quick-look sheet with the note pyramid, wear meters and bottle sizes.
- **Atelier** (`atelier.html`) — how a bottle is made, stockists, and a contact form that validates
  and then says thank you without sending anything.

## The shop is a working demonstration

- **Likes.** A heart on every fragrance card and in the quick-look sheet. Likes are stored in
  `localStorage`, survive a reload and follow you across the three pages; the header badge counts
  them and the collection's "Liked" chip filters to them.
- **Cart.** Add from the quick-look sheet, with 30 / 50 / 100 ml pricing, quantity controls, a
  running subtotal, shipping (free over 120 €, otherwise 6 €) and a live total in a slide-out
  drawer. The cart persists in `localStorage`.
- **Checkout.** Three steps — details, delivery, payment — with validation, an order summary and
  an order confirmation screen with a demo order number.

**The checkout takes no payment.** It is a demonstration of the flow, not a shop. No card number
is sent anywhere (the card fields are never read by any script), no order is placed, nothing ships.
The page says so in the demo bar, in the checkout itself and on the confirmation screen.

## Interaction

- Fragrance cards tilt with the pointer, with a gold sheen crossing the glass.
- The quick-look sheet opens over the grid with the note pyramid and an animated price per size.
- Photography zooms slightly on hover; sections reveal as you scroll; the header compacts.
- Everything above works on touch as well as pointer, and every animation is disabled for visitors
  who ask for reduced motion (`prefers-reduced-motion`).

## Built with

Vanilla HTML, CSS and JavaScript. No framework, no build step, no dependencies. Data lives in
`js/data.js`; the shop logic in `js/store.js`.

```
index.html  collection.html  atelier.html
css/styles.css
js/data.js  js/store.js  js/site.js  js/collection.js  js/contact.js
img/        photography, three widths each (see CREDITS.md)
docs/       screenshots
```

## Screenshots

`docs/` holds the captures used to check the build: home, collection, atelier, the quick-look
sheet, the cart, the checkout and the confirmation, at 1280 px and at 390 px.

## Photography

Four photographs, all from Unsplash under the Unsplash License, credited per image in
[CREDITS.md](CREDITS.md) and in the caption on the page itself. Everything else — the bottles, the
note pyramids, the icons — is drawn in SVG and CSS in this repository.

---

Built by [Eng Saber](https://github.com/sabernasser-stack) · portfolio:
[Mostaql](https://mostaql.com/u/sabernasser) · [Fiverr](https://www.fiverr.com/saber_nasser) ·
[Freelancer](https://www.freelancer.com/u/sabernasser) · [LinkedIn](https://www.linkedin.com/in/saber-nasser-b3685740b)
