import { Menu, type MenuItem } from "../components/ui";
import { usePersist } from "../components/usePersist";
import type { Ev } from "./pages/work/calendar/model";
import * as M from "./topbar/model";
import "../styles/me.css";

/* The signed-in card at the foot of the rail: who you are and how reachable you
   are. Available lets everything through; Focus holds anything that isn't urgent
   until the next meeting (or an hour); Away hands approvals to your delegate.
   The top-bar island and Team today read the same status. */

const MODES: { id: M.Mode; label: string }[] = [
  { id: "available", label: "Available" },
  { id: "focus", label: "Focus" },
  { id: "away", label: "Away" },
];

function useStatus() {
  const [status, setStatus] = usePersist<M.Status>("me:status", { mode: "available" });
  const [calEvents] = usePersist<Ev[]>("cal:events", []);
  const [filled] = usePersist<string[]>("cal:filled", []);
  const pick = (id: string) => {
    const now = Date.now();
    if (id === "focus") setStatus({ mode: "focus", until: M.focusUntil(M.myMeetings(M.eventsToday(calEvents, filled), now), now) });
    else setStatus({ mode: id as M.Mode });
  };
  return { status, pick };
}

const WORD: Record<M.Mode, string> = { available: "Available", focus: "Focus", away: "Away" };

/** Avatar, name and role. The dot on the avatar is your status. */
export function MeRow() {
  const { status } = useStatus();
  return (
    <div className="me-row">
      <div className={"me-avatar is-" + status.mode} title={WORD[status.mode]}>
        {M.ME.initials}
      </div>
      <div className="me-who">
        <div className="me-name">{M.ME.name}</div>
        <div className="me-role">
          {M.ME.org} · {M.ME.role}
        </div>
      </div>
    </div>
  );
}

/** Available, Focus or Away as one compact selector. What the choice does sits in the menu
 *  and the tooltip, so the card stays one line. */
export function MeStatus() {
  const { status, pick } = useStatus();
  const note =
    status.mode === "focus"
      ? "Holding updates until " + M.clock(status.until || Date.now()) + ". Urgent still gets through."
      : status.mode === "away"
        ? M.ME.delegate + " has your approvals. Urgent still gets through."
        : "Everything reaches you as it lands.";
  const items: MenuItem[] = MODES.map((m) => ({
    label: m.id === "focus" ? "Focusing" : m.label,
    icon: <span className={"me-dot is-" + m.id} />,
    onSelect: () => pick(m.id),
  }));
  return (
    <div className="me-status is-compact">
      <Menu
        label="Your status"
        items={items}
        trigger={(open, toggle) => (
          <button type="button" className="me-status-btn" aria-expanded={open} aria-haspopup="menu" title={note} onClick={toggle}>
            <span className={"me-dot is-" + status.mode} />
            <span>{status.mode === "focus" ? "Focusing" : WORD[status.mode]}</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m7 10 5 5 5-5" />
            </svg>
          </button>
        )}
      />
    </div>
  );
}

/** The collapsed rail's avatar, with the same status dot. */
export function MeMini() {
  const { status } = useStatus();
  return (
    <div className={"me-avatar is-mini is-" + status.mode} title={M.ME.name + ", " + WORD[status.mode]}>
      {M.ME.initials}
    </div>
  );
}
