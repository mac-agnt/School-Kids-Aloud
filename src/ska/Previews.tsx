/* Full-screen previews: the parent portal (a proposed extension) and the
   staff mobile workspace, each drawn in a phone frame over the app. */
import { useEffect } from "react";
import { openPreview, usePreview } from "./bridge";
import Portal from "./modules/Portal";
import StaffMobile from "./modules/StaffMobile";

export default function Previews() {
  const p = usePreview();
  useEffect(() => {
    if (!p) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && openPreview(null);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [p]);
  if (!p) return null;
  return (
    <div className="sk-preview" role="dialog" aria-modal="true" aria-label={p === "portal" ? "Parent portal preview" : "Staff mobile preview"}>
      <div className="sk-preview-scrim" onClick={() => openPreview(null)} />
      <div className="sk-preview-stage">
        <div className="sk-preview-head">
          <div>
            <b>{p === "portal" ? "Parent portal" : "Staff mobile workspace"}</b>
            <span>{p === "portal" ? "Proposed extension. Families would use this on their phones." : "What a practitioner sees on the centre phone or tablet."}</span>
          </div>
          <div className="sk-preview-switch">
            <button type="button" className={p === "portal" ? "is-on" : ""} onClick={() => openPreview("portal")}>Parent</button>
            <button type="button" className={p === "staff" ? "is-on" : ""} onClick={() => openPreview("staff")}>Staff</button>
            <button type="button" onClick={() => openPreview(null)} aria-label="Close preview">Close</button>
          </div>
        </div>
        <div className="sk-phone">
          <div className="sk-phone-screen">{p === "portal" ? <Portal /> : <StaffMobile />}</div>
        </div>
      </div>
    </div>
  );
}
