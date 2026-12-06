import { HELPLINE, REPORTING_SITE } from "@/lib/domain/recovery.data";
import { Icon } from "./Icon";

/** The top bar and the centered headline above the checker. */
export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="top-bar">
        <p className="wordmark">
          <Icon name="shield" />
          Scam Shield
        </p>
        <p className="powered-by">Explained by Google Gemini</p>
      </div>
      <div className="hero">
        <h1>Is this message a scam?</h1>
        <p>
          Paste any SMS, WhatsApp, email, link or chat. See how risky it is, the exact words that
          gave it away, and what to do next.
        </p>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>
        Lost money to a scam? Call <a href={`tel:${HELPLINE}`}>{HELPLINE}</a> straight away and
        report it at <a href={`https://${REPORTING_SITE}`}>{REPORTING_SITE}</a>.
      </p>
      <p>
        Scam Shield never stores what you paste. Its score comes from transparent rules; Google
        Gemini explains them. A low score is not a guarantee: when in doubt, ask someone you trust.
      </p>
    </footer>
  );
}
