import type { SiteConfig, SiteCopy } from "@/sites/types";

/** Default wording for the shared sections, written for a wholesale or manufacturing business. */
export function copyOf(site: SiteConfig): SiteCopy {
  const p = site.labels.products.toLowerCase();
  return {
    categoriesTitle: "Browse by category",
    categoriesText: `Every range is available in bulk with a clear minimum order. Tap a category to see the full ${p} with specifications.`,
    featuredEyebrow: "Most enquired",
    featuredTitle: "Popular with our buyers",
    featuredText: `Add ${p} to your ${site.labels.listName.toLowerCase()} and send one enquiry on WhatsApp. We reply with today's rates, stock and dispatch date.`,
    highlightsEyebrow: "Why buyers choose us",
    highlightsTitle: "Built for bulk buyers who cannot afford delays",
    processEyebrow: "How ordering works",
    processLines: ["From first message", "to dispatch"],
    processEmphasis: "dispatch",
    testimonialsTitle: "Trusted by businesses across India",
    ctaLines: ["Get today's price", "in one message"],
    ctaEmphasis: "one message",
    moqLabel: "Minimum order",
    priceLabel: "Price",
    priceFallback: "Ask for best price",
    priceNote: "GST extra as applicable",
    leadLabel: "Dispatch",
    terms: [
      ["Payment", "Advance or LC for new buyers. Credit terms for regular accounts."],
      ["Invoice", "GST invoice with e-way bill on every dispatch."],
      ["Samples", "Swatch or sample on request, adjusted against the first order."],
      ["Dispatch", "Transport of your choice, or our regular carriers."],
    ],
    ...site.copy,
  };
}
