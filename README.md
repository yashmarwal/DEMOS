# Phaseline Demos

One repo with the samples Phaseline shows to clients: 11 sample websites for Indian B2B trades
and 8 working business systems. It is a single React app, so one Vercel project hosts all of it.

Each sample has its own layout, typefaces and colours, chosen for how that trade presents
itself. Business names, people, numbers and GSTINs inside the samples are placeholders. Every
WhatsApp, call and email button inside a sample reaches **Phaseline** (`src/lib/phaseline.ts`),
so when a prospect taps "Enquire" on a demo, the message comes to you.

## What is inside

### Websites

| Address | Sample | Trade |
| --- | --- | --- |
| `/demo/textile` | Kesar Fabrics | Fabric wholesaler, Surat. Design-code swatch book, rate per metre, sample and bulk enquiry |
| `/demo/garments` | Northline Knitwear | Private-label knit manufacturer, Tiruppur. Style library, tech-pack timeline, costing request |
| `/demo/export-house` | Aravali Home & Craft | Block-print home décor exporter, Jaipur. Collections, process, buyer enquiry |
| `/demo/industrial` | Vardhan Precision Components | CNC job-work unit, Rajkot. Capabilities, machine list, RFQ with drawing details |
| `/demo/distribution` | Metro Electricals | Electrical distributor, Delhi. 39-product price list, stock status, dealer enquiry |
| `/demo/tiles` | Stonecraft Ceramics | Tile maker, Morbi. Series by size and finish, box calculator |
| `/demo/packaging` | Boxwell Packaging | Corrugated box maker, Noida. Box specs, ply and GSM, quote calculator |
| `/demo/chemicals` | Coastal Specialty Chemicals | Chemical manufacturer, Vapi. Product data with CAS numbers, documents on request |
| `/demo/agro` | Saffronfield Agro Exports | Spice and seed exporter, Unjha. Grades, specs, export terms |
| `/demo/logistics` | Highway Cargo Movers | Transport company. Routes, freight quote, consignment tracking |
| `/demo/fitness` | Ironwood Studio | Fitness studio. Timetable by day, plans, coaches, free session booking |

### Business systems

| Address | What it shows |
| --- | --- |
| `/systems/admin-panel` | Website back office: enquiries inbox, products CRUD with bulk actions, homepage text, team roles, activity log. Login is pre-filled. |
| `/systems/order-desk` | Enquiries to quotation to GST tax invoice (CGST, SGST or IGST), stock and customers |
| `/systems/gym` | Gym front desk: check-in, fees due, payments with receipts, trials, attendance, broadcasts |
| `/systems/qr-ordering` | Café QR ordering: guest menu, kitchen screen, counter billing with 5% GST |
| `/systems/production` | Garment unit job cards by stage, daily output per line, late jobs flagged |
| `/systems/dealer-portal` | Dealer ordering: slab price list, quick order by code, credit limit check, ledger |
| `/systems/booking` | Clinic booking: service, doctor, free slots only; front desk day calendar, block time, reminders |
| `/systems/ai-assistant` | Catalogue assistant that answers from a sample's own catalogue (rule-based, no AI service is called) |

The systems save changes in the visitor's own browser. "Reset sample data" at the bottom of
each one puts the original data back.

### Samples that work together

- Send an enquiry from `/demo/textile`, then open `/systems/admin-panel`: it is at the top of Enquiries.
- In the admin panel, change a fabric's rate or hide it, then reload `/demo/textile`.
- Open `/systems/qr-ordering` in two tabs, one on the guest view and one on the kitchen view
  (`?view=kitchen`). An order placed as the guest arrives in the kitchen.

## Show a demo to a client

The gallery has a "Send a sample with the client's name on it" box that builds these links for you.

| Add to the link | What it does |
| --- | --- |
| `?name=Mehta Fabrics` | Shows that business name in the sample's header, footer and page titles. Stays for the visit. |
| `&clean=1` | Hides the "sample website" bar, so it looks like their own site |
| `/?for=Mehta Fabrics` | Gallery shows "Prepared for Mehta Fabrics" |
| `/systems/order-desk?name=Mehta Fabrics` | Order desk with their name |
| `/systems/ai-assistant?site=export-house` | Assistant answering as another sample (any website slug) |
| `/systems/qr-ordering?view=kitchen` or `?view=counter` | Opens straight on the kitchen or counter screen |
| `/systems/booking?view=desk` | Opens on the front desk calendar |

Links from the first version (`/demo/textile-wholesaler` and similar) redirect to the new ones on Vercel.

## Photos

Every photo spot works without a file: it shows a drawn plate with a caption. To use a real
photo, put it in `src/assets/demos/<sample>/` with the file name listed in
`src/assets/demos/README.md`, for example `src/assets/demos/textile/warehouse.webp`.
Use photos you own or have the rights to, under about 300 KB each.

## Run it on your computer

You need Node.js 20.19 or newer.

```bash
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173). To check the production build:

```bash
npm run build
npm run preview
```

## Put it on Vercel

1. In Vercel, choose **Add New → Project** and import `yashmarwal/DEMOS`.
2. Vercel reads `vercel.json`: framework **Vite**, build command `npm run build`, output
   folder `dist`. Leave the defaults and press **Deploy**.
3. Optional: add a domain such as `demos.phaseline.in` under **Settings → Domains**.

There are no environment variables, no database and no paid services. `vercel.json` sends
every address to the app (so `/demo/...` links work when opened directly), redirects the old
links and tells search engines not to index the demos.

## Where to edit things

| What | Where |
| --- | --- |
| Phaseline phone, WhatsApp, email, website | `src/lib/phaseline.ts` |
| Gallery list: names, trade, city, colours, fonts | `src/sites/meta.ts` |
| One sample's products, prices, FAQs | `src/sites/<slug>/data.ts` |
| One sample's pages and layout | `src/sites/<slug>/Site.tsx` |
| Shared pieces for samples (frame, links, enquiry form, photos) | `src/kit/` |
| Gallery page | `src/gallery/Gallery.tsx` |
| Systems list and copy | `src/systems/index.ts` |
| One system | `src/systems/<name>/` |
| Admin panel sample team and enquiries | `src/systems/admin/seed.ts` |
| Order desk sample data | `src/systems/orderDeskData.ts` |

## How it stays fast

- Every page is its own download: opening one sample loads only that sample's code and fonts.
- No scroll libraries, custom cursors, preloaders or looping animations. Motion is short and
  one-off, and turns off for visitors who ask their device for reduced motion.
- Typefaces are self-hosted, so no requests go to font services.
