# Second Pour

A responsive, five-screen specialty coffee shop for the Quickeee engineering assignment. The catalogue, offers, addresses and payments are simulated locally. Use fictional details only.

[Desktop catalogue](screenshots/desktop-01-shop.jpg) · [Mobile catalogue](screenshots/mobile-01-shop.jpg) · [All ten screenshots](screenshots/)

## Run locally

Tested with Node.js 24.21.0 and npm 11.19.0. On a fresh clone, run `npm ci` once. Start the development server with `npm run dev` and open the URL printed by Vite. No API keys or environment file are required.

| Command | Purpose |
| --- | --- |
| `npm run typecheck` | Check strict TypeScript without emitting files |
| `npm test` | Run pricing, validation and component tests |
| `npx playwright install chromium` | Install the browser once for end-to-end tests |
| `npm run e2e` | Run desktop and mobile Chromium journeys on port 5188 |
| `CAPTURE=1 npm run e2e` | Refresh the screenshot set on Linux or macOS |
| `npm run build` | Type-check and generate the static site in dist |
| `npm run preview` | Serve a completed build locally |

An existing compatible Chromium executable can be selected with `CHROMIUM_PATH`. For static deployment, serve dist and rewrite client routes to index.html. A Vercel rewrite is included.

## Try the flow

1. Add Yirgacheffe as whole bean and increase the quantity to two. Refresh the bag. The subtotal should stay at ₹1,200.
2. Apply POUR15. Expect ₹180 off, free delivery and ₹1,020 payable. Reduce the quantity to one to see the coupon removed and ₹49 delivery added.
3. At checkout try an invalid PIN, then use the saved fictional address. For a failed UPI attempt use `fail@upi`. Retry with `demo@upi` or choose an app.
4. For cards use a built-in Visa, Mastercard or RuPay preset, a future MM/YY, CVV 123 and a fictional name. Only the three demo numbers are accepted. The bank picker and cash on delivery are also simulated.
5. Refresh the receipt to verify it survives. Continue shopping to reset the flow.

## Design and engineering decisions

The warm palette and illustrated landscape echo printed coffee packaging. Product colours help distinguish origins. The checkout uses simpler panels and keeps the final amount visible in a desktop sidebar or a mobile payment bar.

React, strict TypeScript and Vite keep the app static. React Router handles direct screen visits. The reducer and context share a small bag model while payment inputs stay local. Tailwind CSS v4 runs through the Vite plugin. The theme and inclusive breakpoints live in `src/styles.css`. Shared controls use Tailwind component styles and the original browser defaults are preserved by omitting Preflight. Custom CSS handles the illustration masks and motion. The images were generated for this project. DM Sans and Bricolage Grotesque are bundled via Fontsource, with icons from Lucide.

- The catalogue stores whole rupees. The pricing function converts to integer paise and rounds percentage savings once. Offer minimums and free delivery use the pre-coupon selling subtotal. Exactly ₹999 still incurs ₹49 delivery. COD uses the final payable amount and requires less than ₹5,000.
- Local storage holds bag lines and a coupon code. Session storage holds a mock receipt so checkout can safely clear the bag on confirmation. A completed order cannot be paid again by navigating back. Payment fields and address edits are never persisted by the app.
- Offer dates are fixtures. FIRSTCUP is expired by design. The other four run through 31 December 2028 in India.
- The browser checks use desktop and mobile viewport sizes in Chromium. Further work would include real-device and screen-reader testing, smaller image downloads, and testing with more browsers.

## Component map

- `src/app/Layout.tsx` owns the header, grind guide and persistent footer.
- `src/features/Catalog.tsx` handles catalogue state and filtering. `ProductCard.tsx` renders each result.
- `src/features/Bag.tsx`, `Coupons.tsx` and `Success.tsx` own their respective screens.
- `src/features/checkout/Checkout.tsx` coordinates submission. Address editing, payment fields and the responsive summary are separate components.
- `src/shared/` contains the reusable button, dialog, product artwork, navigation and order breakdown.
- `src/domain/` contains the pricing and validation rules. Styling changes should leave these modules untouched.

The original assignment plan is retained as a planning record. The Tailwind migration supersedes its CSS Modules proposal.

## Visual regression checks

Run `npm run test:visual` separately from the functional journeys. The 24 reference captures come from the pre-migration version in Linux Chromium. Font rendering varies by operating system and browser version. Use a matching environment for pixel comparisons. Review differences in `test-results/` before updating any snapshots.

The checks fix the clock and hide transient notices and the random receipt ID line. They compare the catalogue across eight widths, plus the bag, offers, checkout, payment forms, dialogs and receipt. Two blurred dialog backdrops allow a small colour tolerance. Layout changes still fail the test.
