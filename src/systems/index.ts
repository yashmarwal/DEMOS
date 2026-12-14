import type { ComponentType } from "react";

type SystemModule = { default: ComponentType };

export type SystemMeta = {
  slug: string;
  title: string;
  /** Who it is for, short. */
  for: string;
  summary: string;
  features: string[];
  /** Which kind of work it replaces. */
  replaces: string;
};

/** Custom software demos. Each is its own chunk. */
export const SYSTEM_LOADERS: Record<string, () => Promise<SystemModule>> = {
  "admin-panel": () => import("./admin/AdminPanel"),
  "order-desk": () => import("./OrderDesk"),
  gym: () => import("./gym/GymDesk"),
  "qr-ordering": () => import("./qr/QrOrdering"),
  production: () => import("./production/Production"),
  "dealer-portal": () => import("./dealer/DealerPortal"),
  booking: () => import("./booking/Booking"),
  "ai-assistant": () => import("./AiAssistant"),
};

export const SYSTEM_META: SystemMeta[] = [
  {
    slug: "admin-panel",
    title: "Website admin panel",
    for: "Any business with a catalogue website",
    summary: "The back office behind a website: enquiries inbox, products with draft and live, homepage text, team roles and an activity log.",
    features: ["Enquiries from the site land here", "Add, edit, hide and bulk-publish products", "Edit homepage text without a developer", "Owner, manager and sales roles"],
    replaces: "Calling the developer for every change, enquiries lost in email",
  },
  {
    slug: "order-desk",
    title: "Order desk with GST invoices",
    for: "Wholesalers and traders",
    summary: "Enquiries to quotation to GST tax invoice, with stock that updates and follow-ups that do not slip.",
    features: ["Enquiry board by stage", "Quotations that turn into tax invoices", "CGST, SGST or IGST worked out", "Stock and customer records"],
    replaces: "Excel sheets, a bill book and WhatsApp reminders",
  },
  {
    slug: "gym",
    title: "Gym management",
    for: "Gyms and fitness studios",
    summary: "Members, fees due, QR check-ins, trial leads and WhatsApp broadcasts, built for the front desk.",
    features: ["Fees due today and overdue", "Check-in by member code", "Trial leads with follow-up", "Broadcast to a group of members"],
    replaces: "A register at the desk and a phone full of reminders",
  },
  {
    slug: "qr-ordering",
    title: "QR table ordering",
    for: "Cafés, restaurants and canteens",
    summary: "Guests order from a QR menu at the table, the kitchen sees it on a screen, the counter closes the bill.",
    features: ["Menu with veg marks and add-ons", "Kitchen screen with order timers", "Counter billing with 5% GST", "Works across two browser tabs live"],
    replaces: "Paper KOTs and waiters running between tables",
  },
  {
    slug: "production",
    title: "Production tracker",
    for: "Garment, furniture and job-work units",
    summary: "Every order as a job card moving through cutting, stitching, finishing and packing, with delays flagged before the buyer calls.",
    features: ["Job cards by stage", "Daily output entry per line", "Late jobs flagged by due date", "Buyer-wise order status"],
    replaces: "A whiteboard on the floor and calls to the supervisor",
  },
  {
    slug: "dealer-portal",
    title: "Dealer ordering portal",
    for: "Brands and distributors with dealers",
    summary: "Dealers see their own price slab, reorder by product code, and check outstanding and invoices without calling.",
    features: ["Dealer-specific price list", "Quick order by code and quantity", "Credit limit check before order", "Ledger and invoice history"],
    replaces: "Orders over phone calls and monthly ledger requests",
  },
  {
    slug: "booking",
    title: "Booking and appointments",
    for: "Clinics, salons, consultants, showrooms",
    summary: "Customers pick a service, person and slot. Staff see the day's calendar, block time and send reminders.",
    features: ["Booking in four steps", "Only free slots shown", "Staff day calendar", "WhatsApp reminder text ready"],
    replaces: "Back-and-forth calls to fix a time",
  },
  {
    slug: "ai-assistant",
    title: "Catalogue assistant",
    for: "Catalogue websites",
    summary: "Answers price, minimum order, delivery and product questions from the business's own catalogue, and hands over a lead.",
    features: ["Answers from the site's own data", "Understands simple Hinglish", "Collects name and number", "Hands over to WhatsApp"],
    replaces: "Missed late-night enquiries",
  },
];
