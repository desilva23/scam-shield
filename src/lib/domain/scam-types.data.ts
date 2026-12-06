import type { ScamType } from "./signals";

// The name of each kind of scam, and the topic words that identify it when
// Gemini isn't there to name it. Advice for each kind is in guidance.data.ts.

export interface ScamTypeInfo {
  /** The name shown on the verdict. */
  label: string;
  /** Topic words that point to this kind of scam when Gemini isn't available. */
  hints: readonly string[];
}

export const SCAM_TYPE_INFO: Record<ScamType, ScamTypeInfo> = {
  "bank-kyc": {
    label: "Bank or KYC impersonation",
    hints: ["kyc", "bank", "debit card", "credit card", "upi", "net banking", "atm", "pan card"],
  },
  "government-threat": {
    label: "Fake police, court or government threat",
    hints: [
      "police",
      "inspector",
      "cyber cell",
      "digital arrest",
      "arrest",
      "cbi",
      "customs",
      "income tax",
      "court",
      "narcotics",
      "trai",
      "electricity",
      "warrant",
    ],
  },
  delivery: {
    label: "Fake parcel or delivery problem",
    hints: [
      "parcel",
      "courier",
      "package",
      "shipment",
      "delivery",
      "india post",
      "fedex",
      "dhl",
      "blue dart",
      "delhivery",
    ],
  },
  "job-offer": {
    label: "Fake job or task-based earning offer",
    hints: [
      "job",
      "salary",
      "hiring",
      "recruiter",
      "part time",
      "work from home",
      "task",
      "vacancy",
      "interview",
    ],
  },
  "prize-lottery": {
    label: "Fake prize, lottery or lucky draw",
    hints: ["lottery", "prize", "winner", "lucky draw", "kbc", "jackpot", "reward"],
  },
  investment: {
    label: "Investment or trading scam",
    hints: [
      "invest",
      "investment",
      "trading",
      "crypto",
      "bitcoin",
      "returns",
      "profit",
      "stock",
      "ipo",
      "forex",
    ],
  },
  "shopping-deal": {
    label: "Fake offer or discount",
    hints: [
      "offer",
      "discount",
      "sale",
      "cashback",
      "coupon",
      "free gift",
      "iphone",
      "deal",
      "order",
    ],
  },
  "tech-support": {
    label: "Fake tech support or refund",
    hints: [
      "virus",
      "refund",
      "anydesk",
      "teamviewer",
      "hacked",
      "computer",
      "technician",
      "support",
    ],
  },
  "account-phishing": {
    label: "Phishing for your login details",
    hints: [
      "password",
      "login",
      "sign in",
      "account",
      "verify",
      "netflix",
      "instagram",
      "whatsapp",
      "email",
    ],
  },
  "other-scam": { label: "Likely scam", hints: [] },
  "no-scam-detected": { label: "No common scam pattern", hints: [] },
};
