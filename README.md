# StyleSphere — Fashion Experience

A fashion editorial showroom for ApexPlanet Software Pvt. Ltd. Internship Task 3, built with HTML5, CSS3, and vanilla JavaScript.

## Experience

- Asymmetrical editorial hero, layered glass-style detail, animated image reveal, considered typography, and hover zoom effects.
- Responsive layouts using CSS Grid, Flexbox, and mobile/tablet/desktop breakpoints.
- Seasonal lookbook carousel with automatic rotation, previous/next controls, slide indicators, dynamic image and captions, and pause/resume. Autoplay pauses when the browser tab is hidden and respects reduced-motion preferences.
- Product collection fetched with `async`/`await` from `https://dummyjson.com/products/category/womens-dresses?limit=10`, including loading/error states and a refresh control.
- Live text search, rating filter, and ascending/descending price sorting.
- Product details dialog with image, description, rating, price, and discount details.

## Run locally

Open `index.html` in a modern browser. An internet connection is required for the DummyJSON product API, Google Fonts, and editorial photography. If the browser restricts API requests from `file://`, serve this folder with any local static HTTP server and open its local address. No build step, framework, or dependency installation is needed.

## Files

- `index.html` — semantic page structure and accessible controls
- `style.css` — editorial design, transitions, responsive breakpoints, and reduced-motion styles
- `script.js` — product API, filtering/sorting, product dialog, and timed carousel
