/* "Viewing as": switches the demo between the seven roles. Each role sees its
   own centre and only the restricted fields its access allows. */
import { Menu, type MenuItem } from "../components/ui";
import { ROLE_USER, setRole, toast, useSka } from "./store";
import { openPreview } from "./bridge";
import type { Role } from "./types";

export const ROLE_LABEL: Record<Role, string> = {
  executive: "Executive", manager: "Centre manager", admissions: "Admissions", practitioner: "Childcare staff",
  hr: "HR", finance: "Finance", parent: "Parent",
};
const ORDER: Role[] = ["executive", "manager", "admissions", "practitioner", "hr", "finance", "parent"];

export function pickRole(r: Role) {
  setRole(r);
  const u = ROLE_USER[r];
  toast("Viewing as " + u.name + ", " + u.title, "info");
  if (r === "parent") openPreview("portal");
  if (r === "practitioner") openPreview("staff");
}

export default function RoleSwitch({ up = true }: { up?: boolean }) {
  const s = useSka();
  const items: MenuItem[] = [
    ...ORDER.map((r) => ({ label: ROLE_LABEL[r] + (r === s.role ? "  ✓" : ""), onSelect: () => pickRole(r) })),
    "divider",
    { label: "Open parent portal", onSelect: () => openPreview("portal") },
    { label: "Open staff mobile", onSelect: () => openPreview("staff") },
  ];
  return (
    <div className={"sk-roleswitch" + (up ? " is-up" : "")}>
      <Menu
        label="View as role"
        items={items}
        align="end"
        trigger={(open, toggle) => (
          <button type="button" className="me-status-btn" aria-expanded={open} aria-haspopup="menu" title={"Viewing as " + ROLE_USER[s.role].name} onClick={toggle}>
            <span>{ROLE_LABEL[s.role]}</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m7 10 5 5 5-5" />
            </svg>
          </button>
        )}
      />
    </div>
  );
}
