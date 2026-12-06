// Brands scammers imitate most in India, with the domains each one really
// owns, and the lists the link checks read. A link that names a brand but is
// not on that brand's own domain is a lookalike.

export interface Brand {
  /** How the brand is written in messages. */
  name: string;
  /** Lower-case words that stand for the brand inside a web address. */
  keywords: readonly string[];
  /** Registrable domains the brand owns. */
  domains: readonly string[];
}

export const BRANDS: readonly Brand[] = [
  { name: "SBI", keywords: ["sbi", "onlinesbi"], domains: ["sbi.co.in", "onlinesbi.sbi"] },
  { name: "HDFC", keywords: ["hdfc", "hdfcbank"], domains: ["hdfcbank.com", "hdfc.com"] },
  { name: "ICICI", keywords: ["icici", "icicibank"], domains: ["icicibank.com"] },
  { name: "Axis Bank", keywords: ["axisbank"], domains: ["axisbank.com"] },
  { name: "Kotak", keywords: ["kotak"], domains: ["kotak.com"] },
  { name: "Paytm", keywords: ["paytm"], domains: ["paytm.com"] },
  { name: "PhonePe", keywords: ["phonepe"], domains: ["phonepe.com"] },
  { name: "Amazon", keywords: ["amazon"], domains: ["amazon.in", "amazon.com"] },
  { name: "Flipkart", keywords: ["flipkart"], domains: ["flipkart.com"] },
  { name: "Myntra", keywords: ["myntra"], domains: ["myntra.com"] },
  { name: "IRCTC", keywords: ["irctc"], domains: ["irctc.co.in"] },
  { name: "India Post", keywords: ["indiapost"], domains: ["indiapost.gov.in"] },
  { name: "Blue Dart", keywords: ["bluedart"], domains: ["bluedart.com"] },
  { name: "Delhivery", keywords: ["delhivery"], domains: ["delhivery.com"] },
  { name: "FedEx", keywords: ["fedex"], domains: ["fedex.com"] },
  { name: "DHL", keywords: ["dhl"], domains: ["dhl.com"] },
  { name: "Aadhaar", keywords: ["uidai", "aadhaar"], domains: ["uidai.gov.in"] },
  { name: "Income Tax", keywords: ["incometax"], domains: ["incometax.gov.in"] },
  { name: "EPFO", keywords: ["epfo", "epfindia"], domains: ["epfindia.gov.in"] },
  { name: "Netflix", keywords: ["netflix"], domains: ["netflix.com"] },
  {
    name: "Microsoft",
    keywords: ["microsoft", "office365"],
    domains: ["microsoft.com", "live.com"],
  },
  { name: "Apple", keywords: ["apple", "icloud"], domains: ["apple.com", "icloud.com"] },
  { name: "Google", keywords: ["google", "gmail"], domains: ["google.com", "gmail.com"] },
  { name: "PayPal", keywords: ["paypal"], domains: ["paypal.com"] },
  { name: "WhatsApp", keywords: ["whatsapp"], domains: ["whatsapp.com"] },
  { name: "Instagram", keywords: ["instagram"], domains: ["instagram.com"] },
  { name: "Facebook", keywords: ["facebook"], domains: ["facebook.com"] },
  { name: "LinkedIn", keywords: ["linkedin"], domains: ["linkedin.com"] },
];

/**
 * Registries that only verified owners can register under: Indian government
 * domains, and the .bank.in space RBI reserved for banks. A link here is never
 * treated as a lookalike.
 */
export const RESTRICTED_SUFFIXES = ["gov.in", "nic.in", "bank.in"] as const;

/** Two-part endings, so `sbi.co.in` counts as one registrable domain, not `co.in`. */
export const TWO_PART_SUFFIXES = new Set([
  "co.in",
  "org.in",
  "net.in",
  "ac.in",
  "edu.in",
  "firm.in",
  "gen.in",
  "ind.in",
  "co.uk",
  "org.uk",
  "com.au",
  ...RESTRICTED_SUFFIXES,
]);

export const SHORTENERS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "is.gd",
  "cutt.ly",
  "rb.gy",
  "ow.ly",
  "shorturl.at",
  "tiny.cc",
  "rebrand.ly",
  "t.ly",
  "s.id",
]);

/** Cheap, loosely policed endings that dominate phishing reports. */
export const RISKY_TLDS = new Set([
  "xyz",
  "top",
  "click",
  "icu",
  "tk",
  "ml",
  "ga",
  "cf",
  "gq",
  "buzz",
  "rest",
  "cam",
  "zip",
  "mov",
  "sbs",
  "cfd",
  "lol",
  "shop",
  "online",
  "site",
  "live",
  "support",
]);

/**
 * Endings accepted for a link written without http:// or www. Without this
 * list, "Mr.Sharma" would be read as a web address.
 */
export const COMMON_TLDS = new Set([
  "com",
  "in",
  "org",
  "net",
  "co",
  "io",
  "info",
  "app",
  "me",
  "biz",
  "uk",
  "us",
  "ly",
  "gl",
  "gy",
  "at",
  "cc",
  "id",
  "sbi",
  ...RISKY_TLDS,
]);
