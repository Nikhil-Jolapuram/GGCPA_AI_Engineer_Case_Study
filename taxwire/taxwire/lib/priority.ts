import { TaxReturn } from "./types";
import { daysFromNow } from "./utils";
import { stage as stageOf } from "./mock/data";

/**
 * Challenge 07. The dashboard answers "what should I work on right now?", so
 * the ranking has to encode an opinion, not just a sort key. The opinion here:
 *
 *   1. Work you cannot do is not work. Anything owned by the client or the IRS
 *      drops out of your queue entirely — it belongs on a follow-up list.
 *   2. A blocker outranks a deadline, because a deadline you can still hit is
 *      cheaper than a return that cannot move at all.
 *   3. Everything else is deadline pressure, then volume of open decisions.
 */
export interface Ranked { ret: TaxReturn; score: number; reason: string; nextAction: string; actionHref: string }

export function rank(returns: TaxReturn[]): Ranked[] {
  return returns
    .map((r) => {
      const days = daysFromNow(r.dueDate);
      const owned = r.owner === "firm";
      let score = 0;
      let reason = "";

      if (r.blockers.length && owned) { score += 120 + r.blockers.length * 10; reason = r.blockers[0]; }
      if (days <= 0) { score += 90; reason ||= `${Math.abs(days)} days past due`; }
      else if (days <= 7) { score += 70 - days * 4; reason ||= `Due in ${days} days`; }
      else if (days <= 21) { score += 30 - days; }

      score += r.aiFlags * 5;
      score += r.openItems * 2;
      score += { intake: 2, documents: 4, drafting: 12, "firm-review": 16, "client-approval": 6, filed: -50 }[r.stage];
      if (!owned) score -= 65;
      if (r.stage === "filed") reason = "Filed and accepted";
      reason ||= `${r.openItems} open items`;

      return { ret: r, score: Math.round(score), reason, ...nextAction(r) };
    })
    .sort((a, b) => b.score - a.score || a.ret.clientName.localeCompare(b.ret.clientName));
}

function nextAction(r: TaxReturn): { nextAction: string; actionHref: string } {
  if (r.stage === "filed") return { nextAction: "Nothing — archive", actionHref: `/returns/${r.id}` };
  if (r.blockers.length && r.owner === "firm") return { nextAction: "Clear the blocker", actionHref: `/returns/${r.id}` };
  if (r.owner === "client") return { nextAction: r.stage === "client-approval" ? "Chase approval" : "Chase documents", actionHref: `/returns/${r.id}` };
  if (r.aiFlags > 0) return { nextAction: `Review ${r.aiFlags} AI ${r.aiFlags === 1 ? "flag" : "flags"}`, actionHref: `/returns/${r.id}/review/doc-pl` };
  if (r.stage === "firm-review") return { nextAction: "Finish review", actionHref: `/returns/${r.id}/review/doc-pl` };
  return { nextAction: "Continue preparing", actionHref: `/returns/${r.id}` };
}

export function stageLabel(r: TaxReturn) { return stageOf(r.stage).label; }
