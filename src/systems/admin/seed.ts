import type { InboxEntry, InboxStatus } from "@/kit/inbox";

/**
 * Sample enquiries so the panel has a believable month of data on first open. Names, firms
 * and numbers are placeholders. Dates are relative to today so the chart always looks current.
 */
type S = [daysAgo: number, hour: number, site: string, siteName: string, kind: string, name: string, phone: string, company: string, city: string, status: InboxStatus, message: string, items?: string[]];

const ROWS: S[] = [
  [0, 10, "textile", "Kesar Fabrics", "Bulk enquiry", "Rohit Agarwal", "9829011234", "Agarwal Saree Kendra", "Jaipur", "new", "Need rates for 20 than, mixed colours. Transport by VRL.", ["KF-2141", "KF-2138"]],
  [0, 9, "textile", "Kesar Fabrics", "Swatch card", "Neha Kothari", "9898012345", "Kothari Fashions", "Ahmedabad", "new", "Please courier swatch card of new prints.", ["KF-2136", "KF-2133", "KF-2129"]],
  [1, 17, "industrial", "Vardhan Precision Components", "RFQ", "S. Iyer", "9840023456", "Sample Pumps Pvt Ltd", "Chennai", "new", "Impeller shaft, EN8, 2,000 pcs per month. Drawing to follow."],
  [1, 12, "textile", "Kesar Fabrics", "Bulk enquiry", "Imran Shaikh", "9820034567", "Noor Garments", "Mumbai", "replied", "Rayon solids, 4 colours, 10 than each."],
  [2, 15, "distribution", "Metro Electricals", "Rate request", "Pawan Gupta", "9810045678", "Gupta Electric Works", "Ghaziabad", "quoted", "MCB and wire list attached in WhatsApp.", ["ME-MCB-32", "ME-W-1.5"]],
  [2, 11, "textile", "Kesar Fabrics", "Bulk enquiry", "Sunita Jain", "9414056789", "Jain Cloth House", "Bhilwara", "won", "Ordered 12 than of KF-2117 madras check."],
  [3, 18, "tiles", "Stonecraft Ceramics", "Dealer enquiry", "Harpreet Singh", "9815067890", "Singh Tiles & Sanitary", "Ludhiana", "replied", "Want dealership for Ludhiana district."],
  [3, 10, "packaging", "Boxwell Packaging", "Quote", "Ankit Bansal", "9899078901", "Sample Foods LLP", "Noida", "quoted", "5-ply RSC 400x300x300, 3,000 boxes monthly."],
  [4, 16, "textile", "Kesar Fabrics", "Swatch card", "Farah Khan", "9837089012", "Zoya Boutique", "Lucknow", "replied", "Embroidered range, swatch card please."],
  [4, 12, "export-house", "Aravali Home & Craft", "Buyer enquiry", "Claire Martin", "9001090123", "Sample Home Ltd", "Lyon", "new", "Looking for block-printed table linen, 500 sets per colour."],
  [5, 14, "chemicals", "Coastal Specialty Chemicals", "TDS request", "R. Patel", "9824001234", "Sample Coatings", "Vadodara", "replied", "Need TDS and MSDS for the defoamer."],
  [6, 11, "textile", "Kesar Fabrics", "Bulk enquiry", "Mahesh Soni", "9928012345", "Soni Textiles", "Jodhpur", "lost", "Price too high compared to local market."],
  [6, 17, "logistics", "Highway Cargo Movers", "Rate request", "Vivek Rana", "9811023456", "Sample Appliances", "Faridabad", "won", "FTL Delhi to Pune, 32 ft, twice a week."],
  [7, 13, "agro", "Saffronfield Agro Exports", "Sample request", "Omar Haddad", "9001034567", "Sample Trading FZE", "Dubai", "quoted", "Cumin 99% Europe grade, 2 FCL."],
  [8, 10, "textile", "Kesar Fabrics", "Bulk enquiry", "Kavita Rao", "9845045678", "Rao Silks", "Bengaluru", "won", "Chanderi zari check 8 than."],
  [9, 15, "garments", "Northline Knitwear", "Costing request", "Tom Fischer", "9001056789", "Sample Apparel GmbH", "Hamburg", "replied", "Polo shirt, 220 GSM pique, 6,000 pcs in 3 colours."],
  [10, 12, "textile", "Kesar Fabrics", "Swatch card", "Pooja Mehta", "9978067890", "Mehta Creations", "Rajkot", "won", "Prints swatch card."],
  [11, 16, "fitness", "Ironwood Studio", "Free session booking", "Aditya Sharma", "9711078901", "", "Gurugram", "won", "Strength Foundations, Mon 06:30."],
  [12, 11, "industrial", "Vardhan Precision Components", "RFQ", "D. Kulkarni", "9822089012", "Sample Valves", "Pune", "quoted", "Valve body, CF8M, 300 pcs."],
  [13, 14, "textile", "Kesar Fabrics", "Bulk enquiry", "Ritu Arora", "9876090123", "Arora Suits", "Amritsar", "lost", "Needed delivery in 2 days, not possible."],
  [14, 10, "distribution", "Metro Electricals", "Rate request", "Salim Qureshi", "9810101234", "Qureshi Electricals", "Meerut", "won", "Monthly order list."],
  [15, 18, "textile", "Kesar Fabrics", "Bulk enquiry", "Deepak Goyal", "9829112345", "Goyal Fabrics", "Kota", "replied", "Georgette RFD 50 than."],
  [16, 12, "tiles", "Stonecraft Ceramics", "Quote", "Meena Reddy", "9849123456", "", "Hyderabad", "won", "600x1200 marble look, 140 boxes."],
  [18, 15, "textile", "Kesar Fabrics", "Swatch card", "Aslam Ansari", "9839134567", "Ansari Cloth Store", "Kanpur", "replied", ""],
  [19, 11, "packaging", "Boxwell Packaging", "Quote", "Shalini Verma", "9958145678", "Sample Cosmetics", "Delhi", "lost", "Mono cartons, went with another vendor."],
  [21, 13, "textile", "Kesar Fabrics", "Bulk enquiry", "Nitin Bhatia", "9814156789", "Bhatia Textiles", "Jalandhar", "won", "Rayon dyed, 30 than."],
  [23, 16, "export-house", "Aravali Home & Craft", "Buyer enquiry", "Sofia Rossi", "9001167890", "Sample Casa SRL", "Milan", "replied", "Quilts in neel collection, sampling."],
  [25, 10, "textile", "Kesar Fabrics", "Bulk enquiry", "Gopal Das", "9431178901", "Das Vastralaya", "Patna", "won", ""],
];

export function seedEnquiries(now = Date.now()): InboxEntry[] {
  return ROWS.map((r, i) => {
    const d = new Date(now - r[0] * 864e5);
    d.setHours(r[1], (i * 17) % 60, 0, 0);
    if (d.getTime() > now) d.setTime(now - (i + 1) * 9e5);
    return {
      id: `s${i + 1}`,
      site: r[2],
      siteName: r[3],
      kind: r[4],
      name: r[5],
      phone: r[6],
      company: r[7] || undefined,
      city: r[8],
      status: r[9],
      message: r[10] || undefined,
      items: r[11],
      at: d.toISOString(),
      owner: r[9] === "new" ? undefined : ["Priya", "Rakesh", "Priya", "Sameer"][i % 4],
    };
  });
}

export type Activity = { at: string; who: string; what: string };

export const TEAM = [
  { id: "u1", name: "Rakesh Shah", email: "rakesh@kesar-sample.in", role: "Owner", last: "Today" },
  { id: "u2", name: "Priya Desai", email: "priya@kesar-sample.in", role: "Manager", last: "Today" },
  { id: "u3", name: "Sameer Vora", email: "sameer@kesar-sample.in", role: "Sales", last: "Yesterday" },
  { id: "u4", name: "Kiran Patel", email: "kiran@kesar-sample.in", role: "Sales", last: "3 days ago" },
] as const;

export const ROLES = ["Owner", "Manager", "Sales"] as const;
export type Role = (typeof ROLES)[number];

export const PERMISSIONS: { what: string; roles: Role[] }[] = [
  { what: "See and reply to enquiries", roles: ["Owner", "Manager", "Sales"] },
  { what: "Change enquiry owner", roles: ["Owner", "Manager"] },
  { what: "Add and edit designs", roles: ["Owner", "Manager"] },
  { what: "Publish or hide designs", roles: ["Owner", "Manager"] },
  { what: "Change rates", roles: ["Owner"] },
  { what: "Edit homepage text", roles: ["Owner", "Manager"] },
  { what: "Add team members", roles: ["Owner"] },
  { what: "Export enquiries to Excel", roles: ["Owner", "Manager"] },
];
