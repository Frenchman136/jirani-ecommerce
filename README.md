# Jirani (working name): marketplace frontend

React, Vite, Tailwind CSS 4 and React Router. Frontend only: data is sample data saved in your browser.

## Run it
Needs Node.js 22.12 or newer.

    npm install
    npm run dev

Open the address printed in the terminal (usually http://localhost:5173).

For one file that opens by double-click: `npm run build:single`, then open `dist-single/index.html`.

## Try the demo
1. **Buy:** open a product, add to cart, check out, sign in (any name, a number like 0712345678, any 4-digit code).
2. On the order page, use "Demo: do the seller or rider's next step" until delivered, then confirm or report a problem.
3. **Become a provider or seller:** "Sell or offer a service", submit any files, approve in the demo admin panel.
4. Publish a listing, then order or book it to see the seller dashboard and wallet.
5. **Transporter:** apply, approve, then open Account > Deliveries.

"Reset demo data" is on the Account page.

## Folder guide
    src/api/          data layer (backend team starts here)
    src/pages/        one file per screen
    src/components/   shared pieces
    src/context/      signed-in user, cart, messages
    src/config.js     name, delivery fee, release hours, locations
    src/index.css     colours and font

## Not real yet
- Payments, M-Pesa, SMS codes, file uploads and withdrawals are simulated.
- The 48-hour automatic release is only displayed. A server job must perform it.
- The admin page is open to anyone. Remove demo buttons and protect it before launch.
- Pictures are stand-in artwork (give a listing a `photo` URL to show a real one). Sellers can add photos (kept in the browser in this demo). Terms and privacy text are unreviewed drafts with placeholders in `src/pages/Info.jsx`.
- Notifications and a final price agreement beyond one quote are not built.
- Chat is stored locally and does not update live.
- Distances are straight-line from the centre of the chosen town to sample business pins.
- Refunds are simulated. Cancellation rules need the client's approval.
- Maps need the internet and do not show in the double-click file.
- When hosting, send all routes to index.html.

## Deploying to Vercel

1. Push this folder to a GitHub repository (do not commit `node_modules`, `dist`).
2. On vercel.com choose **Add New, Project**, import the repository.
3. Vercel reads `vercel.json` (framework Vite, build `npm run build`, output `dist`). No settings to change.
4. Deploy. Every page link (for example `/ride/taxi`) works when opened directly because `vercel.json` rewrites all paths to `index.html`.

Or from a terminal: `npm i -g vercel`, then `vercel --prod` inside this folder.

The demo keeps its data in the visitor's browser (localStorage), so each reviewer starts with the same sample shops and drivers and nobody sees anyone else's changes. To reset, clear site data.
