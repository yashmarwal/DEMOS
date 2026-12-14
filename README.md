# Phaseline Demos

One repo with every sample Phaseline shows to clients: 11 sample B2B websites, a working
business system (Order Desk) and an AI catalogue assistant demo. It is a single React app,
so one Vercel project hosts all of it.

Everything inside the samples is placeholder content ("Sample Textiles Co.", sample GSTINs,
sample numbers). Every WhatsApp, call and email button in the samples reaches **Phaseline**
(see `src/lib/phaseline.ts`), so when a prospect taps "Enquire" on a demo, the message comes to you.

## What is inside

| Address | What it is |
| --- | --- |
| `/` | **Phaseline Demos** gallery: every sample with a one-line label, filters and search |
| `/demo/textile-wholesaler` | Textile and fabric wholesaler, Surat |
| `/demo/apparel-wholesale` | Readymade garment wholesaler, Delhi |
| `/demo/export-house` | Hand-printed home textile export house, Jaipur |
| `/demo/industrial-manufacturer` | CNC and precision engineering works, Rajkot |
| `/demo/trading-distribution` | Electrical and hardware trading and distribution, Delhi |
| `/demo/building-materials` | Tiles and ceramics manufacturer, Morbi |
| `/demo/packaging` | Corrugated boxes and printing, Noida |
| `/demo/chemicals` | Chemicals and industrial supplies, Vapi |
| `/demo/agro-foods` | Spices and agro exports, Unjha |
| `/demo/logistics` | Transport, freight and warehousing, with shipment tracking |
| `/demo/fitness-studio` | Gym and fitness club with plans and corporate wellness |
| `/systems/order-desk` | Business system: enquiries, GST quotations and invoices, stock, customers |
| `/systems/ai-assistant` | Catalogue assistant chat (scripted demo, no AI service is called) |

Each sample site has a home page, a catalogue with categories and search, a page for every
product, an about page and a contact page with a map. Depending on the trade it adds a cost
calculator, shipment tracker, membership plans, export markets or a machine list.

## Show a demo to a client

- **Their name on the sample:** add `?name=` to any demo link, for example
  `/demo/textile-wholesaler?name=Mehta Fabrics`. The name stays for the visit.
- **Hide the "sample website" bar:** add `&clean=1`, for example
  `/demo/textile-wholesaler?name=Mehta Fabrics&clean=1`.
- **Gallery prepared for them:** `/?for=Mehta Fabrics` shows "Prepared for Mehta Fabrics" and
  adds a "See it with Mehta Fabrics's name" link and a copy-link button on every card.
- **Order Desk with their name:** `/systems/order-desk?name=Mehta Fabrics`.
- **Assistant as another trade:** `/systems/ai-assistant?site=export-house`.

The Order Desk saves changes in the visitor's own browser. "Reset sample data" puts the
original data back.

## Run it on your computer

You need Node.js 20.19 or newer.

```bash
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173).

To check the production build:

```bash
npm run build
npm run preview
```

## Put it on Vercel

1. Push this repo to GitHub (it already is, if you are reading this there).
2. In Vercel, choose **Add New → Project** and import this repo (`yashmarwal/DEMOS`).
3. Vercel reads `vercel.json`: framework **Vite**, build command `npm run build`,
   output folder `dist`. Leave the defaults and press **Deploy**.
4. Optional: add a domain such as `demos.phaseline.in` under **Settings → Domains**.

There are no environment variables, no database and no paid services. `vercel.json` sends
every address to the app (so `/demo/...` links work when opened directly) and tells search
engines not to index the demos.

## Where to edit things

| What | Where |
| --- | --- |
| Phaseline phone, WhatsApp, email, website | `src/lib/phaseline.ts` |
| One sample's content (name, products, prices, FAQs, colours, fonts) | `src/sites/configs/<slug>.ts` |
| Wording of shared sections for one sample | the `copy` block in that sample's config |
| Order of samples on the gallery | `src/sites/registry.ts` |
| Gallery page text | `src/gallery/Gallery.tsx` |
| Order Desk sample data (business, customers, items) | `src/systems/orderDeskData.ts` |
| Assistant rules | `src/systems/AiAssistant.tsx` |
| Layout shared by all sample sites | `src/sites/template/` |
| Colours and fonts available | `src/styles.css` and `src/sites/template/theme.ts` |

### Point one sample at a real client's number

In that sample's config, inside `contact`, add:

```ts
whatsapp: "91XXXXXXXXXX",      // country code + number, digits only
phoneDisplay: "+91 XXXXX XXXXX",
email: "sales@client.in",
```

Leave them out to keep enquiries coming to Phaseline.

### Use real photos

Pictures are drawn as illustrations, so the repo needs no image files. To use a photo, put it in
`public/demos/<slug>/` and add `src` to that picture in the config:

```ts
picture: { art: { kind: "weave", a: "#7a1f2b", b: "#e8c39e" }, src: "/demos/textile-wholesaler/hero.jpg", alt: "Fabric rolls" },
```

Use photos you own or have the rights to. Keep each under about 300 KB (WebP or JPG).

## Add a new sample

1. Copy the config closest to the new trade, for example
   `cp src/sites/configs/packaging.ts src/sites/configs/furniture.ts`.
2. In the new file, change `slug` (this becomes `/demo/furniture`), the `gallery` label and
   summary, the business details, `theme`, `categories`, `products` and the rest.
   Every product's `category` must match a category `id`.
3. Import it in `src/sites/registry.ts` and add it to the `SITES` list.
4. Run `npm run build`. TypeScript points out anything missing or misspelt.

## Tech

React 19, Vite, TanStack Router, Tailwind CSS 4, Framer Motion and Lenis smooth scrolling.
Clipped headline reveals, a preloader that hands over to the hero, counters that start when
they scroll into view, a sticky enquiry bar on phones, and a soft cursor on desktop only.
Motion turns itself down for visitors who ask for reduced motion.

---

Built by Phaseline · [phaseline.in](https://www.phaseline.in)
