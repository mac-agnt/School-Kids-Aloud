/* Marketing › Templates: edit any of the 18 templates and preview it filled in for a real family record. */
import { useMemo, useState } from "react";
import { Btn, Card, Chip } from "../../components/ui";
import { BRENNAN } from "../seed";
import { can, useSka } from "../store";
import { familyLabel, eur } from "../derive";
import { fillTemplate, varsFor } from "../actions";
import { Field, RecordLink } from "../ui";
import { accountOf } from "../finance/money";
import { draftFromTemplate, saveTemplate } from "./actions";

export default function Templates() {
  const s = useSka();
  const [id, setId] = useState("TPL-01");
  const t = s.templates.find((x) => x.id === id)!;
  const [subject, setSubject] = useState(t.subject);
  const [body, setBody] = useState(t.body);
  const [famId, setFamId] = useState(BRENNAN.id);
  const pick = (next: string) => {
    const n = s.templates.find((x) => x.id === next)!;
    setId(next);
    setSubject(n.subject);
    setBody(n.body);
  };
  const families = useMemo(() => {
    const ids = [BRENNAN.id, ...s.enrolments.filter((e) => e.status === "active").map((e) => e.familyId)];
    return Array.from(new Set(ids)).slice(0, 14);
  }, [s.enrolments]);
  const extra: Record<string, string> = {
    month: "December", balance: eur(accountOf(s, famId).balance), notice: "The centre closes at 13:00 on Wednesday 23 December.", camp: "Summer Camp 2027",
  };
  const vars = { ...varsFor(s, undefined, famId), ...extra };
  const used = Array.from(new Set((subject + body).match(/\{\w+\}/g) || []));
  const dirty = subject !== t.subject || body !== t.body;
  const fam = s.families.find((f) => f.id === famId);
  const marketingBlocked = t.kind === "marketing" && !!fam && (!fam.marketingConsent || fam.suppressed);
  const mayEdit = can("marketing", s.role);
  return (
    <div className="mk-split">
      <Card pad={false}>
        <div className="mk-tpl-list" role="listbox" aria-label="Templates">
          {s.templates.map((x) => (
            <button key={x.id} type="button" role="option" aria-selected={x.id === id} className={x.id === id ? "is-on" : ""} onClick={() => pick(x.id)}>
              <b>{x.name}</b>
              <span>{x.id} · {x.stage} · {x.kind === "marketing" ? "Marketing" : "Service"}</span>
            </button>
          ))}
        </div>
      </Card>
      <div className="sk-grid" style={{ gap: 14 }}>
        <Card title={t.name} meta={t.id + " · used at " + t.stage} actions={<Chip tone={t.kind === "marketing" ? "warn" : "neutral"}>{t.kind === "marketing" ? "Needs consent" : "Service message"}</Chip>}>
          <div className="sk-grid" style={{ gap: 12 }}>
            <Field label="Subject"><input value={subject} disabled={!mayEdit} onChange={(e) => setSubject(e.target.value)} /></Field>
            <Field label="Message" hint="Words in braces are filled from the family's record when the message is drafted.">
              <textarea value={body} disabled={!mayEdit} rows={9} onChange={(e) => setBody(e.target.value)} style={{ minHeight: 180 }} />
            </Field>
            <div className="mk-vars">{used.map((v) => <code key={v}>{v}</code>)}</div>
            <div className="sk-row">
              <Btn variant="primary" disabled={!dirty || !mayEdit} onClick={() => saveTemplate(id, subject, body)}>Save template</Btn>
              <Btn variant="ghost" disabled={!dirty} onClick={() => { setSubject(t.subject); setBody(t.body); }}>Undo edits</Btn>
              {!mayEdit && <span className="sk-muted">Admissions and the Executive can edit templates.</span>}
            </div>
          </div>
        </Card>
        <Card title="Preview" meta="Filled in from one family's record"
          actions={
            <select className="sk-input" style={{ width: 220, height: 32 }} value={famId} onChange={(e) => setFamId(e.target.value)} aria-label="Preview family">
              {families.map((f) => <option key={f} value={f}>{familyLabel(s, f)}</option>)}
            </select>
          }>
          <div className="mk-mail">
            <div className="mk-mail-head"><span>To: <RecordLink id={famId} /></span><b>{fillTemplate(subject, vars)}</b></div>
            <div className="mk-mail-body">{fillTemplate(body, vars)}</div>
          </div>
          {marketingBlocked && <div className="sk-note is-warn" style={{ marginTop: 12 }}>This family has not agreed to marketing. A draft can be saved, but it will be held and never sent.</div>}
          <div className="sk-row" style={{ marginTop: 12 }}>
            <Btn onClick={() => draftFromTemplate(id, famId, extra)}>Save as a draft for this family</Btn>
          </div>
        </Card>
      </div>
    </div>
  );
}
