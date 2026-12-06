import { BRANDS, RESTRICTED_SUFFIXES, TWO_PART_SUFFIXES, type Brand } from "./brands.data";

// Who really owns a web address is decided by its registrable domain, the
// part just before the ending: in `sbi.co.in.verify-now.top` that is
// `verify-now.top`, whatever the start says. These helpers find it, and ask
// whether a domain imitates a brand it doesn't belong to.

/** Digits and letter pairs scammers swap in for letters that look the same. */
const LOOKALIKE_SWAPS: readonly (readonly [RegExp, string])[] = [
  [/0/g, "o"],
  [/1/g, "l"],
  [/3/g, "e"],
  [/4/g, "a"],
  [/5/g, "s"],
  [/7/g, "t"],
  [/rn/g, "m"],
  [/vv/g, "w"],
];

/**
 * Prefixes and typos are only judged for brand words this long. Shorter ones
 * collide with ordinary words: "apply" is one letter from "apple".
 */
const MIN_TYPO_LENGTH = 6;

export type BrandMisuse = "lookalike" | "subdomain";

/** The last label of a host: `xyz` for `sbi-kyc.xyz`. */
export function topLevel(host: string): string {
  return host.slice(host.lastIndexOf(".") + 1);
}

export function registrableDomain(host: string): string {
  const labels = host.toLowerCase().split(".");
  const lastTwo = labels.slice(-2).join(".");
  return labels.slice(TWO_PART_SUFFIXES.has(lastTwo) ? -3 : -2).join(".");
}

/** Under a registry only verified owners can use, such as gov.in or bank.in. */
export function isRestricted(domain: string): boolean {
  return RESTRICTED_SUFFIXES.some((suffix) => domain === suffix || domain.endsWith(`.${suffix}`));
}

export function isOfficialFor(brand: Brand, domain: string): boolean {
  return isRestricted(domain) || brand.domains.includes(domain);
}

function isAnyBrandsOwn(domain: string): boolean {
  return isRestricted(domain) || BRANDS.some((brand) => brand.domains.includes(domain));
}

function undoSwaps(label: string): string {
  return LOOKALIKE_SWAPS.reduce((text, [pattern, letter]) => text.replace(pattern, letter), label);
}

/** True when one letter added, removed or changed turns one word into the other. */
function withinOneEdit(a: string, b: string): boolean {
  const [short, long] = a.length <= b.length ? [a, b] : [b, a];
  if (long.length - short.length > 1) return false;
  let same = 0;
  while (same < short.length && short[same] === long[same]) same++;
  // After the first difference, the rest must match once one letter is skipped.
  const rest = long.length === short.length ? short.slice(same + 1) : short.slice(same);
  return rest === long.slice(same + 1);
}

/** Does this domain label borrow or misspell the brand word? */
function imitates(label: string, keyword: string): boolean {
  const plain = undoSwaps(label);
  if (label.split("-").includes(keyword) || plain === keyword) return true;
  if (keyword.length < MIN_TYPO_LENGTH) return false;
  return plain.startsWith(keyword) || withinOneEdit(plain, keyword);
}

/** The brand a host misuses, and how, or null when it names no brand or is the brand's own. */
export function brandMisuse(host: string): { brand: Brand; how: BrandMisuse } | null {
  const domain = registrableDomain(host);
  if (isAnyBrandsOwn(domain)) return null;
  const label = domain.slice(0, domain.indexOf("."));
  const prefix = host.toLowerCase().slice(0, -domain.length).split(/[.-]/);
  for (const brand of BRANDS) {
    if (brand.keywords.some((keyword) => imitates(label, keyword))) {
      return { brand, how: "lookalike" };
    }
    if (brand.keywords.some((keyword) => prefix.includes(keyword))) {
      return { brand, how: "subdomain" };
    }
  }
  return null;
}
