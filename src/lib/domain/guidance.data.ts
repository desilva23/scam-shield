import type { Actions } from "../contracts";
import type { ScamType } from "./signals";

// What to do for each kind of scam: the built-in advice, used when Gemini is
// off, and in place of any Gemini sentence that mentions an unofficial contact.

export const GUIDANCE: Record<ScamType, Actions> = {
  "bank-kyc": {
    now: ["Don't reply, call or click. Delete the message once you've reported it."],
    avoid: [
      "Never share an OTP, PIN, CVV or password, not even with someone who says they are from your bank.",
    ],
    verify: [
      "Call the number printed on your card or passbook, or open your bank's own app, and ask whether there is any problem with your account.",
    ],
  },
  "government-threat": {
    now: [
      "Hang up or stop replying. No agency arrests or fines anyone over a phone or video call.",
    ],
    avoid: [
      "Don't pay any 'fine', 'security deposit' or 'verification amount', and don't stay on a video call.",
    ],
    verify: [
      "Contact the agency through its official website or your local police station, using details you find yourself.",
    ],
  },
  delivery: {
    now: [
      "Ignore the link. Real couriers don't ask for fees or address updates through random links.",
    ],
    avoid: ["Don't pay a 'redelivery' or 'customs' charge from a message link."],
    verify: [
      "Track the parcel on the courier's official website or app with the tracking number from your order.",
    ],
  },
  "job-offer": {
    now: ["Stop replying, and leave any Telegram or WhatsApp group the 'recruiter' added you to."],
    avoid: [
      "Never pay a registration fee or 'deposit' to unlock tasks or earnings. Real employers pay you.",
    ],
    verify: ["Look the company up on its official careers page and confirm the opening there."],
  },
  "prize-lottery": {
    now: ["Ignore it. You can't win a lottery or lucky draw you never entered."],
    avoid: ["Don't pay any tax, fee or charge to 'release' a prize."],
    verify: ["If a brand is named, check its official website or social accounts for the contest."],
  },
  investment: {
    now: ["Don't transfer money, and leave any 'trading tips' group you were added to."],
    avoid: [
      "Ignore any promise of guaranteed or fixed high returns: no real investment can promise that.",
    ],
    verify: [
      "Check that the company or advisor is registered with SEBI before investing anything.",
    ],
  },
  "shopping-deal": {
    now: ["Don't open the link or pay through it."],
    avoid: [
      "Avoid deals that are far below the usual price, especially if payment is by UPI to a person.",
    ],
    verify: [
      "Open the store's official app or type its address yourself, and look for the same offer there.",
    ],
  },
  "tech-support": {
    now: ["End the call or chat, and uninstall any screen-sharing app you were asked to install."],
    avoid: [
      "Never let a caller control your phone or computer, and never open your banking app while they're watching.",
    ],
    verify: ["Contact the company through the support page on its official website."],
  },
  "account-phishing": {
    now: ["Don't enter anything on the linked page. Close it."],
    avoid: [
      "Don't log in through links in messages. Real services never ask for your password by message.",
    ],
    verify: [
      "Open the app, or type the website address yourself, and check your account's notifications there.",
    ],
  },
  "other-scam": {
    now: ["Don't reply, click or pay until you have checked independently."],
    avoid: [
      "Don't share codes, passwords, ID numbers or money with anyone this message points you to.",
    ],
    verify: ["Contact the person or organisation through a number or website you already trust."],
  },
  "no-scam-detected": {
    now: ["Nothing urgent stands out, but scams change all the time, so stay alert."],
    avoid: ["Never share an OTP, PIN or password, whoever asks."],
    verify: [
      "If it asks you to act, confirm through the organisation's official app or website first.",
    ],
  },
};
