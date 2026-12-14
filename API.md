# Backend handover

## Start here (suggested build order)

1. **Auth and roles:** phone OTP sign-in, `roles` on the user, admin review of applications (seller, provider, transporter). Check roles on the server for every action. The browser's "mode" switch is only cosmetic.
2. **Listings, search, categories, photos:** the category tree, filters, stock, promotions and the sale-price rules.
3. **Orders and escrow:** statuses, trip PIN, auto-release timer, refunds. This is the part that must never trust the browser: prices, totals, stock and who may change a status are all decided on the server.
4. **Wallet and payments:** the customer ledger, M-Pesa STK push for top-ups and direct pay, seller withdrawals, rider payouts, commission (not decided yet).
5. **Rides, malls, jobs, events, notifications:** straightforward once the above exist.

Things the frontend fakes that need a real answer from the client: what a "hub" or mall is (estate radius or admin-defined), the commission, real fares, and whether vehicles for sale go through escrow.

The frontend is demo-only. Nothing here collects real money, and the QR pay code, M-Pesa prompts and maps tiles are placeholders.

Pages only call the functions in `src/api/index.js`. Replace their bodies with `fetch` calls and keep the names and return shapes.
Delete `mockDb.js` and `demoAdvance` afterwards. Endpoints below are suggestions.

| Function | Suggested endpoint |
|---|---|
| getMe / signIn / signOut | GET /me, POST /auth/otp + /auth/verify, POST /auth/logout |
| apply / getMyApplications | POST /applications (multipart), GET /applications/mine |
| getApplications / reviewApplication | GET /admin/applications, PATCH /admin/applications/:id |
| getListings / getListing | GET /listings?type&category&q&sort&near&sellerId&exclude&page&pageSize returns {items, total}, GET /listings/:id |
| (filters) | getListings also takes ids, min, max, rating, within (km) |
| getSuggestions(q) | GET /search/suggestions?q |
| getCategories | GET /categories?type |
| getBusiness | GET /businesses/:id |
| getMyListings / createListing | GET /listings/mine, POST /listings |
| updateListing / setListingAvailable / deleteListing | PATCH /listings/:id, DELETE /listings/:id (soft delete) |
| (photos) | POST /listings/:id/photos (multipart, up to 4; first is the cover), DELETE /listings/:id/photos/:photoId |
| getReviews / getListingReviews / getOrderReviews / addReview(orderId, listingId, data) | GET /businesses/:id/reviews, GET /listings/:id/reviews, GET and POST /orders/:id/reviews |
| createProductOrder / requestService | POST /orders, POST /bookings |
| getOrders / getSellerOrders / getOrder | GET /orders, GET /seller/orders, GET /orders/:id |
| updateOrder(id, action, data) | POST /orders/:id/:action |
| sendMessage | POST /orders/:id/messages |
| getJobs | GET /transport/jobs |
| getWallet / withdraw | GET /wallet, POST /wallet/withdrawals |
| getDisputes / resolveDispute | GET /admin/disputes, POST /admin/disputes/:id |

`signIn` currently takes {name, phone, otp} in one call; splitting it needs a small change in `SignIn.jsx`.

## Statuses
- Product: paid > accepted > assigned > in_transit > delivered > released
- Service: requested > quoted > booked > in_progress > done > released
- Cancel or decline: requested or quoted > cancelled; paid or booked > refunded
- From any paid step: disputed > released or refunded

## Rules the server must enforce
- Check who is allowed to do each action. The frontend demo does not check ownership.
- Calculate all prices on the server and mark paid only after the payment provider confirms.
- One seller per order.
- Money is withdrawable only when released.
- Never send the delivery code to the seller or rider. Limit wrong attempts.
- Start auto-release at delivered or done, and cancel it on a dispute.
- Verification documents are private: secure upload and restricted access.
- Holding customer money has legal requirements: use a licensed payment partner.

## Location
- A seller has premises (shop, home, mobile), position [lat, lng], optional landmark and radiusKm. `apply` sends these.
- For home and mobile businesses, never send the exact position or landmark to the public. The server must round it.
- The server calculates `km` and sorts by distance (use a geographic index).
- Pins are not proof of location. Verify premises separately.

## Performance
- Browse currently re-requests a bigger first page on "Load more". Change it to fetch only the next page and append.
- Add database indexes, caching and rate limits. Make payment, release and refund requests safe to repeat.
- Use a map tile provider before launch.

## Photos and reviews
- The demo stores a shrunken photo as a data URL in `photo`. The server should accept a file upload, validate type and size, strip location metadata, store it in file storage and return a URL in `photo`.
- Reviews: only the buyer, only after release, one per item in an order, never for your own business. Enforce this on the server.
- Add moderation and a way to report a review. A refunded order cannot currently be reviewed; confirm that rule with the client.

## Listing changes
- Only the owner may edit, hide or delete. Keep deleted listings for order history.
- At checkout, reject unavailable items and changed prices. Existing orders keep the price they were placed at.
- Edited listings may need review again, because approval covers the business, not each listing.

## Stock and choices
- Products have `stock` and optional `options` {label, values}. Cart lines send {id, option, qty, price}.
- The server must check and reduce stock in one transaction so two buyers cannot take the last item. Reserve it while payment is pending and return it if payment fails.
- The demo returns stock on cancel or decline, not on a dispute refund. Confirm that rule with the client.
- One choice group per product, same price for all choices, stock shared across choices.

## Home page
- Home currently loads all listings and groups them in the browser. Replace with a GET /home endpoint that returns each section, plus paged listings for "More to explore".
- Recently viewed is stored on the device.

## Search and saved items
- Suggestions are requested after a short pause, from 2 characters. Index and rate limit this endpoint.
- Saved items are only on the device. To sync them: GET /me/saved, PUT and DELETE /me/saved/:listingId.

## Money tracker

Every order returns `history: [{ status, at }]`, oldest first: one entry when it is created and one for each status change, including dispute decisions. The server writes these; they are the record shown to the customer. `releaseAt` drives the countdown, so it must be the time the server will really release the money. The delivery fee shown after release assumes the seller receives the total minus the fee; how riders are paid is still to be decided.

## Posted jobs and quotes

- `POST /requests` {title, category, details, area, address, date, budget?, photos[]}. `GET /requests/mine`, `GET /requests/:id` (owner only, with quotes), `POST /requests/:id/close`.
- `GET /requests/open` (verified providers): never return the address, the customer's identity or other providers' quotes.
- `PUT /requests/:id/quotes/mine` {amount, note}: one quote per provider, editable while the job is open.
- `POST /requests/:id/quotes/:quoteId/accept`: start the M-Pesa payment, and only after it succeeds create a `booked` service order with `requestId`. In one transaction, so two quotes cannot both be accepted. Send the amount the customer saw and reject if the provider changed it (the demo does this).
- Status: open > taken | closed. Decide with the client: how long jobs stay open, which providers are shown a job (category, distance), and whether a refunded booking reopens it.
- Store photos as files, strip location data, and moderate them.
- `demoQuotes` and its sample providers are demo only. Remove them.

## Category tree and filters

- Categories are a tree: groups hold categories, categories hold listings. The demo defines it in `GROUPS` in `src/config.js`. Serve it from the database instead: `GET /categories` returns groups with `{id, name, type, art, filters[], categories[{name, count}]}`, leaving out empty categories. Adding a category must not need a code change.
- `filters` are the extra choices for a group (for example "Same day" for repairs, "Kind" for fruit or vegetables). Listings store them as `attrs: { key: value }`. The seller form shows them for the chosen category.
- `GET /listings` accepts `group`, `category` and `attrs[key]=value`. Index these fields. Validate that a listing's category belongs to its type and that attrs only use values the group allows.
- Pages: `/c/:groupId` (a group's front page) and `/browse?group=&category=&a_key=value`.
- Demo data was reorganised, so the storage key is now `jirani-demo-v8`; old demo data is not carried over.

## Estates and opening hours

- Places have two levels: a city and its estates (`AREAS` in `src/config.js`; serve from the database). The header selector sets one or the other. Distance uses the chosen place's centre.
- Each business has an `area` (an estate, chosen when applying; coarse enough to be public even for home businesses) and `hours`: `null` for "by appointment", or `{0..6: ["08:00","20:00"] | null}` with 0 as Sunday.
- `PUT /business/hours` {hours}: owner only, close after open. `GET /listings?open=1` returns listings from businesses open at the server's current time in the business's time zone (East Africa Time). Open, closing-soon and closed labels are worked out in the browser from `hours`; keep both in agreement.
- Orders to a closed shop are still allowed (the shop sees them when it opens). Confirm this with the client.

## Trust badges and storefronts

- A business earns up to four badges from the checks it passed (`BADGES` in `src/config.js`): Phone verified, ID verified, Business checked (location or trade certificate), Visited by our team. The backend stores the list of passed checks. Only admins can add "Visited by our team".
- `GET /business/:id` returns `checks[]`, `area`, `bio`, `logo`, `since`, `hours`, `rating` and `completed` (count of completed orders; the demo adds sample numbers to it). Count only released orders.
- `PUT /business/storefront` {bio (300 characters), logo}: owner only. Moderate text and the logo.
- The demo admin page lists businesses with a "Mark visited" button. Protect it.

## Notifications and receipts

- `GET /notifications` (newest first, 50) and `POST /notifications/read` {id?} (all when no id). A notification is `{id, text, to, at, read}` where `to` is the page to open. Create them on the server when an order changes status, when a message or quote arrives, and when an application is reviewed. The demo's `announce()` in `src/api/index.js` lists the events and wording.
- The header bell polls every 15 seconds in the demo. Replace it with push (websocket, web push, or SMS for people without data). Respect quiet hours and let people choose which alerts they get.
- Receipt page (`/orders/:id/receipt`) is built from the order and its history. A real receipt needs a number from the server, the payment reference from the M-Pesa partner, and whatever tax details the client's accountant requires. Do not treat the demo layout as a tax document.

## Navigation, location, suppliers and jobs (latest batch)

**Locations.** The pin icon in the header opens a list of places. Today it comes from `PLACES`/`AREAS` in `src/config.js`; the backend should return the same shape (`GET /locations` -> cities, each with estates and `[lat, lng]`). "Use my current location" uses the browser's geolocation and picks the nearest estate within 15 km (else nearest city within 80 km) in `src/geo.js`. This can move to the backend (`GET /locations/nearest?lat=&lng=`). The choice is remembered in the browser. Listings and jobs are sorted nearest first for the chosen place. On a first visit to the home page the popup opens by itself once (top-left) to ask where the user is.

**Categories, 3 levels.** Main categories (nav row) -> categories -> sub-categories. Sub-categories are the values of the one group filter marked `sub: true` (for example Food `kind`, Suppliers `kind`). `getCategoryTree()` returns per category `{ name, count, subs: [{ name, count }] }`. Selecting a sub-category links to `/browse?category=X&a_<subKey>=Y`.

**Suppliers** is a normal product group (Building materials, Hardware, Farm inputs). Bulk orders and truck delivery are not modelled yet.

**Jobs (vacancies).** No money moves through the site.
- `GET /vacancies?q=&kind=&near=` open jobs, nearest first (`distanceKm` when `near` is known)
- `GET /vacancies/:id`
- `POST /vacancies` { title, kind (Full-time|Part-time|Casual|Contract), area (estate), pay?, description, employer, noFees: true } (must be signed in; `noFees` must be true)
- `POST /vacancies/:id/apply` { message? } shares the applicant's name and phone with the employer; creates a notification for the employer; one application per user; not allowed on your own job
- `GET /my/vacancies` the employer's jobs with applicants
- `POST /vacancies/:id/close` marks as filled
Backend should add moderation (report a job, remove scams) and rate limits. Jobs from verified sellers show the seller's trust label.

**Filters.** Filters are quick chips above the results (there are no Products/Services tabs; a "Type" chip appears only on search results and uses `type=product|service`) (Open now, 4 stars and up, Within 1 km, Price, plus the group filters). They use the same query parameters as before (`open`, `rating`, `within`, `min`, `max`, `a_<key>`).

**Renames.** "Post a job" is now "Get quotes" (service requests), so "Jobs" can mean vacancies.

Mock storage key is now `jirani-demo-v13`.

## Visual style (Market)
Cream page (`--color-page`), deep green brand (`--color-brand`), terracotta accent (`--color-accent`); Georgia headlines for h1/h2, sans for forms, menus and panels. Tokens are in `src/index.css`. The round "Verified" seal (`src/components/Seal.jsx`) shows on shops that earned at least one check; verification labels show as green pills (`Tick` in `ui.jsx`). The 3D illustrations are placeholders: when the client supplies real photos, listings and storefronts already accept an image URL.

## Layout notes (grids, suppliers, jobs)
- Listing grids use shorter pictures (4:3) and up to 5 columns on very wide screens.
- Suppliers use a catalogue layout: `/c/suppliers` shows quick "what do you need" chips and rows grouped by category; `/browse?group=suppliers` lists rows (picture, name, kind, seller, distance, stock, price, Add). Stock text uses `stock` (0 = Sold out, 10 or fewer = "Only n left"). Bulk orders and truck delivery are not modelled yet.
- Jobs on computers: list on the left, selected job with the apply form on the right. On phones each job opens its own page (`/jobs/:id`). Same API as before.

## Delivery and riders
- `apply` for role `transporter` now needs `vehicle` (Motorbike, Bicycle, Pickup, Van) and `plate`. On approval these are stored on the user as `rider`.
- Orders returned by `getOrder` and `getJobs` include `rider` (`name, phone, vehicle, plate, rating, trips`; null until a rider takes the job), `route` (`from` shop estate, `to` customer estate, `km` straight-line estimate) and `fee`. The demo uses three sample riders when the rider has no profile. The backend should return the real rider's public details only after the job is claimed, and should not expose the delivery code to riders.
- `createProductOrder` now accepts the customer's `area` (estate) so the distance can be shown.
- Rider screen: Available (status `accepted`, no rider), My deliveries (`assigned`, `in_transit`), Completed (`delivered`, `released`) with earnings = completed jobs x fee. Real pricing by distance, live location and rider offers with expiry are for the backend to define.
- Customer order page shows a rider card, route summary, a line for the current status, and a time next to each completed step (from `history`).

## Buttons
Buttons are rounded squares with variants `primary`, `accent` (paying), `secondary` (outlined) and `danger`, sizes `md` and `sm`. Round pills are only for filters, tabs and tags.

## Verification badge
Sellers show a scalloped check seal (`VerifiedBadge`) instead of a sentence. Its colour is the level: 1 phone (grey), 2 ID (green), 3 business (deep green), 4 visited by the team (gold). The label is in the accessible name and tooltip. The shop page shows "Verification level n of 4" and the list of checks. The level comes from the seller's `checks` array; the backend only needs to return that array.

## Quick post (seller dashboard)
A short form on `/dashboard` for product sellers: photo, name, price, stock, category. It calls the same `createListing` (POST listing) as "New listing", sending `description` = name and `attrs` = {}. The backend should accept a short description and let sellers add details later via `updateListing`.

## Virtual malls
A mall is a place plus a radius (`MALL_RADIUS_KM`, now 1.5 km, in `config.js`). Every business whose position is inside the radius is a member; its listings and open vacancies belong to the mall. In the demo there is one mall per estate (`"<Estate> Mall"`), worked out on the fly. The backend should store malls and memberships (an admin can create or merge malls, and a business can belong to several).

- `GET /malls?near=<place>&within=<km>` returns malls sorted by distance, each with: `id, name, estate, centre[lat,lng], radiusKm, km (from near), stores, products, services, openNow, jobs, rating{average,count}`. Malls with no businesses are left out. `within` is optional; the site offers 1, 3, 5, 10, 20 km and a custom number.
- `GET /malls/:id?near=<place>` returns the same summary plus `shops[]` (business with `rating, open, items, km`), `listings[]` (with distance) and `jobList[]` (vacancies).
- Pages: `/malls` (distance chips, list or map), `/malls/:id` (tabs: Overview, Businesses, Products, Services, Jobs). The home page shows the three nearest malls.

## Transport as a service (rides and hauls)
Boda, taxi, pickup and truck are booked like a service but priced up front, and paid into escrow like a product. They are orders with `type: "ride"`.

- `POST /rides/quote {type, from, to}` returns `{km, fare}`. Demo fare: `max(min, base + perKm * km)`, rounded to KSh 10, with km = straight line x 1.3. Rates are in `RIDE_TYPES` in `config.js`; the backend should own them.
- `POST /rides {type, from, to, details, mpesa}` creates the order with status `paid`, `rideType`, `route {from,to,km}`, a 4-digit trip PIN `code`, no seller (`sellerId: null`, shown as "Jirani Rides").
- Statuses: `paid` -> `assigned` (driver accepts: action `takeRide`) -> `in_transit` (driver starts the trip and must enter the passenger's PIN: action `pickup`) -> `delivered` (driver completes: `deliver`, no code) -> `released` (passenger confirms, or 48 h auto-release). Customer can cancel with a full refund while `paid`; after a driver accepts, use "report a problem".
- Matching: a driver sees `paid` rides whose `rideType` accepts their vehicle (boda: Motorbike, taxi: Car, pickup: Pickup or Van, truck: Truck). The driver's vehicle comes from the transporter application. The demo has no distance matching; the backend should show only rides near the driver.
- `GET /rides/jobs` returns `{online, vehicle, rides[]}` (open rides plus the driver's own). `PUT /me/online {online}` hides or shows open rides.
- The driver is paid the full fare in the demo (`fee = total`); decide the platform commission with the client. The driver's earnings are shown on the Deliveries page, not in a wallet.

## Customer wallet and roles

**Roles.** A user has `roles` (`customer`, `seller`, `provider`, `transporter`). The frontend keeps a "mode" (which hat is on) in localStorage only to decide which tools to show. It is not a permission. Every endpoint must check the user's real roles on the server.

**Customer wallet** (a ledger; balance = sum of entries):
- `GET /wallet/customer` returns `{ balance, history: [{ id, kind: 'topup'|'payment'|'refund', amount, label, orderId, at }] }`. `amount` is signed.
- `POST /wallet/topup { amount, mpesa }`. Amount is a whole number from 10 to 150000. The real version starts an M-Pesa STK push and credits the ledger only when the payment callback arrives.
- `POST /orders` and `POST /rides` accept `payWith: 'wallet' | 'mpesa'`. With `wallet`, debit the ledger in the same transaction that creates the order and fail with a clear message if the balance is too low. `mpesa` is only required when `payWith` is `mpesa`.
- Orders store `paidWith`. When an order paid from the wallet becomes `refunded`, add one `refund` entry for the full total (guard against doing it twice).
- The "pay code" QR on the wallet page encodes `jirani:pay:<userId>`. It is a placeholder: in-shop scanning is not built.
- Not yet covered: paying service quotes from the wallet (`acceptQuote` / `payQuote`), and sellers or riders spending their earnings in the customer wallet.

## Events and community (mall Events tab)

- `GET /events?area=<estate>` returns upcoming events (`date >= today`) sorted by date: `{ id, title, date (YYYY-MM-DD), time (HH:MM), area, place, host, description, goingCount, imGoing, mine }`. A mall page shows events whose `area` is within the mall radius (same rule as jobs).
- `POST /events { title, date, time, area, place, description }` (signed in). The poster is counted as going. Needs moderation on the server: a report button, removal by staff, and rate limits per user. Events must not be used to ask for money.
- `POST /events/:id/going` toggles the signed-in user's RSVP. `DELETE /events/:id` works only for the owner.
- The seeded demo events use `inDays` so they always look upcoming; real events just have a date.

## Merchant extras: promotions, low stock, overview

- `POST /listings/:id/promo { percent, days }` (owner, products only). `percent` is one of 5, 10, 15, 20, 25, 30, 40, 50; `days` is 1, 3, 7, 14 or 30. Send `percent: null` to end it. A listing stores `promo: { percent, until }`.
- Public listing responses must return the sale price as `price`, plus `wasPrice`, `off` (percent) and `promoUntil` while the promotion is active. Cart and order lines use the sale price, and the "price has changed" check compares against it. Never trust the price the browser sends.
- `POST /listings/:id/restock { qty }` adds stock (owner only).
- Low-stock alerts: when an order takes stock to 3 or below (or to 0), notify the seller once ("Only 2 of X left", "X is sold out"). The dashboard "Running low" list shows products with stock of 3 or less.
- The dashboard overview (orders in 7 days, earned, waiting for buyers, best sellers) is worked out in the browser from the seller's orders. For many orders, serve it from `GET /seller/stats` instead. Page views are not tracked yet.

## Rides: the passenger chooses the driver

Screens: `/ride` shows the four vehicle types with a live "N online now" count (call `GET /drivers` once per type). Each opens `/ride/:type` (boda, taxi, pickup, truck), a plain list of that type's available drivers (name, rating, minutes away, starting price; sortable). Tapping a driver opens `/ride/:type/:driverId`, a separate booking page where the passenger sets pickup and drop-off, sees that driver's fare (send `to` with `GET /drivers`), pays and books. The `from` estate drives the sort order, so send it with every `GET /drivers`.

- `GET /drivers?type=boda|taxi|pickup|truck&from=<estate>&to=<estate>` returns drivers who are online, verified and have a matching vehicle: `{ id, name, vehicle, plate, rating, trips, area, kmAway, etaMin, rate: { base, perKm, min }, minFare, km, fare }`. `fare` is that driver's own price for the trip (only when `to` is sent). The screen sorts by nearest, cheapest or best rated. Never return phone numbers here. Real drivers are the transporters whose Online switch is on; the demo adds fake ones.
- `POST /rides` now needs `driverId` (a driver from the list) plus `payWith`. Reject a driver who is offline, has the wrong vehicle type, or is the passenger. Every driver sets their own prices, so the fare is `max(min, base + perKm * km)` from the chosen driver's rate, always calculated on the server.
- `PUT /me/rates` `{ base, perKm, min }` (drivers only): the driver's own prices. Limits used in the demo: base 0 to 5,000; per km 5 to 1,000; minimum 20 to 20,000. New drivers start from the vehicle type's default rate. Consider a cap per vehicle type so a driver cannot overcharge.
- The request goes only to that driver (notify them). Their `GET /rides` shows it with "The passenger chose you". They can `takeRide` (accept) or `declineRide`. Decline moves the order to `refunded`, returns the money (wallet or M-Pesa reversal) and notifies the passenger to choose someone else.
- Add a timeout: if the driver does not answer within a few minutes, treat it as a decline.
- The passenger sees the driver's phone number only after acceptance.
