import { MAX_LINKS, type LinkReport } from "../contracts";
import { COMMON_TLDS, RISKY_TLDS, SHORTENERS } from "./brands.data";
import { brandMisuse, registrableDomain, topLevel } from "./domains";
import { clip } from "./normalize";
import type { LinkSignal } from "./signals";

// Finds web addresses in pasted text and inspects each one without opening
// it. The server never fetches a pasted link: visiting it could alert the
// scammer, and fetching user-supplied URLs is how servers get attacked (SSRF).

interface FoundLink {
  url: URL;
  /** Whether the text spelled out http:// or https://, rather than a bare domain. */
  explicitScheme: boolean;
}

const MAX_PATH_CHARS = 40;
/** Defanging lengthens the host, so the whole display is clipped too. */
const MAX_DISPLAY_CHARS = 150;
const LEADING_PUNCTUATION = /^[("'<[{]+/;
/** Punctuation that ends a sentence around a link rather than belonging to it. */
const TRAILING_PUNCTUATION = ")\"'>]}.,;:!?";
const DEFANGED_DOT = /\[\.\]|\(\.\)|\[dot\]/gi;
const SCHEME = /^https?:\/\//i;
/** One label of a host name. Letters may come from any alphabet. */
const HOST_LABEL = /^[\p{L}\p{N}-]+$/u;
const IPV4 = /^\d{1,3}(?:\.\d{1,3}){3}$/;
const APP_FILE = /\.(?:apk|exe|msi|scr|bat|dmg)$/i;

/** Reverses the "defanging" people use to share links safely: hxxp, [.] and (.). */
function undefang(token: string): string {
  return token.replace(DEFANGED_DOT, ".").replace(/^hxxp/i, "http");
}

function looksLikeBareLink(text: string): boolean {
  const host = text.slice(0, text.search(/[/?#]|$/)).toLowerCase();
  const labels = host.split(".");
  if (text.includes("@") || labels.length < 2 || !labels.every((label) => HOST_LABEL.test(label))) {
    return false;
  }
  return IPV4.test(host) || COMMON_TLDS.has(topLevel(host));
}

function trimTrailing(token: string): string {
  let end = token.length;
  while (end > 0 && TRAILING_PUNCTUATION.includes(token.charAt(end - 1))) end--;
  return token.slice(0, end);
}

function parseToken(token: string): FoundLink | null {
  const cleaned = undefang(trimTrailing(token.replace(LEADING_PUNCTUATION, "")));
  const explicitScheme = SCHEME.test(cleaned);
  if (!explicitScheme && !looksLikeBareLink(cleaned)) return null;
  const url = URL.parse(explicitScheme ? cleaned : `http://${cleaned}`);
  return url?.hostname.includes(".") ? { url, explicitScheme } : null;
}

function linkSignals({ url, explicitScheme }: FoundLink): LinkSignal[] {
  const host = url.hostname;
  const misuse = brandMisuse(host);
  const checks: readonly (readonly [LinkSignal, boolean])[] = [
    ["link-lookalike", misuse?.how === "lookalike"],
    ["link-brand-in-subdomain", misuse?.how === "subdomain"],
    ["link-punycode", host.split(".").some((label) => label.startsWith("xn--"))],
    ["link-userinfo", url.username !== "" || url.password !== ""],
    ["link-app-download", APP_FILE.test(url.pathname)],
    ["link-ip-host", IPV4.test(host)],
    ["link-risky-tld", RISKY_TLDS.has(topLevel(host))],
    ["link-shortener", SHORTENERS.has(registrableDomain(host))],
    ["link-insecure", explicitScheme && url.protocol === "http:"],
  ];
  return checks.filter(([, hit]) => hit).map(([signal]) => signal);
}

/** The address made unclickable, as safety researchers write it: `sbi-kyc[.]xyz/login`. */
function display({ hostname, pathname, search }: URL): string {
  const path = `${pathname === "/" ? "" : pathname}${search}`;
  return clip(`${hostname.replaceAll(".", "[.]")}${clip(path, MAX_PATH_CHARS)}`, MAX_DISPLAY_CHARS);
}

/** Every distinct link in the text, up to ten, with what is wrong with each. */
export function inspectLinks(text: string): LinkReport[] {
  const reports = new Map<string, LinkReport>();
  for (const token of text.split(/\s+/)) {
    const link = parseToken(token);
    if (link && !reports.has(link.url.href)) {
      const { hostname } = link.url;
      reports.set(link.url.href, {
        display: display(link.url),
        host: hostname,
        signals: linkSignals(link),
      });
    }
    if (reports.size === MAX_LINKS) break;
  }
  return [...reports.values()];
}
