import type { Actions } from "@/lib/contracts";
import { CHAKSHU_SITE, HELPLINE, REPORTING_SITE } from "@/lib/domain/recovery.data";
import { Icon } from "./Icon";

export interface ActionPlanProps {
  actions: Actions;
}

const GROUPS = [
  ["now", "Do this now"],
  ["avoid", "Don't"],
  ["verify", "Check it safely"],
] as const satisfies readonly (readonly [keyof Actions, string])[];

/** The official contacts. Fixed here, never generated, so they are always the real ones. */
function ReportBox() {
  return (
    <aside className="report-box" aria-labelledby="report-heading">
      <h4 id="report-heading">
        <Icon name="phone" />
        Report it
      </h4>
      <p>
        Lost money or shared details? Call the National Cyber Crime Helpline on{" "}
        <a href={`tel:${HELPLINE}`}>{HELPLINE}</a> or file a complaint at{" "}
        <a href={`https://${REPORTING_SITE}`}>{REPORTING_SITE}</a>.
      </p>
      <p>
        Report fraud calls and messages on Chakshu at{" "}
        <a href={`https://${CHAKSHU_SITE}`}>{CHAKSHU_SITE}</a>.
      </p>
    </aside>
  );
}

export function ActionPlan({ actions }: Readonly<ActionPlanProps>) {
  return (
    <section className="actions-section" aria-labelledby="actions-heading">
      <h3 id="actions-heading">What to do</h3>
      <div className="action-groups">
        {GROUPS.map(([key, title]) => (
          <div key={key} className={`action-group action-${key}`}>
            <h4>{title}</h4>
            <ul>
              {actions[key].map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <ReportBox />
    </section>
  );
}
