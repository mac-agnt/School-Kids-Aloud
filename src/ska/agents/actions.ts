/* What happens when a person decides on an agent's proposal. Agents only
   propose: the decisions that belong to a named person are routed to them. */
import { decideProposal, reserveOffer } from "../actions";
import { goRecords, goTab } from "../bridge";
import { actor, getState, log, toast, update } from "../store";
import type { Proposal } from "../types";

export type Routed = Proposal & { routedTo?: string };

function route(id: string, to: string, text: string) {
  update((d) => {
    const p = d.proposals.find((x) => x.id === id) as Routed | undefined;
    if (!p) return;
    p.routedTo = to;
    log(d, { who: actor(d), kind: "team", text, ref: p.ref });
  });
}

/** Approve: some proposals act at once, others go to the person who must confirm them. */
export function approveProposal(id: string) {
  const p = getState().proposals.find((x) => x.id === id);
  if (!p) return;
  if (p.kind === "cover") {
    // Cover is confirmed by the centre manager, never assigned from here.
    route(id, "Gráinne Moran, Castleknock", "Agreed to find cover for Castleknock on Wednesday. Sent to Gráinne Moran to confirm who covers");
    toast("Sent to the Castleknock manager to confirm cover. Nobody is reassigned until she does.", "info");
    goTab("People", "rotas");
    return;
  }
  if (p.kind === "merge") {
    // Merging needs a field-by-field review by a person.
    route(id, "Records › Linked records", "Opened the possible duplicate for field-by-field review. Nothing merged");
    toast("Opened for review in Linked records. Nothing merges until you choose each field.", "info");
    goRecords("linked");
    return;
  }
  if (p.kind === "offer" && p.ref) {
    const r = reserveOffer(p.ref);
    if (!r.ok) {
      toast(r.why || "The place could not be reserved", "warn");
      goTab("Admissions", "waitlists");
      return;
    }
    toast("Place reserved for 7 days. The offer is ready to send in Admissions › Offers.");
    return;
  }
  decideProposal(id, true);
  if (p.kind === "comms") toast("Welcome pack sent (simulated, nothing leaves the demo)");
  else if (p.kind === "policy") toast("Reminders prepared for the families who have not acknowledged (simulated)");
  else toast("Approved: " + p.title);
}
export function declineProposal(id: string) {
  const p = getState().proposals.find((x) => x.id === id);
  if (!p) return;
  decideProposal(id, false);
  toast("Declined. The agent will not act on it.", "info");
}
/** Go to where a routed proposal is being confirmed. */
export function openRouted(p: Proposal) {
  if (p.kind === "cover") goTab("People", "rotas");
  else if (p.kind === "merge") goRecords("linked");
}
