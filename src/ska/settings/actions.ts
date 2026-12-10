/* Settings actions. Integrations are simulated: a test only checks the
   mapping in this browser and logs it. Nothing connects to a live service. */
import { actor, log, nowIso, toast, update } from "../store";

export function testConnection(id: string) {
  let msg = "";
  update((d) => {
    const i = d.integrations.find((x) => x.id === id);
    if (!i) return;
    if (i.status === "Simulated") {
      i.lastSync = nowIso(d);
      msg = `${i.name}: simulated check passed. ${i.mapping.length} field mappings read, nothing sent or changed.`;
    } else if (i.status === "Needs discovery") {
      msg = `${i.name}: no test possible yet. The product and how it can share data are confirmed in discovery.`;
    } else {
      msg = `${i.name}: proposed only. No connection exists to test.`;
    }
    log(d, { who: actor(d), kind: "system", text: "Integration test (simulated). " + msg, ref: id });
  });
  if (msg) toast(msg, "info");
}

export function resolveQueueItem(intId: string, qId: string) {
  update((d) => {
    const i = d.integrations.find((x) => x.id === intId);
    const q = i?.queue.find((x) => x.id === qId);
    if (!i || !q) return;
    q.state = "resolved";
    log(d, { who: actor(d), kind: "team", text: `Reviewed a held ${i.name} item: ${q.text}`, ref: intId });
  });
  toast("Marked as reviewed. The held record was kept as it was.");
}

export function setRule(rule: string, on: boolean) {
  update((d) => log(d, { who: actor(d), kind: "team", text: `${on ? "Required" : "Relaxed"} approval for: ${rule}` }));
  toast(on ? "Approval now required for this." : "Agents may now prepare this without asking first. Sending still needs a person.", "info");
}
