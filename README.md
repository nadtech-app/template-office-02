# BuffMaker 3D

A Vietnamese 3D printing storefront built with the Next.js App Router and Tailwind CSS. It includes the homepage, catalog, product details, service pages, news, contact, cart, and search.

## Run locally

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). Run `npm run check` for lint, type checking, and a production build, then `npm start` to preview that build.

## Editing the storefront

- `src/data/` contains page content, menus, catalog data, and contact details.
- `src/components/sites/buffmaker3d/` contains the page templates and interactive controls.
- `public/images/` contains the local WebP assets. Fonts are in `public/fonts/`.
- The [route map](docs/research/buffmaker3d/routes.md) lists every local route and the three product details that link back to the source.

Cart items and reactions persist in the visitor’s browser. Orders, contact, and consultation requests open the visitor’s email app. The cart records delivery and payment preferences for follow-up by email.

## Rendered comparisons

Source is on the left in each comparison.

- Home [desktop](docs/research/buffmaker3d/comparison-home-desktop.webp) · [390px mobile](docs/research/buffmaker3d/comparison-home-mobile.webp)
- Catalog [desktop](docs/research/buffmaker3d/comparison-catalog-desktop.webp) · [390px mobile](docs/research/buffmaker3d/comparison-catalog-mobile.webp)
- Product [desktop](docs/research/buffmaker3d/comparison-product-desktop.webp) · [390px mobile](docs/research/buffmaker3d/comparison-product-mobile.webp)
- News [desktop](docs/research/buffmaker3d/comparison-news-desktop.webp) · [390px mobile](docs/research/buffmaker3d/comparison-news-mobile.webp)


## Scope and verification

The storefront has 68 crawled routes, including 10 product details and six news articles. The local catalog carries all 13 product cards. The original shop links on three cards lead to their source detail pages.

The clone uses NAD’s published contact details and links to NAD’s map location. The footer uses NAD’s published Facebook profile. Delivery addresses use text fields and shipping fees are confirmed by email. Product and news votes are local to the visitor’s browser.

The production check passed. All 68 crawl routes and a search query returned HTTP 200. Browser checks covered menu navigation, catalog filters, galleries, product options, cart persistence, and form validation.
