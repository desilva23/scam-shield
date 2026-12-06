import { Icon } from "./Icon";

const CHECKS = [
  ["Pressure", "urgency, threats, secrecy, and prizes or jobs that need a fee first."],
  ["Requests for codes", "OTPs, PINs, passwords, and screen-sharing or remote-control apps."],
  ["Fake links", "lookalike brand names, hidden destinations, app downloads, risky endings."],
  ["Forged emails", "a trusted sender name on an address that organisation doesn't own."],
  ["Disguised text", "invisible characters and letters borrowed from other alphabets."],
] as const;

/** Before the first check, the result area teaches what the checker looks for. */
export function EmptyState() {
  return (
    <div className="empty-state">
      <h2>What Scam Shield looks for</h2>
      <ul className="check-list">
        {CHECKS.map(([name, detail]) => (
          <li key={name}>
            <strong>{name}:</strong> {detail}
          </li>
        ))}
      </ul>
      <p className="privacy-note">
        <Icon name="shield" />
        <span>
          Nothing you paste is stored. Card, Aadhaar, PAN and OTP numbers are masked before any AI
          sees the text.
        </span>
      </p>
    </div>
  );
}
