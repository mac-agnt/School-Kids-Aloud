/* Agents › Org chart seed for School Kids Aloud: afterschool, preschool and camps across
   five Dublin centres (Broombridge, Pelletstown, Castleknock, Phoenix Park, Luttrellstown)
   and a head office. All data is synthetic and every connection is simulated.

   Same schema as the org chart design, so its original data can be pasted in:
   DEPTS, ORCH, AGENTS (built with A), EX, ACT, SCENARIOS and DATA.
   Pulse adds a few optional fields, all safe to leave out:
   - DEPTS[].lead: the team lead's id when it is not the team's own id.
   - shape, tint on any agent: its AgentFace. An agent whose id is an AGENT_DEFS id
     takes that agent's real shape and tint, and Message opens its chat in Agents › Team.
   - ask on any other agent: what its Message button asks Helios instead.
   Team colours are the agent tints in FACE_TINTS, so the chart adds no new colours. */
import { AGENT_DEFS, FACE_SHAPES, FACE_TINTS } from "./data";

const TINT = Object.fromEntries(FACE_TINTS.map((t) => [t[1], { tint: t[0], color: t[2] }]));
const REAL = Object.fromEntries(AGENT_DEFS.map((a) => [a.id, a]));

/* Left to right as a family meets the business: your office, then enquiry to first day, then the people and money behind it. */
export const DEPTS = [
  { id: "office", short: "Office", name: "Owner's office", lead: "executive", ...TINT.Violet },
  { id: "admissions", short: "Admissions", name: "Admissions", ...TINT.Sky },
  { id: "centres", short: "Centres", name: "Centres", lead: "capacity", ...TINT.Teal },
  { id: "people", short: "People", name: "People", lead: "workforce", ...TINT.Tangerine },
  { id: "marketing", short: "Marketing", name: "Marketing", ...TINT.Lemon },
  { id: "finance", short: "Finance", name: "Finance", lead: "finance.fees", ...TINT.Coral },
  { id: "compliance", short: "Compliance", name: "Compliance", ...TINT.Mint },
];

const leadOf = (dept) => {
  const d = DEPTS.find((x) => x.id === dept);
  return d ? d.lead || d.id : dept;
};

export const STATUS = { live: "Live", idle: "Idle", approval: "Waiting on a person", planned: "Planned" };

export const ORCH = {
  id: "orch", kind: "orch", dept: null, name: "Helios", status: "live",
  role: "Routes every signal to the right team",
  summary: "Reads every email, web form, Jotform application and register change as it lands, decides which team owns it and hands it over with the family or staff record attached. Anything that goes to a family, offers a place or changes a rota waits for a person.",
  triggers: ["Email to the hello mailbox", "Website form or Jotform application", "A staff absence or register change", "The 08:20 briefing", "A team lead escalates"],
  tools: ["Outlook", "SharePoint", "Website", "Jotform", "Pulse"],
  outputs: "A routed task with an owner, a due time and the record it belongs to.",
  gate: "Messages to families, offers and cover always wait for a person. Helios never decides on admission, safeguarding, medication or staff suitability.",
  handoffs: [],
  shape: "wide-eyed", tint: TINT.Lime.tint,
};

/* What the orchestrator does, for its card. */
export const DUTIES = [
  ["Reads every email, form and register change", "M4 6h16v12H4z M4 7l8 6 8-6"],
  ["Routes each task to the team that owns it", "M16 3h5v5 M4 20 21 3 M21 16v5h-5 M15 15l6 6 M4 4l5 5"],
  ["Holds anything family-facing for a person's yes", "M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6z M9 12l2 2 4-4"],
];

const A = (id, dept, name, role, status, summary, triggers, tools, outputs, handoffs, gate, extra) => {
  const real = REAL[id];
  return {
    id, dept, kind: id === leadOf(dept) ? "head" : "sub", name, role, status, summary, triggers, tools, outputs,
    handoffs: handoffs || [], gate: gate || "",
    shape: (extra && extra.shape) || (real && real.shape) || "",
    tint: (extra && extra.tint) || (real && real.tint) || "",
    ...(extra || {}),
  };
};

export const AGENTS = [
  /* Owner's office */
  A("executive", "office", "Executive Assistant", REAL.executive.role, "live",
    "Reads every centre overnight and posts the 08:30 briefing to Home. This morning it put the Castleknock cover, the Broombridge offer and the policy reminders in front of Jade and left the rest alone.",
    ["Every weekday at 08:20", "A team lead escalates"], ["Pulse", "Outlook", "SharePoint"],
    "One briefing with at most three things that need Jade, each with one action.", ["briefing", "office.approvals", "office.report"]),
  A("briefing", "office", "Morning briefing", REAL.briefing.role, "idle",
    "The Executive Assistant, Admissions Coordinator and Workforce Coordinator compare notes before the briefing, so each team's overnight change lands once.",
    ["Every weekday at 08:20"], ["Pulse", "Outlook"],
    "One combined view of the morning across admissions, centres and staff.", ["executive"]),
  A("office.approvals", "office", "Approval Router", "Sends each approval to the right person", "live",
    "Runs every proposal through the configured rules: offers to Megan or Jade, cover to the centre manager, messages to whoever owns the family. Each decision is recorded as the person who made it.",
    ["A proposal is raised", "A proposal sits unanswered for 4 hours"], ["Pulse", "Outlook"],
    "Each proposal in the right queue, with its owner and due time.", ["executive"],
    "It routes proposals. Only a person approves them.", { ask: "What needs my decision today?" }),
  A("office.report", "office", "Weekly Report", "Writes Monday's centres one-pager", "idle",
    "Pulls last week's places, enquiries, staffing and fees for all five centres and sends one page before the managers' call.",
    ["Mondays at 08:00"], ["Pulse", "SharePoint", "Outlook"],
    "A one-page report filed against the week and emailed to the centre managers.", ["finance.fees"], "",
    { ask: "How did the centres do last week?" }),

  /* Admissions */
  A("admissions", "admissions", "Admissions Coordinator", REAL.admissions.role, "live",
    "Captures every enquiry with all its fields, drafts the acknowledgement and tracks each family to registration. The Gallagher enquiry at 07:42 is captured and its reply is with Megan.",
    ["A website form, Jotform, email or call", "A registration is missing details"], ["Website", "Jotform", "Outlook", "Pulse"],
    "An application on the list, a drafted reply and the next step for the family.", ["parentcomms", "admissions.duplicates", "capacity"],
    "It never decides whether a child is admitted. Staff approve every offer and registration."),
  A("parentcomms", "admissions", "Parent Communications", REAL.parentcomms.role, "approval",
    "Drafts welcome packs, reminders and updates from each family's record. Ella Whelan's welcome pack is drafted and waiting for a yes.",
    ["14 days before a start date", "A policy changes", "A camp booking is requested"], ["Outlook", "Pulse"],
    "A message drafted in the family's own details, ready for approval.", ["admissions"],
    "Nothing goes to a family without approval. No medical details in email."),
  A("admissions.duplicates", "admissions", "Duplicate Check", "Holds possible duplicate families for a person", "approval",
    "Compares each new application with existing families. A Jotform application shares an email with an enrolled Luttrellstown family, so it is held for Megan. Nothing was merged.",
    ["A new application arrives"], ["Jotform", "Website", "Pulse"],
    "A side-by-side comparison for a person to decide.", ["admissions"],
    "It never merges records on a name or a shared email. A person decides.", { ask: "Which records might be duplicates?" }),
  A("admissions.registrations", "admissions", "Registrations", "Prefills registration packs from the enquiry", "idle",
    "Fills the registration pack from what the family already gave, so they only add what is missing. 12 packs are still open.",
    ["An offer is accepted"], ["Pulse", "SharePoint"],
    "A prefilled pack and a list of what is still missing.", ["admissions"],
    "Registrations are approved by an authorised employee.", { ask: "Which registrations are still open?" }),

  /* Centres */
  A("capacity", "centres", "Capacity Planner", REAL.capacity.role, "approval",
    "Matches free places to the waiting list by the configured rules. Six Broombridge places open from 11 January; the Hayes family is first and the offer is with Jade.",
    ["A place becomes available", "Weekdays at 08:00"], ["Pulse"],
    "A ranked list and an offer ready for approval.", ["admissions", "parentcomms", "centres.camps"],
    "Offers are approved by staff. It ranks; it does not admit."),
  A("centres.attendance", "centres", "Attendance Check", "Finds gaps in yesterday's registers", "live",
    "Checks every register for a missing check-in or check-out time. One check-out from Monday at Pelletstown is with Róisín to record.",
    ["Weekdays at 13:00"], ["Pulse"],
    "A task for the centre manager for each gap.", ["workforce"],
    "Staff record attendance. It only points out what is missing.", { ask: "Which check-out times are missing?" }),
  A("centres.collections", "centres", "Collection Lists", "Prepares each day's school collection lists", "live",
    "Builds today's collection groups for each school from enrolments, days and finishing times. Staff confirm every child as they are collected.",
    ["Weekdays at 11:00", "A school changes its finishing time"], ["Pulse", "Outlook"],
    "A collection list per member of staff per school.", ["centres.attendance"],
    "It never marks a child as collected. Staff confirm each one.", { ask: "Who is collecting from Castleknock today?" }),
  A("centres.camps", "centres", "Camp Bookings", "Books camp weeks from details already on file", "idle",
    "Prepares camp bookings for existing families using what is already on their record. Christmas Camp runs 21 to 23 December at Castleknock and Luttrellstown.",
    ["An existing family asks for a camp place"], ["Pulse", "Outlook"],
    "A prepared booking for the family to confirm.", ["parentcomms", "finance.fees"],
    "Medical details are confirmed by the family before a booking is final.", { ask: "How many Christmas camp places are left?" }),

  /* People */
  A("workforce", "people", "Workforce Coordinator", REAL.workforce.role, "approval",
    "Recalculates sessions when someone is absent and ranks cover. Ciarán Doyle is off sick on Wednesday; Jess Okafor is first of three options and Gráinne confirms.",
    ["A staff absence is recorded", "A rota changes"], ["Pulse", "SharePoint", "Phone"],
    "Ranked cover options for the centre manager.", ["people.renewals", "people.timesheets", "centres.collections"],
    "It never books cover or judges whether someone is suitable. A manager confirms."),
  A("people.renewals", "people", "Renewals", "Tracks first aid, training and Garda vetting dates", "live",
    "Gives sixty days' notice before a certificate lapses. Zofia Nowak's vetting renewal and Gráinne Moran's first aid are both with Sinéad.",
    ["60 days before an expiry date"], ["SharePoint", "Pulse"],
    "A renewal task for HR with the date and the person.", ["compliance"],
    "HR decides on every renewal.", { ask: "Whose training is due for renewal?" }),
  A("people.timesheets", "people", "Timesheets", "Reminds staff to file hours", "idle",
    "Reminds anyone who has not filed hours by Friday and gives Sinéad the list. 31 of 35 are in.",
    ["Fridays at 15:00"], ["Pulse", "Outlook"],
    "A list of timesheets still to come.", ["finance.fees"], "",
    { ask: "Who hasn't filed their timesheet?" }),

  /* Marketing */
  A("marketing", "marketing", "Marketing Assistant", REAL.marketing.role, "live",
    "Builds campaign audiences from families with marketing consent only and tracks which campaign each enquiry came from. The January places campaign brought in five enquiries this week.",
    ["A campaign is scheduled", "A new enquiry carries a campaign"], ["Pulse", "Outlook", "Website"],
    "An audience with who was left out and why, and results by campaign.", ["marketing.campaigns", "admissions"],
    "Campaigns go out only after Jade or Laura approves them."),
  A("marketing.campaigns", "marketing", "Campaigns", "Prepares campaign emails and landing copy", "idle",
    "Summer Camps 2027 is scheduled for 12 January: eight themed weeks at Castleknock and Luttrellstown, existing families first.",
    ["A campaign is created"], ["Outlook", "Website", "SharePoint"],
    "Campaign drafts ready for approval.", ["marketing"],
    "Nothing sends without approval.", { ask: "What campaigns are live?" }),
  A("marketing.attribution", "marketing", "Attribution", "Ties each enquiry to the campaign it came from", "planned",
    "Will show which campaign each registration started from, so spend follows what works.",
    ["A registration is approved"], ["Website", "Pulse"],
    "Registrations by campaign.", ["marketing"], "",
    { ask: "Which campaign brings in the most families?" }),

  /* Finance */
  A("finance.fees", "finance", "Fees", "Monthly statements, payments and balances", "live",
    "Prepares statements with fees, subsidies and payments and matches direct debits. December is on schedule; eight families are past due and their centre managers have it in hand.",
    ["1st of the month", "Direct debit runs on the 1st and 15th"], ["Pulse", "Outlook"],
    "Statements for Paul to check and a short list for each centre manager.", ["finance.funding", "finance.statements"],
    "Statements and reminders wait for Paul.", { ask: "Which families have a balance past due?" }),
  A("finance.funding", "finance", "Funding Records", "Keeps NCS and ECCE records for reconciliation", "live",
    "Keeps the funding record for 72 children and lines subsidised hours up with attendance. The government systems stay the source of truth.",
    ["Attendance changes", "A claim period closes"], ["Pulse", "SharePoint"],
    "A reconciliation list for Paul.", ["finance.fees"],
    "It does not connect to government systems.", { ask: "How is the November NCS reconciliation going?" }),
  A("finance.statements", "finance", "Statements", "Sends statements once Paul has checked them", "idle",
    "Sends each family's statement from the hello mailbox after Paul checks the run. 192 went out on 1 December.",
    ["Paul approves the run"], ["Outlook"],
    "Statements delivered to every family.", ["finance.fees"], "",
    { ask: "When do the January statements go out?" }),

  /* Compliance */
  A("compliance", "compliance", "Compliance Assistant", REAL.compliance.role, "approval",
    "Matches acknowledgements to the current version of each policy. 23 families have not acknowledged Collection Policy v4 and reminders are drafted.",
    ["A policy version is approved", "Weekdays at 09:00"], ["SharePoint", "Pulse", "Outlook"],
    "Reminders ready for approval and a list of what is outstanding.", ["compliance.policies", "compliance.evidence", "parentcomms"],
    "It organises evidence. It does not decide whether anything meets a requirement."),
  A("compliance.policies", "compliance", "Policy Library", "Keeps the twelve policies and their versions", "live",
    "Reads each policy from SharePoint with its version history, so staff and families always see the current one.",
    ["A new version is saved in SharePoint"], ["SharePoint"],
    "The current version of every policy, with its audience.", ["compliance"], "",
    { ask: "Which policies changed this term?" }),
  A("compliance.evidence", "compliance", "Inspection Prep", "Indexes where each piece of evidence lives", "idle",
    "Keeps the team's evidence index current: policies, training records, registers and fire drills per centre.",
    ["Monthly", "A document is added"], ["SharePoint", "Pulse"],
    "An up-to-date evidence index for each centre.", ["compliance"],
    "An index for the team's own preparation, not a judgement.", { ask: "Where is the fire drill record for Castleknock?" }),
];

/* Faces: agents without a real Pulse face take their team's tint and a shape no one else in the team has. */
const SHAPES = FACE_SHAPES.map((s) => s[0]);
DEPTS.forEach((d, di) => {
  const team = AGENTS.filter((a) => a.dept === d.id);
  const used = new Set(team.map((a) => a.shape).filter(Boolean));
  let k = di * 5;
  team.forEach((a) => {
    if (!a.tint) a.tint = d.tint;
    if (a.shape) return;
    while (used.has(SHAPES[k % SHAPES.length])) k++;
    a.shape = SHAPES[k % SHAPES.length];
    used.add(a.shape);
    k++;
  });
});

/* What each agent handles, for the inspector. */
export const EX = {
  "orch": ["Routing every new signal", "Holding drafts for approval", "Keeping each family's record whole"],
  "executive": ["The 08:30 briefing", "What needs Jade today", "Overnight changes"],
  "briefing": ["Admissions overnight", "Staffing changes", "One combined morning view"],
  "office.approvals": ["Proposal routing", "Reminders on open proposals", "Decision history"],
  "office.report": ["Monday's one-pager", "Moves over 10%", "Managers' email"],
  "admissions": ["Enquiry capture", "Acknowledgement drafts", "Registration progress"],
  "parentcomms": ["Welcome packs", "Policy reminders", "Camp confirmations"],
  "admissions.duplicates": ["Possible duplicates", "Side-by-side comparison", "Held for review"],
  "admissions.registrations": ["Prefilled packs", "Missing details", "Reminders"],
  "capacity": ["Free places", "Waiting list ranking", "Occupancy forecast"],
  "centres.attendance": ["Register gaps", "Check-out times", "Tasks for managers"],
  "centres.collections": ["Collection groups", "School finishing times", "Half days"],
  "centres.camps": ["Camp bookings", "Places left", "Details on file"],
  "workforce": ["Absences", "Cover options", "Session staffing"],
  "people.renewals": ["Garda vetting", "First aid", "Safeguarding training"],
  "people.timesheets": ["Friday reminders", "Missing hours", "Payroll list"],
  "marketing": ["Consent-based audiences", "Campaign results", "Enquiry sources"],
  "marketing.campaigns": ["Campaign drafts", "Landing copy", "Send schedules"],
  "marketing.attribution": ["Campaign to registration", "Source by centre", "Spend that works"],
  "finance.fees": ["Monthly statements", "Direct debits", "Balances past due"],
  "finance.funding": ["NCS records", "ECCE records", "Attendance match"],
  "finance.statements": ["Statement runs", "Delivery", "Family queries"],
  "compliance": ["Policy acknowledgements", "Expiry dates", "Evidence"],
  "compliance.policies": ["Versions", "Audiences", "SharePoint library"],
  "compliance.evidence": ["Evidence index", "Fire drills", "Training records"],
};

/* What each agent is doing now. Live agents with more than one line cycle through them. */
export const ACT = {
  "orch": ["Routing a website enquiry to Admissions", "Filing an email to the Whelan family", "Holding 4 proposals for a yes", "Reading the Castleknock rota"],
  "executive": ["Briefing delivered at 08:30", "Next briefing tomorrow at 08:30"],
  "briefing": ["Next briefing tomorrow at 08:20"],
  "office.approvals": ["Routing the Broombridge offer to Jade", "Routing cover to Gráinne", "Nudging a proposal open 4 hours"],
  "office.report": ["Next report Monday at 08:00"],
  "admissions": ["Capturing the Gallagher enquiry", "Drafting an acknowledgement", "Checking 12 open registrations"],
  "parentcomms": ["Whelan welcome pack is waiting for a yes"],
  "admissions.duplicates": ["One possible duplicate held for Megan"],
  "admissions.registrations": ["Waiting for an accepted offer"],
  "capacity": ["Broombridge offer is waiting on Jade"],
  "centres.attendance": ["Checking yesterday's registers", "One check-out time to record", "All other registers complete"],
  "centres.collections": ["Building today's collection lists", "Noting Pelletstown's half day on 22 December", "Matching staff to schools"],
  "centres.camps": ["Waiting for a camp request"],
  "workforce": ["Castleknock cover is waiting on Gráinne"],
  "people.renewals": ["Watching 35 staff certificates", "Zofia Nowak's vetting is in progress"],
  "people.timesheets": ["31 of 35 timesheets in"],
  "marketing": ["Building the Summer Camps audience", "Counting January campaign enquiries", "Checking marketing consent"],
  "marketing.campaigns": ["Summer Camps 2027 scheduled for 12 January"],
  "marketing.attribution": ["Not built yet"],
  "finance.fees": ["Matching the 15 December direct debits", "Updating statements", "Listing balances for centre managers"],
  "finance.funding": ["Lining up November hours with attendance", "Checking 72 funding records"],
  "finance.statements": ["Next run on 1 January"],
  "compliance": ["23 policy reminders are waiting for a yes"],
  "compliance.policies": ["Reading the SharePoint policies library", "All 12 policies current"],
  "compliance.evidence": ["Next index check on the 1st"],
};

/* Workflows the Run button plays: [agent id, what it does at that step], and the line it ends on. */
export const SCENARIOS = [
  { id: "enquiry", name: "New enquiry to first day", done: "Done. The offer and welcome pack are waiting for a yes.", steps: [
    ["orch", "A website form lands at 07:42 for Oisín, Pelletstown, Monday to Thursday."],
    ["admissions", "Captures every field, checks for duplicates and drafts the acknowledgement."],
    ["marketing", "Matches it to the January places campaign."],
    ["capacity", "When a place opens, ranks the family against the configured rules."],
    ["office.approvals", "Puts the offer in front of Megan. Nothing is sent until she says yes."],
    ["parentcomms", "Fourteen days before the start date, drafts the welcome pack for approval."]]},
  { id: "absence", name: "Staff absence to cover", done: "Done. Cover is with Gráinne to confirm. Nothing was booked automatically.", steps: [
    ["orch", "Gráinne records Ciarán Doyle off sick on Wednesday."],
    ["workforce", "Castleknock 14:30 to 16:30: 3 staff for 42 children, where the configured rule says 4."],
    ["people.renewals", "Checks which relief staff have current vetting and first aid."],
    ["workforce", "Ranks three options. Jess Okafor is free and nine minutes away."],
    ["office.approvals", "Sends the proposal to Gráinne and Jade. A person confirms with Jess."]]},
  { id: "policy", name: "Policy update reaches every family", done: "Done. 23 reminders are waiting for your yes.", steps: [
    ["compliance.policies", "Collection Policy v4 is saved in SharePoint."],
    ["compliance", "Matches acknowledgements to version 4 and finds 23 families outstanding."],
    ["parentcomms", "Drafts one reminder each from the policy update template."],
    ["office.approvals", "Puts the reminders in front of Laura. Nothing is sent until she says yes."]]},
  { id: "place", name: "A place opens at Broombridge", done: "Done. The Hayes offer is waiting for your yes.", steps: [
    ["orch", "Aoibhinn's January room plan frees six places from 11 January."],
    ["capacity", "Ranks six waiting families: siblings first, then date on list."],
    ["admissions", "Confirms the Hayes details are current."],
    ["office.approvals", "Puts the offer at the top of Jade's approvals."]]},
];

/* Data layer: what each team keeps in the shared database, and which agents use each table. */
export const DATA = {
  office: { name: "Office data", tables: [["Briefings", ["executive", "briefing"]], ["Approvals", ["office.approvals", "capacity", "workforce", "compliance"]], ["Reports", ["office.report"]]] },
  admissions: { name: "Admissions data", tables: [["Families", ["admissions", "parentcomms", "admissions.duplicates"]], ["Children", ["admissions", "capacity"]], ["Applications", ["admissions", "capacity", "admissions.duplicates"]], ["Registrations", ["admissions.registrations", "admissions"]], ["Communications", ["parentcomms", "admissions"]]] },
  centres: { name: "Centre data", tables: [["Sessions", ["capacity", "centres.collections"]], ["Attendance", ["centres.attendance", "finance.funding"]], ["Collection groups", ["centres.collections"]], ["Camp bookings", ["centres.camps", "finance.fees"]]] },
  people: { name: "People data", tables: [["Employees", ["workforce", "people.renewals"]], ["Shifts", ["workforce", "people.timesheets"]], ["Leave", ["workforce"]], ["Training and vetting", ["people.renewals", "compliance"]]] },
  marketing: { name: "Marketing data", tables: [["Campaigns", ["marketing", "marketing.campaigns"]], ["Consents", ["marketing"]], ["Enquiry sources", ["marketing", "marketing.attribution"]]] },
  finance: { name: "Financial data", tables: [["Fees", ["finance.fees", "finance.statements"]], ["Payments", ["finance.fees"]], ["Funding records", ["finance.funding"]], ["Statements", ["finance.statements"]]] },
  compliance: { name: "Compliance data", tables: [["Policies", ["compliance.policies", "compliance"]], ["Acknowledgements", ["compliance", "parentcomms"]], ["Evidence index", ["compliance.evidence"]]] },
};

/* The one database underneath. */
export const DB = {
  name: "School Kids Aloud database",
  blurb: "One record for every family, child, centre and member of staff across the five centres. Every agent reads and writes here, and anything that reaches a family waits for a person.",
  syncs: ["SharePoint", "Outlook", "Website forms", "Jotform"],
};

/* The connectors: each tool that used to be a silo, what it holds, where that lands and who
   watches it. Re-skin them here. Every one is live: the demo shows the tools working.
   In this demo every connection is simulated: nothing reaches a real service.
   - id: the tool's key in the brand logo file under components/, which draws its real logo.
   - last: when it last synced. note: an optional line of reassurance under what it brings in.
   - holds: what sits in the tool, with a count each (sample figures, like the rest of the seed).
   - feeds: the DATA teams it lands in. by: the agent that looks after it (an agent id, or "orch"). */
export const CONNECTORS = [
  { id: "sharepoint", name: "SharePoint", status: "live", last: "Last sync 5 minutes ago",
    brings: "Brings in policies with their versions, rotas and centre folders.",
    note: "Simulated in this demo. Files stay where they are; Pulse reads them.",
    holds: [["Policies", "12"], ["Rotas", "60"], ["Centre folders", "5"], ["Training records", "35"]],
    feeds: ["compliance", "people", "centres"], by: "compliance.policies", how: "Read by" },
  { id: "outlook", name: "Microsoft 365 and Outlook", status: "live", last: "Last read 4 minutes ago",
    brings: "Brings in the hello mailbox and the managers' calendars.",
    note: "Simulated in this demo. Helios reads and files. Nothing is sent without a yes.",
    holds: [["Threads", "174"], ["Family emails", "128"], ["Calendars", "9"], ["Attachments filed", "46"]],
    feeds: ["admissions", "office"], by: "orch", how: "Read by" },
  { id: "website", name: "Website forms", status: "live", last: "Last form at 07:42",
    brings: "Brings in expression-of-interest forms with every field mapped to the family record.",
    note: "Simulated in this demo. Families never type the same detail twice.",
    holds: [["Enquiries", "48"], ["Campaign tags", "4"], ["Fields mapped", "24"]],
    feeds: ["admissions", "marketing"], by: "admissions", how: "Captured by" },
  { id: "jotform", name: "Jotform", status: "live", last: "Last application yesterday 21:06",
    brings: "Brings in preschool applications and checks each one for a duplicate first.",
    note: "Simulated in this demo. Nothing is merged without a person.",
    holds: [["Preschool applications", "18"], ["Held for review", "1"]],
    feeds: ["admissions"], by: "admissions.duplicates", how: "Checked by" },
];

/* What each table holds and where it comes from: [rows, the connector that feeds it or ""].
   Keyed by the table names in DATA. Sample figures; a table with no connector is made in Pulse. */
export const TABLE_ROWS = {
  "Briefings": ["212", ""], "Approvals": ["486", ""], "Reports": ["48", ""],
  "Families": ["192", "website"], "Children": ["322", ""], "Applications": ["66", "website"], "Registrations": ["13", ""], "Communications": ["174", "outlook"],
  "Sessions": ["12", ""], "Attendance": ["9,840", ""], "Collection groups": ["14", ""], "Camp bookings": ["417", ""],
  "Employees": ["35", ""], "Shifts": ["1,260", "sharepoint"], "Leave": ["42", ""], "Training and vetting": ["105", "sharepoint"],
  "Campaigns": ["5", ""], "Consents": ["188", ""], "Enquiry sources": ["66", "website"],
  "Fees": ["2,304", ""], "Payments": ["2,016", ""], "Funding records": ["72", ""], "Statements": ["2,304", ""],
  "Policies": ["12", "sharepoint"], "Acknowledgements": ["1,961", ""], "Evidence index": ["5", "sharepoint"],
};
