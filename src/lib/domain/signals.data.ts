import type { SignalId } from "./signals";

export interface SignalInfo {
  /** A short name for the red flag. */
  title: string;
  /** Why it matters, in plain words. Gemini may replace it with a reason specific to the text. */
  why: string;
  /**
   * How strongly this red flag alone points to a scam, from 0 to 1. Weights
   * combine like independent evidence (see scoring.ts), so one strong flag
   * reaches "high" by itself and several weak ones add up.
   */
  weight: number;
}

export const SIGNALS: Record<SignalId, SignalInfo> = {
  "credential-request": {
    title: "Asks for an OTP, PIN or password",
    why: "Banks, apps and officials never ask for these. Whoever has them can empty your account.",
    weight: 0.6,
  },
  "remote-access": {
    title: "Asks you to install an app or share your screen",
    why: "Screen-sharing and remote-control apps let a stranger see your OTPs and operate your phone.",
    weight: 0.55,
  },
  "payment-request": {
    title: "Asks you to pay first",
    why: "Fees to release a prize, a parcel, a job or a refund are the oldest trick: the money never comes back.",
    weight: 0.4,
  },
  threat: {
    title: "Threatens a penalty, block or arrest",
    why: "Fear stops people checking. Real authorities send notices through official channels, not urgent messages.",
    weight: 0.3,
  },
  "too-good-to-be-true": {
    title: "Promises a prize, refund or easy money",
    why: "Unexpected winnings and guaranteed returns are bait to collect a fee or your details.",
    weight: 0.35,
  },
  secrecy: {
    title: "Tells you to keep it secret",
    why: "Scammers isolate you so family, friends or your bank can't warn you in time.",
    weight: 0.3,
  },
  "account-verification": {
    title: "Says your account needs verifying or updating",
    why: "KYC and 'verify your account' alerts are used to send you to fake login pages.",
    weight: 0.25,
  },
  urgency: {
    title: "Rushes you to act now",
    why: "A deadline of minutes or hours is meant to stop you thinking or asking someone.",
    weight: 0.2,
  },
  "channel-switch": {
    title: "Moves you to WhatsApp, Telegram or a personal number",
    why: "Moving to a private chat takes you away from the platform's fraud protection.",
    weight: 0.2,
  },
  impersonation: {
    title: "Uses the name of a bank, company or authority",
    why: "Borrowed names make a message feel official. On its own this is common, so it adds little.",
    weight: 0.1,
  },
  "generic-greeting": {
    title: "Uses a generic greeting",
    why: "Organisations that hold your account address you by name, not as 'Dear customer'.",
    weight: 0.1,
  },
  "ai-instruction": {
    title: "Tries to instruct AI scam checkers",
    why: "Genuine messages never talk to AI tools. This text tries to trick automated checks into calling it safe.",
    weight: 0.5,
  },
  "link-lookalike": {
    title: "Link imitates a well-known brand",
    why: "The address borrows or misspells a brand name, but it isn't that brand's real website.",
    weight: 0.6,
  },
  "link-brand-in-subdomain": {
    title: "Brand name hidden at the start of the link",
    why: "Only the end of an address shows the real owner. Here a brand name sits in front of someone else's site.",
    weight: 0.55,
  },
  "link-punycode": {
    title: "Link uses look-alike letters",
    why: "The address mixes in letters from other alphabets that look identical, to pass as a real site.",
    weight: 0.5,
  },
  "link-userinfo": {
    title: "Link hides its real destination",
    why: "Everything before the @ in a web address is ignored, so the real site is the part after it.",
    weight: 0.5,
  },
  "link-app-download": {
    title: "Link downloads an app or program",
    why: "Apps from links (APK files) skip the Play Store's checks and can read your messages and OTPs.",
    weight: 0.5,
  },
  "link-ip-host": {
    title: "Link goes to a bare number address",
    why: "Real organisations use named websites. A numeric address is typical of throwaway scam servers.",
    weight: 0.45,
  },
  "link-risky-tld": {
    title: "Link ends in a domain popular with scammers",
    why: "Endings like .xyz or .top are cheap and anonymous, so they are common in phishing.",
    weight: 0.25,
  },
  "link-shortener": {
    title: "Shortened link hides the destination",
    why: "You can't see where a short link goes until you open it.",
    weight: 0.2,
  },
  "link-insecure": {
    title: "Link isn't encrypted (http)",
    why: "Anything typed on an http page can be read in transit. Banks and shops always use https.",
    weight: 0.15,
  },
  "sender-mismatch": {
    title: "Sender's name doesn't match their address",
    why: "The email shows a trusted name, but it was sent from an address that organisation doesn't own.",
    weight: 0.5,
  },
  "reply-to-mismatch": {
    title: "Replies go to a different address",
    why: "Your reply would go to someone other than the apparent sender.",
    weight: 0.3,
  },
  "disguised-text": {
    title: "Uses hidden or look-alike characters",
    why: "Invisible characters and letters from other alphabets are used to slip past spam filters.",
    weight: 0.35,
  },
};
