// What to do if the reader already responded. These steps are fixed text,
// never generated: in a crisis the advice must be right every time, and the
// numbers and sites must be the real official ones.

/** India's national cyber-fraud helpline. Calling within hours can freeze stolen money. */
export const HELPLINE = "1930";
export const REPORTING_SITE = "cybercrime.gov.in";
/** The Department of Telecom's Chakshu service, for reporting fraud calls and messages. */
export const CHAKSHU_SITE = "sancharsaathi.gov.in";

export const EXPOSURES = ["clicked", "shared-code", "paid", "installed-app", "shared-id"] as const;
export type Exposure = (typeof EXPOSURES)[number];

export interface ExposureInfo {
  /** The choice as the reader would say it. */
  label: string;
  steps: readonly string[];
}

export const RECOVERY: Record<Exposure, ExposureInfo> = {
  clicked: {
    label: "I opened the link",
    steps: [
      "If you didn't type anything, close the page and clear your browser's history and data.",
      "If you entered a password, change it now on the real site, and anywhere else you use it.",
      "If you entered card or bank details, follow the steps for sharing a code or password.",
    ],
  },
  "shared-code": {
    label: "I shared an OTP, PIN or password",
    steps: [
      "Call your bank on the number printed on your card and ask them to block cards and net banking.",
      "Change your banking and email passwords, and turn on two-step verification.",
      `Check recent transactions. If money moved, call ${HELPLINE} straight away.`,
    ],
  },
  paid: {
    label: "I paid money",
    steps: [
      `Call ${HELPLINE} now: the first hours matter most for freezing the money.`,
      "Tell your bank or UPI app about the fraud, with the transaction ID.",
      `File a complaint at ${REPORTING_SITE} with screenshots, numbers and transaction IDs.`,
    ],
  },
  "installed-app": {
    label: "I installed an app they sent",
    steps: [
      "Turn on airplane mode, then uninstall the app and remove any permissions it was given.",
      "Don't open banking apps on this phone until it has been checked or reset.",
      "From another device, change your banking and email passwords and tell your bank.",
    ],
  },
  "shared-id": {
    label: "I shared Aadhaar, PAN or other ID",
    steps: [
      "Lock your Aadhaar biometrics in the mAadhaar app or on the UIDAI website.",
      "Watch for loans or SIM cards taken out in your name, and tell your bank.",
      `Report the misuse at ${REPORTING_SITE}.`,
    ],
  },
};
