import { HELPLINE, REPORTING_SITE } from "@/lib/domain/recovery.data";
import { Icon } from "./Icon";

/** Repeated tiny text, like the microprinting on a cheque: decoration, so hidden from assistive tech. */
const MICROPRINT = "SCAM SHIELD · CHECK BEFORE YOU CLICK · ".repeat(12);

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <p className="wordmark">
          <Icon name="shield" />
          Scam Shield
        </p>
        <h1>Is this a scam? Paste it and see why, and what to do.</h1>
      </div>
      <p className="microprint" aria-hidden="true">
        {MICROPRINT}
      </p>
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
