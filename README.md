# PANKH — Organic Period Care

Demo storefront for **PANKH**, a sanitary pad brand built as a fast, responsive static site (HTML, CSS, vanilla JS).

**Live Demo:** https://pankh-nine.vercel.app

## Features

- **Cinematic Hero & Scroll Story** — Cursor-tilting pink lotus, zoom transition into a night-city scene, intro preloader, floating rose-gold dust particles, and top scroll progress bar.
- **3-Pack Collection** — `Everyday` (₹199), `Midnight` matte black edition (₹279), and `Luxury` hexagonal box (₹349) with 3D hover tilt and cursor spotlight glow. *(Demo pricing)*
- **Product Detail Pages (`product.html`)** — Multi-photo gallery with keyboard arrows, fullscreen zoom lightbox, specs, quantity selector, `Add to cart`, and `Buy now`.
- **Interactive 5-Layer Explorer** — Click/tap layers or toggle between stacked and expanded views.
- **Quality Photo Hotspots** — Interactive pins highlighting the dispenser box, bio-wrapper, ultra-thin pad with wings, and organic cotton.
- **Find Your Pack Quiz** — 3-tap interactive recommendation flow with 1-click add to bag.
- **Private Cycle & Reorder Calculator** — 100% browser-only estimator for upcoming cycle dates, reorder reminders, next 3 cycles timeline, and `.ics` calendar download (zero data stored or sent).
- **Slide-Over Cart Drawer & Checkout (`cart.html`)** — Persistent `localStorage` cart (`pankh_cart_v1`), free-shipping progress bar (`₹499+`), demo promo codes (`PANKH10`, `FIRST50`), delivery validation, and demo payment options (UPI, Card, Net Banking, COD).
- **Trust, Brand Story, Comparison Table & FAQ** — Full brand narrative, comparison vs plastic pads, native accordions, and responsive footer with demo newsletter signup.
- **Social Sharing Ready** — Custom SVG favicon and Open Graph / Twitter preview banner (`images/og-preview.jpg`).

## Project Structure

```text
index.html        Main landing page
style.css         Landing page styles (dark-rose palette, GPU-composited animations)
script.js         Scroll story, layers, hotspots, quiz, cycle calculator, cart drawer
product.html      Product detail page template
product.css       Product page styles
product.js        Product catalog, gallery, lightbox, cart actions
cart.html         Full cart & demo checkout page
cart.css          Cart & checkout styles
cart.js           Cart totals, coupons, validation, demo checkout flow
images/           Optimized WebP/PNG/JPG/SVG assets
```

## Local Preview

Open `index.html` directly in a browser, or serve the folder with any static HTTP server (e.g. `npx serve .` or VS Code Live Server).

> **Note:** This repository is a **demo storefront**. Checkout, promo codes, and newsletter signups are simulated client-side — no real payments are processed or stored.
