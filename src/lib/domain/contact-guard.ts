import { registrableDomain } from "./domains";
import { inspectLinks } from "./links";
import { CHAKSHU_SITE, REPORTING_SITE } from "./recovery.data";

// A model can invent a plausible helpline number or website, and a scam
// checker that sends people to a fake helpline is worse than none. Any
// sentence from Gemini that mentions a phone number, email address or website
// other than the official reporting sites is dropped, and the built-in advice
// is used instead.

const OFFICIAL_SITES = new Set([REPORTING_SITE, CHAKSHU_SITE]);
/** Eight or more digits, possibly spaced or hyphenated: a phone or account number. */
const LONG_NUMBER = /\d(?:[ -]?\d){7,}/;

export function mentionsUnofficialContact(text: string): boolean {
  if (LONG_NUMBER.test(text) || text.includes("@")) return true;
  return inspectLinks(text).some((link) => !OFFICIAL_SITES.has(registrableDomain(link.host)));
}
