import type { LinkReport } from "@/lib/contracts";
import { SIGNALS } from "@/lib/domain/signals.data";

export interface LinkListProps {
  links: readonly LinkReport[];
}

/** Each link found, made unclickable, with what is wrong with its address. */
export function LinkList({ links }: Readonly<LinkListProps>) {
  return (
    <section className="links-section" aria-labelledby="links-heading">
      <h3 id="links-heading">Links found</h3>
      <p className="section-hint">
        Shown with [.] so they can&apos;t be opened by accident. Scam Shield never visits them.
      </p>
      <ul className="link-list">
        {links.map((link) => (
          <li key={`${link.host}${link.display}`}>
            <code className="link-address">{link.display}</code>
            {link.signals.length > 0 ? (
              <ul className="link-problems">
                {link.signals.map((signal) => (
                  <li key={signal}>{SIGNALS[signal].title}</li>
                ))}
              </ul>
            ) : (
              <p className="link-clean">
                No warning signs in the address itself. Only open links you were expecting.
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
