# Quickeee engineering assignment — five-day build plan

**Recommendation** — Build one responsive React + TypeScript storefront with Vite. Use Node.js and npm for local development, tests and the production build. Deploy static files. The brief explicitly rules out a backend, so skip Express, a database and payment integrations.

**Status** — Planning only. The store concept, conventions and tools below are proposals. The project location and final branding are open. The five-day window starts with the original assignment message. Confirm the deadline from that message, not the PDF creation date.

## 1. What will make this submission stand out

Quickeee asks for five connected screens. A reviewer should be able to add two variants, change a quantity, see an offer become unavailable, refresh, and pay exactly the amount the bag promised. Make that journey the demo.

| Review weight | Evidence to show |
| --- | --- |
| Visual craft · 30% | A recognizable storefront, coordinated photography, deliberate typography and polished loading, empty, error and success states |
| Functionality · 25% | One tested pricing calculation, useful validation messages, reliable persistence and protection against duplicate orders |
| Code quality · 20% | Small feature components, typed fixtures, pure business rules and a clear boundary around browser storage |
| Reasoning, README and Git history · 15% | Record decisions as they happen, commit working increments and explain trade-offs in the review |
| Responsiveness and accessibility · 10% | Test at 360–1440 px, complete checkout by keyboard and check screen-reader announcements |

Finish every required interaction before adding extras. If time gets tight, cut wishlist, carousels, saved cards, receipt downloads and elaborate motion first.

## 2. Proposed design direction — Second Pour

An Indian specialty coffee shop selling 12 coffees from a small set of roasters. Each product offers **whole bean, espresso grind or filter grind** at the same price for a 250 g bag. Grind choice makes variant editing meaningful and keeps the pricing model easy to explain.

- **Listing** — Use a warm paper background, espresso text, a strong cobalt action colour and large, tightly cropped product photographs. Give each coffee a small printed label with its origin and tasting notes. Start the product grid near the top. Avoid a large promotional banner that pushes shopping below the fold.
- **Bag and coupons** — Repeat the coffee label on line items. Use a receipt-style breakdown with aligned figures and plain-language savings. Show the exact shortfall beside each locked offer.
- **Checkout and success** — Quiet the colour palette, keep the amount prominent and use a short stamp animation on the confirmation receipt. Respect reduced motion.
- **Responsive behaviour** — At 360 px use two compact product columns if labels and prices fit, with a full-width variant sheet. At desktop use up to four columns and a sticky summary beside checkout. Test intermediate widths and zoom. Let the grid collapse when text needs more space.
- **Assets** — Source free, cohesive photos from Unsplash or Pexels, keep a credit and source log, and serve optimized local copies. Check image availability on day one before committing to the concept. Use original label artwork to tie the set together.

Page 2 includes a conditional authorship footer. Flag it for the applicant to review before submission. Keep the actual name and attribution accurate, and reserve space above any fixed footer so it cannot cover checkout controls.

## 3. Stack and boundaries

| Choice | Why it earns its place |
| --- | --- |
| React + TypeScript in strict mode | Model variants, coupon types and payment states explicitly. Share the same summary and money formatter across screens. |
| Vite + npm + Node.js | One development command, a lockfile and a static production build. Record the tested Node version in the README. |
| React Router | Five addressable routes with working Back, refresh and empty-state redirects. Configure the host to serve the app on direct route visits. |
| CSS Modules + CSS custom properties | Own the typography, spacing, focus styles and responsive layouts without spending time restyling a UI kit. |
| React reducer + context | A small set of bag actions is shared across screens. Keep form inputs and visual toggles local. |
| Local JSON + browser storage | Repeatable catalogue and coupon scenarios without an external API. Persist only bag lines and the applied code in localStorage. |
| Vitest + React Testing Library + Playwright | Cover calculations cheaply, test form behaviour, then run one complete browser journey on mobile and desktop. |
| Vercel static hosting | Early preview and a public submission link. Check the deployed build from a fresh browser session. |

Implementation references — [React reducer and context](https://react.dev/learn/scaling-up-with-reducer-and-context) and [Vite static deployment](https://vite.dev/guide/static-deploy.html).

### Proposed code organization

| Location | Responsibility |
| --- | --- |
| `src/app/` | Routes, layout, provider and route guards |
| `src/features/{catalog,bag,coupons,checkout,success}/` | Screen components, local interactions and form validation |
| `src/domain/` | Types, bag reducer, pricing, offer eligibility and order creation. No React or storage access. |
| `src/data/` | Products, offers, fictional addresses, bank list and mock payment adapter |
| `src/shared/` | Money formatting, storage adapter, accessible controls and reusable order summary |
| `tests/e2e/` | Browser journeys. Keep unit tests beside the rules they verify. |

**Data flow** — Load fixtures, restore validated bag lines, derive a quote, then render it everywhere. Keep product ID, variant ID and quantity per line. Merge matching pairs, including after a variant edit. Sum quantities for the header badge. Ignore obsolete IDs and invalid quantities on restore. If storage is unavailable, continue in memory and warn that refresh may lose changes.

Store no calculated totals in the bag. At confirmation, freeze a separate mock receipt containing item descriptions, quantities, prices, discounts, delivery, amount, method label, order ID and timestamps. Keep it in sessionStorage for success-page refresh. Exclude addresses, account identifiers and payment inputs. Guard against replay through Back or refresh. Continue shopping clears the bag, coupon and receipt and returns to the listing.

## 4. Screen acceptance checklist

### 01 · Catalogue · `/`

- [ ] Show at least 12 products. Every card has an image, brand, name, selling price, struck-through MRP and discount percentage.
- [ ] Sort by price ascending, price descending and highest discount. Filter by roast level. Include a clear-filters action when nothing matches.
- [ ] Require a grind selection before adding. Confirm the change and update the live bag count. Support loading, empty and failed-load states with recovery.

### 02 · Bag · `/bag`

- [ ] Show image, name, editable variant, selling price, quantity controls and remove. Disable decrement at one and give removal a clear label.
- [ ] Show total MRP, product discount, coupon savings, delivery and payable amount. Display the remaining spend for free delivery.
- [ ] Link to offers, show and remove the applied code, and explain any automatic removal. An empty bag offers a direct return to shopping.

### 03 · Coupons · `/coupons`

- [ ] Each offer has a code, title, description, minimum spend and expiry. Show Available and Unavailable groups with specific reasons.
- [ ] Support fixed and capped percentage discounts. Applying a valid code replaces the previous one and returns to the updated bag.
- [ ] Trim and normalize manual entry. Explain blank, unknown, expired, already applied and below-minimum codes. Preserve the existing valid coupon after a failed attempt.

Proposed fixtures use mock dates relative to a fixed test clock in tests. Set explicit expiry dates for the deployed demo and check them before submission.

| Code | Offer | Minimum | Demo state |
| --- | --- | ---: | --- |
| BREW50 | ₹50 off | ₹499 | Entry offer |
| POUR15 | 15% off up to ₹300 | ₹999 | Percentage and cap |
| ROAST200 | ₹200 off | ₹1,499 | Competes with POUR15 |
| STOCKUP | 20% off up to ₹500 | ₹2,499 | Higher threshold |
| FIRSTCUP | ₹100 off | ₹699 | Intentionally expired |

### 04 · Checkout · `/checkout`

- [ ] Show a fictional saved address. Allow selection, editing and adding a valid address. Require recipient, street, city, state, six-digit Indian PIN and valid phone. Keep edits in memory.
- [ ] Keep the summary and exact payable amount visible in a sticky mobile bar with expandable details and a desktop side panel. Check the on-screen keyboard and bottom spacing.
- [ ] **UPI** — Offer Google Pay, PhonePe, Paytm or manual ID entry. Require an app choice or a well-formed ID with a nonempty handle on both sides of a single @.
- [ ] **Card** — Group digits in fours, detect Visa, Mastercard and RuPay for documented test numbers, validate number, MM/YY expiry, CVV and name. Show fake test values alongside the form. Accept only demo cards. Never transmit, log or persist payment fields. Clear them on method change or exit.
- [ ] **Net banking** — Show popular banks and a full mock list using one selected bank. **COD** — Allow only below ₹5,000 and explain the disabled state.
- [ ] Label the entire experience as simulated. Disable Pay until the address and chosen method are valid. Show the exact amount on the button. For COD use “Place order · ₹X due on delivery”.
- [ ] Recheck the quote at submission. If it changed, show the revised amount for confirmation. Lock submission immediately during processing, including Enter and double taps. Send only a mock outcome and method label to the simulator.

### 05 · Success · `/success`

- [ ] Show a brief animated confirmation, order ID, date and time, payment method, amount paid, item summary and estimated delivery date. For COD clearly distinguish ₹0 paid from the amount due.
- [ ] Continue shopping resets the completed flow. Direct visits without a receipt offer a safe route back. Block checkout with an empty or already completed bag.

## 5. Pricing contract and edge cases

The brief specifies free delivery **above ₹999**, ₹49 otherwise, and COD **under ₹5,000**. It leaves the calculation basis and rounding open. Document these proposed decisions in the README.

1. Use integer paise. Format all prices with Indian digit grouping and the rupee symbol. Show paise when needed. Calculate the displayed product discount from MRP and selling price.
2. Sum MRP and selling price separately after multiplying by quantity. Product discount equals total MRP minus the selling subtotal.
3. Use the selling subtotal before coupons for offer minimums and free delivery. This prevents a coupon from triggering a new delivery fee. For whole-rupee catalogue prices, ₹1,000 qualifies and ₹999 needs ₹1 more. Empty bags have zero fees.
4. Apply one eligible offer to merchandise only. Round a percentage once to the nearest paise, enforce its cap and never discount more than the subtotal. Treat expiry as the end of the stated day in India.
5. **Payable = selling subtotal − coupon savings + delivery.** Determine COD eligibility from this final amount. Revalidate on bag edits, restore and submission. Clear invalid offers with a reason and deselect COD if it becomes unavailable.

**Worked review example** — Two bags priced at ₹600 each with MRP ₹750 give ₹1,500 MRP, ₹300 product savings and ₹1,200 subtotal. POUR15 saves ₹180. Delivery is free, so bag, checkout, Pay and prepaid receipt must all show **₹1,020**. Reduce to one bag and the coupon drops off with “Add ₹399 more to use POUR15”. Delivery becomes ₹49 and payable becomes **₹649**.

| Test | Expected result |
| --- | --- |
| ₹999 / ₹1,000 subtotal, no coupon | ₹49 / ₹0 delivery |
| ₹1,000 with POUR15 | ₹850 payable, delivery remains free |
| ₹2,400 with POUR15 | Savings capped at ₹300 |
| ₹4,999 / ₹5,000 payable | COD enabled / disabled |
| Change grind to an existing line, refresh | One merged line, correct quantity and unchanged quote |
| Expired code or corrupt saved bag | Clear explanation or safe recovery, no crash |
| Invalid card expiry, incomplete UPI or no bank | Pay stays disabled with a field-specific hint |
| Double submit, refresh success, then Back | One receipt, no duplicate order |

## 6. Five-day execution plan

| Day | Work and suggested commit boundaries | Exit check |
| --- | --- | --- |
| 1 | Sketch all screens at phone and desktop widths. Verify assets. Set up routes, design tokens, fixtures and a working catalogue. Deploy a preview. | Add a selected variant from a 360 px phone. Direct route reload works on the preview. |
| 2 | Build reducer and persistence, then pricing tests, bag controls and summary. | Refresh and variant merging work. Delivery boundary tests pass. |
| 3 | Build offer rules and UI, then saved address and sticky checkout summary. | Apply, replace, remove and invalidate offers. Verify the same total across screens. |
| 4 | Finish all payment methods, processing lock, receipt and reset. Run the complete browser journey. | Every must-have works on the deployed build. No payment data appears in storage or network requests. |
| 5 | Fix usability issues, test keyboard and screen reader, capture screenshots and video, finalize README and write-up. Reserve the final hours for submission. | Fresh install, type-check, tests, production build and live smoke test pass. All links open signed out. |

Commit each working change as it lands. Record decisions and known limitations daily. Be ready to explain every line, including AI-assisted work. If the required flow is stable early, prioritize a best-offer badge based on actual savings, then a deterministic mock failure with retry using `fail@upi`, then undo removal.

## 7. Release and submission checklist

- [ ] Test 360, 390, 768, 1024 and 1440 px, plus browser zoom. Ensure visible focus, labelled fields, contrast, comfortable tap targets, keyboard navigation, focus return from sheets and polite announcements for bag and coupon changes.
- [ ] Public GitHub repository with incremental history and no secrets. README includes setup, tested Node version, scripts, stack rationale, demo inputs, asset credits, pricing assumptions and live URL.
- [ ] Short design and engineering write-up covering the original concept, trade-offs, limitations and improvements with more time.
- [ ] Working public deployment and ten screenshots covering all five screens on mobile and desktop.
- [ ] Record a 1–2 minute walkthrough. Spend roughly 20 seconds browsing and selecting a grind, 20 editing the bag and refreshing, 20 applying a coupon, 25 demonstrating validation and payment, and 10 showing the receipt and reset.
- [ ] Verify links and permissions in a private browser. Reply to the original assignment message within five days with the repository, live app, recording, screenshots and write-up.
