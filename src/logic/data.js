/* Demo data and pure helpers for the Pulse prototype (School Kids Aloud). */

const INK="var(--ink)", BODY="var(--body)", DIM="var(--dim)", FAINT="var(--faint)";
const LIME="var(--accent)", GREEN="var(--ok)", AMBER="var(--warn)", RED="var(--bad)", NEUTRAL="var(--neutral)";
const MONO="var(--mono)";

const ICONS = {
  navHome:"M12 3.2 3.6 9.1v10a1.5 1.5 0 0 0 1.5 1.5h13.8a1.5 1.5 0 0 0 1.5-1.5v-10L12 3.2Z M8.9 13.1h2l1-2.6 1.5 5 1.1-2.4h1.6",
  navAgents:"M12 2.4v2.3 M12 2.4a.9.9 0 1 0 0-.02 M8.2 6.5h7.6A2.2 2.2 0 0 1 18 8.7v5.1a2.2 2.2 0 0 1-2.2 2.2H8.2A2.2 2.2 0 0 1 6 13.8V8.7a2.2 2.2 0 0 1 2.2-2.2Z M9.9 10.6v1.4 M14.1 10.6v1.4 M6 10h-1.9 M18 10h1.9 M9.2 18.6h5.6 M9.2 21.2h5.6",
  navDash:"M4 5.6h7.2v5.1H4V5.6Z M13.6 5.6H20v8.6h-6.4V5.6Z M4 13.1h7.2v5.3H4v-5.3Z M13.6 16.6H20v1.8h-6.4v-1.8Z",
  navWork:"M9.4 4.4h5.2a1.4 1.4 0 0 1 1.4 1.4v1.1h2.4A1.6 1.6 0 0 1 20 8.5v9.1a1.6 1.6 0 0 1-1.6 1.6H5.6A1.6 1.6 0 0 1 4 17.6V8.5a1.6 1.6 0 0 1 1.6-1.6H8V5.8a1.4 1.4 0 0 1 1.4-1.4Z M8 6.9h8 M9.6 13.3l1.8 1.8 3.4-3.6",
  navRecords:"M12 3.6c3.9 0 7 1.1 7 2.5S15.9 8.6 12 8.6 5 7.5 5 6.1 8.1 3.6 12 3.6Z M5 6.1v5.7c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V6.1 M5 11.8v5.7c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-5.7",
  navActivity:"M4.6 4.6h14.8A1.6 1.6 0 0 1 21 6.2v11.6a1.6 1.6 0 0 1-1.6 1.6H4.6A1.6 1.6 0 0 1 3 17.8V6.2a1.6 1.6 0 0 1 1.6-1.6Z M6 12.4h2.2l1.5-4.1 2.3 8 1.9-5.4 1.2 1.5H18",
  navAdmin:"M12 2.9 5 5.6v5.9c0 4 2.8 7.1 7 8.6 4.2-1.5 7-4.6 7-8.6V5.6L12 2.9Z M12 8.6a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z M8.8 16.3a3.6 3.6 0 0 1 6.4 0",
  helios:"M21 11.5a8.4 8.4 0 0 1-9 8.4 9.9 9.9 0 0 1-4-.8L3 21l1.9-4.9A8.3 8.3 0 0 1 4 11.5 8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5Z M8 12h1.6l1.2-2.6 1.6 5 1.4-2.4H16",
  inbox:"M3 13h4l1.5 3h7l1.5-3h4 M3 13l2.4-7A2 2 0 0 1 7.3 4.6h9.4a2 2 0 0 1 1.9 1.4L21 13v4.4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V13Z",
  work:"M6 4.6h12a1.6 1.6 0 0 1 1.6 1.6v12.2A1.6 1.6 0 0 1 18 20H6a1.6 1.6 0 0 1-1.6-1.6V6.2A1.6 1.6 0 0 1 6 4.6Z M8.4 10.4l1.9 1.9 3.9-3.9 M8.4 15.6h7.2",
  approvals:"M12 3.6 19.5 6v6.1c0 4-3.1 6.9-7.5 8.3-4.4-1.4-7.5-4.3-7.5-8.3V6L12 3.6Z M9.2 12.2l2 2 3.6-3.7",
  insights:"M4.5 19.5V13 M9.7 19.5V7.5 M14.9 19.5v-8 M20 19.5V5",
  people:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9",
  orgs:"M4.5 20V6.4A1.4 1.4 0 0 1 5.9 5h6.2a1.4 1.4 0 0 1 1.4 1.4V20 M13.5 10.5h4.6A1.4 1.4 0 0 1 19.5 12v8 M3 20h18 M7.5 8.5h2.5 M7.5 12h2.5 M7.5 15.5h2.5",
  teams:"M9 12a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 12Z M16.5 12.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z M2.6 19.6c.8-2.8 3.2-4.4 6.4-4.4s5.6 1.6 6.4 4.4 M17 15.4c2.2.4 3.7 1.8 4.3 4.2",
  locations:"M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z M12 12.8a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z",
  visits:"M8 4v3 M16 4v3 M4.5 9.5h15 M6.4 6h11.2A1.9 1.9 0 0 1 19.5 8v10a1.9 1.9 0 0 1-1.9 1.9H6.4A1.9 1.9 0 0 1 4.5 18V8A1.9 1.9 0 0 1 6.4 6Z M9 13.5l1.6 1.6 3.4-3.4",
  autos:"M18.5 8.5A5 5 0 0 0 8.9 7.3 3.8 3.8 0 0 0 6 14.6 M8 17.5l3.2 3.2 M11.2 20.7l3.2-3.2 M11.2 20.7V9.6",
  health:"M3 12.5h3.4l2-5 3 10 2.2-5H21",
  modules:"M6.6 4.4h10.8a2.2 2.2 0 0 1 2.2 2.2v10.8a2.2 2.2 0 0 1-2.2 2.2H6.6a2.2 2.2 0 0 1-2.2-2.2V6.6a2.2 2.2 0 0 1 2.2-2.2Z M4.4 9.6h15.2 M9.6 19.6V9.6",
  agents:"M8.5 3.6h7A2.4 2.4 0 0 1 17.9 6v5.6a2.4 2.4 0 0 1-2.4 2.4h-7A2.4 2.4 0 0 1 6.1 11.6V6a2.4 2.4 0 0 1 2.4-2.4Z M9.6 8.2h.01 M14.4 8.2h.01 M12 14v2.6 M7.6 20.4h8.8 M12 16.6c-2.4 0-4.4 1.7-4.4 3.8h8.8c0-2.1-2-3.8-4.4-3.8Z",
  dash:"M4.4 4.4h6v6h-6v-6Z M13.6 4.4h6v3.6h-6V4.4Z M13.6 11.6h6v8h-6v-8Z M4.4 14h6v5.6h-6V14Z",
  files:"M5 7.2a1.8 1.8 0 0 1 1.8-1.8h3l1.8 2.2h5.6A1.8 1.8 0 0 1 19 9.4v7.4a1.8 1.8 0 0 1-1.8 1.8H6.8A1.8 1.8 0 0 1 5 16.8V7.2Z",
  pulseLine:"M2.5 12.5h3.6l2.1-6.4 3.2 12.2 2.6-8.4 1.8 2.6h5.7",
  records:"M6.4 3.6h7.4l4.2 4.2v12.6H6.4V3.6Z M13.4 3.8v4.2h4.2 M9 12.4h6 M9 16h4",
  tree:"M4.5 6h5 M4.5 12h5 M4.5 18h5 M12.5 6h7 M12.5 12h7 M12.5 18h7",
  graph:"M7 7.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M17.6 10.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M9.4 21.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8Z M8.6 6.4l7.6 2.6 M15.8 11.4l-5.6 5.2",
  bell:"M6 8.5a6 6 0 0 1 12 0c0 6.5 2.6 8.5 2.6 8.5H3.4S6 15 6 8.5Z M10.3 20.5a1.94 1.94 0 0 0 3.4 0",
  brief:"M3.5 17.5h17 M7 17.5a5 5 0 0 1 10 0 M12 5v2.6 M5.4 9.9l1.8 1.3 M18.6 9.9l-1.8 1.3 M9 20.5h6"
};

/* Ontology stays first and is never removed (PulseLogic enforces this too). */
const REC_SECTIONS = [
  {id:"ontology", label:"Ontology", blurb:"How every record connects: entities, predicates and the paths between them."},
  {id:"files", label:"Files", blurb:"Policies, forms and certificates, indexed where Helios can read them."},
  {id:"contacts", label:"Contacts", blurb:"Every person the business deals with, staff and external."},
  {id:"data", label:"Data", blurb:"The tools that used to be silos, the one database they feed, and each team's tables."},
  {id:"families", label:"Families", blurb:"Every family, its guardians, children, applications, account and messages on one record."},
  {id:"children", label:"Children", blurb:"Each child's place, collection group, care needs and attendance. Medical and safeguarding fields are restricted by role."},
  {id:"employees", label:"Employees", blurb:"Staff records: role, centre, vetting, training and rota."},
  {id:"linked", label:"Linked records", blurb:"Possible duplicates and how records connect. Nothing merges without a person approving it."}
];

const CONTACTS = [
  ["Laura Fitzpatrick","Operations Manager","laura@schoolkidsaloud.example","School Kids Aloud","staff","var(--accent)"],
  ["Megan Doherty","Admissions Coordinator","megan@schoolkidsaloud.example","School Kids Aloud","staff","#7fdcd2"],
  ["Sinéad Keogh","HR and Payroll Lead","sinead@schoolkidsaloud.example","School Kids Aloud","staff","#a8e0c0"],
  ["Gráinne Moran","Centre Manager, Castleknock","grainne@schoolkidsaloud.example","School Kids Aloud","staff","#f0a8d2"],
  ["Paul Rafferty","Finance Administrator","paul@schoolkidsaloud.example","School Kids Aloud","staff","#f0d27a"],
  ["Aoibhinn Walsh","Centre Manager, Broombridge","aoibhinn@schoolkidsaloud.example","School Kids Aloud","staff","#c8b4f0"],
  ["Jess Okafor","Relief Practitioner","jess@schoolkidsaloud.example","School Kids Aloud","staff","#f5b07a"],
  ["Sarah Hayes","Parent","sarah.hayes@example.com","Hayes family","parent","#9fd6f0"],
  ["Marta Whelan","Parent","marta.whelan@example.com","Whelan family","parent","#e6c78a"],
  ["Aoife Brennan","Parent","aoife.brennan@example.com","Brennan family","parent","#e2a08c"],
  ["Niamh Gallagher","Parent","niamh.gallagher@example.com","Gallagher family","parent","#a8e0c0"],
  ["Bernadette Lyons","Parish office","office@castleknockparish.example","Castleknock Parish Centre","partner","#c8b4f0"]
];

const FILE_TREE = [
  {type:"folder", id:"f-org", name:"Policies", depth:0},
  {type:"file", id:"fl-1", name:"POL-02 Collection and Late Collection Policy v4.pdf", depth:1, parent:"f-org", indexed:true,
   path:"Policies / Families", title:"POL-02 Collection and Late Collection Policy v4",
   facts:[["TYPE","PDF · 4 pages"],["VERSION","4, from 1 Dec 2026"],["INDEXED","All 4 pages"],["OWNER","Laura Fitzpatrick"]],
   body:["Only a parent, guardian or a named adult on the child's collection list may collect. From version 4, anyone else must give the family's collection password.",
     "Late collection after 18:00 is charged at €10 for every 10 minutes. 23 enrolled families have not acknowledged this version yet."],
   links:[["Collection and Late Collection Policy","policy"],["Laura Fitzpatrick","person"],["Policy reminders","workflow"]]},
  {type:"file", id:"fl-2", name:"POL-01 Child Safeguarding Statement v6.pdf", depth:1, parent:"f-org", indexed:true,
   path:"Policies / Both", title:"POL-01 Child Safeguarding Statement v6",
   facts:[["TYPE","PDF · 8 pages"],["VERSION","6, from 1 Sep 2026"],["INDEXED","All 8 pages"],["OWNER","Laura Fitzpatrick"]],
   body:["Names the designated liaison person and deputy for each centre and sets out how a concern is recorded and reported.",
     "Pulse indexes the statement so staff can find it. It never makes or records a safeguarding decision."],
   links:[["Child Safeguarding Statement","policy"],["All centres","location"]]},
  {type:"file", id:"fl-7", name:"POL-03 Fees and Payment Terms 2026-27.pdf", depth:1, parent:"f-org", indexed:true,
   path:"Policies / Families", title:"POL-03 Fees and Payment Terms 2026/27",
   facts:[["TYPE","PDF · 3 pages"],["VERSION","3, from 15 Aug 2026"],["INDEXED","All 3 pages"],["OWNER","Paul Rafferty"]],
   body:["Fees are billed monthly in advance and collected by direct debit on the 1st and 15th.",
     "NCS subsidies are shown on each statement against the family's fee."],
   links:[["Paul Rafferty","person"],["Fees","area"]]},
  {type:"folder", id:"f-cert", name:"Registration forms", depth:0},
  {type:"file", id:"fl-3", name:"Registration pack 2026-27.pdf", depth:1, parent:"f-cert", indexed:true,
   path:"Registration forms / Afterschool", title:"Registration pack 2026/27",
   facts:[["TYPE","PDF · 6 pages"],["ADDED","20 Aug 2026"],["INDEXED","All 6 pages"],["OWNER","Megan Doherty"]],
   body:["Child details, collection list, emergency contacts, medical and dietary information, consents and the policies to acknowledge.",
     "In Pulse the pack is prefilled from the enquiry, so a family only adds what is missing."],
   links:[["Megan Doherty","person"],["Offer accepted","workflow"]]},
  {type:"file", id:"fl-4", name:"Preschool application form.pdf", depth:1, parent:"f-cert", indexed:false,
   path:"Registration forms / Preschool", title:"Preschool application form",
   facts:[["TYPE","PDF · 2 pages"],["ADDED","2 Nov 2026"],["INDEXED","Not indexed"],["OWNER","Deirdre Costello"]],
   body:["The paper version of the Jotform preschool application, kept for families who ask for it.",
     "Not indexed, so Helios cannot answer questions from it yet."],
   links:[["Luttrellstown","location"],["Deirdre Costello","person"]]},
  {type:"folder", id:"f-fin", name:"Rotas and inspection prep", depth:0},
  {type:"file", id:"fl-5", name:"Castleknock rota, week of 14 December.xlsx", depth:1, parent:"f-fin", indexed:true,
   path:"Rotas / Castleknock", title:"Castleknock rota, week of 14 December",
   facts:[["TYPE","XLSX · 1 sheet"],["ADDED","7 Dec 2026"],["INDEXED","Whole sheet"],["OWNER","Gráinne Moran"]],
   body:["Four staff rostered for Wednesday afternoon against 42 children expected. Ciarán Doyle is now off sick that day.",
     "The Workforce Coordinator found three cover options. A manager confirms any change."],
   links:[["Castleknock","location"],["Gráinne Moran","person"],["Employee absence","workflow"]]},
  {type:"file", id:"fl-6", name:"Inspection prep, evidence index.xlsx", depth:1, parent:"f-fin", indexed:false,
   path:"Inspection prep / All centres", title:"Inspection prep, evidence index",
   facts:[["TYPE","XLSX · 5 sheets"],["ADDED","1 Oct 2026"],["INDEXED","Not indexed"],["OWNER","Laura Fitzpatrick"]],
   body:["One sheet per centre listing where each piece of evidence lives: policies, training records, registers and fire drills.",
     "An index for the team's own preparation. It does not say whether a centre meets any requirement."],
   links:[["Compliance","area"],["Laura Fitzpatrick","person"]]},
  {type:"folder", id:"f-camp", name:"Camp brochures", depth:0},
  {type:"file", id:"fl-8", name:"Summer Camps 2027 brochure.pdf", depth:1, parent:"f-camp", indexed:true,
   path:"Camp brochures / Summer 2027", title:"Summer Camps 2027 brochure",
   facts:[["TYPE","PDF · 4 pages"],["ADDED","9 Dec 2026"],["INDEXED","All 4 pages"],["OWNER","Laura Fitzpatrick"]],
   body:["Eight themed weeks at Castleknock and Luttrellstown from 28 June 2027. 48 places a week at each centre.",
     "Bookings open to existing families on 12 January."],
   links:[["Summer Camps 2027","campaign"],["Castleknock","location"],["Luttrellstown","location"]]},
  {type:"file", id:"fl-9", name:"Christmas Camp 2026 brochure.pdf", depth:1, parent:"f-camp", indexed:true,
   path:"Camp brochures / Christmas 2026", title:"Christmas Camp 2026 brochure",
   facts:[["TYPE","PDF · 2 pages"],["ADDED","2 Nov 2026"],["INDEXED","Both pages"],["OWNER","Laura Fitzpatrick"]],
   body:["Elf workshop, 21 to 23 December at Castleknock and Luttrellstown. 36 places at each centre."],
   links:[["Christmas Camp 2026","campaign"]]}
];

const ONTO_NODES = [
  ["Family","entity",500,40,1,"One household: its guardians, children, fees and every message, kept as one record."],
  ["Campaign","entity",100,40,0,"A marketing push. Applications carry the campaign they came from."],
  ["Communication","entity",300,40,0,"Every email, call and portal message, filed against the family it concerns."],
  ["Guardian","entity",700,40,0,"A parent or guardian, with contact details, consents and collection rights."],
  ["Agent","entity",900,40,0,"An AI agent. It drafts and proposes; staff approve anything that leaves Pulse."],
  ["Funding","ledger",200,170,0,"NCS and ECCE records. The government systems stay the source of truth."],
  ["Application","entity",400,170,1,"An enquiry for a child, a centre, a service and days. Held on the waiting list until offered."],
  ["Child","entity",600,170,1,"The child: school, class, centre and needs. Medical detail is visible only to the people caring for them."],
  ["School","entity",800,170,0,"The schools the centres collect from, each with its finishing times."],
  ["Fee","ledger",100,300,0,"Monthly fees, subsidies and payments, read into each family's statement."],
  ["Offer","entity",300,300,0,"A place offered for a session. Staff approve every offer; it is held for seven days."],
  ["Centre","entity",500,300,1,"Five centres, each with its sessions, staff, schools and capacity."],
  ["Collection group","module",700,300,0,"The children a member of staff collects from one school at one time."],
  ["Policy","entity",900,300,0,"Twelve policies, each versioned. Acknowledgements track the current version."],
  ["Camp booking","module",200,430,0,"A camp week booked for a child, using the details already on file."],
  ["Registration","entity",400,430,0,"The registration pack, prefilled from the enquiry, approved by staff."],
  ["Session","entity",600,430,0,"A service on given days at a centre, with its capacity."],
  ["Acknowledgement","entity",800,430,0,"Who has read which version of a policy, and when."],
  ["Enrolment","entity",300,560,0,"A confirmed place: child, session, days and start date."],
  ["Employee","entity",500,560,1,"Staff with roles, qualifications, vetting and training dates."],
  ["Shift","entity",700,560,0,"A rostered shift at a centre, recalculated when someone is absent."],
  ["applies for","predicate",500,170,0,"Child → Application."],
  ["offered place at","predicate",400,300,0,"Offer → Centre."],
  ["collects from","predicate",750,235,0,"Collection group → School."],
  ["rostered at","predicate",650,495,0,"Shift → Session."],
  ["acknowledged","predicate",850,365,0,"Acknowledgement → Policy."]
];

const ONTO_EDGES = [
  [500,40,700,40],[500,40,600,170],[500,40,400,170],[400,170,600,170],
  [400,170,300,300],[300,300,500,300],[300,300,400,430],[400,430,300,560],
  [300,560,600,430],[600,430,500,300],[500,300,700,300],[700,300,800,170],
  [600,170,800,170],[500,560,700,560],[700,560,600,430],[900,300,800,430],
  [100,300,200,170],[200,170,400,170],[200,430,100,300],
  [200,430,300,560],[100,40,300,40],[300,40,500,40],[100,40,400,170],
  [900,40,700,40],[500,560,500,300]
];

const REC_TEMPLATES = [
  ["Field sheet","Records","Labelled fields in a grid: the default for a person, organisation or location.",
   "M5 5.5h14v13H5v-13Z M5 10h14 M12 10v8.5","grid"],
  ["Contact card","Records","A portrait, key fields and every linked record in one compact panel.",
   "M12 11.5a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8Z M5.5 19c.8-3 3.3-4.7 6.5-4.7s5.7 1.7 6.5 4.7","card"],
  ["Directory","Records","A sortable table of many records at once, built for lists.",
   "M4.5 6.5h15 M4.5 12h15 M4.5 17.5h15 M4.5 6.5h.01 M4.5 12h.01 M4.5 17.5h.01","rows"],
  ["Timeline","Case work","Ordered events with who did what and when. Good for a case or a claim.",
   "M12 3.5v17 M12 7.5h6 M12 13h-6 M12 18h6","timeline"],
  ["Kanban board","Case work","Cards in columns by status. For anything that moves through stages.",
   "M5 5h4.5v14H5V5Z M9.75 5h4.5v9h-4.5V5Z M14.5 5H19v6h-4.5V5Z","kanban"],
  ["Checklist","Case work","Ticked steps in order, with an owner and a due date on each.",
   "M5 6.5h2l1.4 1.4L11 5.5 M5 12.5h2l1.4 1.4 2.6-2.4 M5 18.5h2l1.4 1.4 2.6-2.4 M15 6.5h4 M15 12.5h4 M15 18.5h4","checklist"],
  ["Ledger","Finance","Rows and running totals. For anything with amounts and dates.",
   "M4 6h16 M4 12h16 M4 18h16 M9 3.5v17","ledger"],
  ["Invoice","Finance","Line items, totals and a status, built to be sent, not just stored.",
   "M7 3.5h10v17H7v-17Z M9.5 8h5 M9.5 11.5h5 M9.5 15h3","invoice"],
  ["Document","Notes","Long-form text with linked records pulled out down the side.",
   "M7 3.5h7l5 5v12H7v-17Z M14 3.7v5h5 M10 13h6 M10 16.5h4","document"],
  ["Gallery","Notes","A wall of images and files with a caption on each, for a centre or an event.",
   "M4.5 6h6v6h-6V6Z M13.5 6h6v6h-6V6Z M4.5 14h6v4h-6v-4Z M13.5 14h6v4h-6v-4Z","gallery"],
  ["Map & locations","Ops","A pinboard of places, with the record's fields beside each pin.",
   "M12 21s6.5-5.6 6.5-11a6.5 6.5 0 1 0-13 0C5.5 15.4 12 21 12 21Z M12 12.8a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z","map"],
  ["Schedule","Ops","A calendar of bookings against this record, with recurring rules.",
   "M8 4v3 M16 4v3 M4.5 9.5h15 M6.4 6h11.2A1.9 1.9 0 0 1 19.5 8v10a1.9 1.9 0 0 1-1.9 1.9H6.4A1.9 1.9 0 0 1 4.5 18V8A1.9 1.9 0 0 1 6.4 6Z","schedule"]
];
const REC_TEMPLATE_CATS = ["All","Records","Case work","Finance","Notes","Ops"];

/* ---- admin hub ---- */
/* ---- admin hub: 13 settings areas in five groups ---- */
const PEOPLE = [
  ["Laura Fitzpatrick","Operations Manager","laura@schoolkidsaloud.example","Head office","active","Admin","2 min ago"],
  ["Megan Doherty","Admissions Coordinator","megan@schoolkidsaloud.example","Head office","active","Manager","6 min ago"],
  ["Sinéad Keogh","HR and Payroll Lead","sinead@schoolkidsaloud.example","Head office","active","Manager","34 min ago"],
  ["Paul Rafferty","Finance Administrator","paul@schoolkidsaloud.example","Head office","active","Standard","1 h ago"],
  ["Gráinne Moran","Centre Manager","grainne@schoolkidsaloud.example","Castleknock","active","Manager","12 min ago"],
  ["Aoibhinn Walsh","Centre Manager","aoibhinn@schoolkidsaloud.example","Broombridge","active","Manager","48 min ago"],
  ["Jess Okafor","Relief Practitioner","jess@schoolkidsaloud.example","Pelletstown","active","Standard","3 h ago"],
  ["Bernadette Lyons","Parish office · Castleknock Parish Centre","office@castleknockparish.example","Castleknock","external","External","2 days ago"]
];
const ROLE_LEVELS = ["Admin","Manager","Standard","External"];
const PERM_KEYS = [["view","View records"],["edit","Edit records"],["approve","Approve decisions"]];
const GRANT_DEFS = [
  ["view","View records","Read anything in scope"],
  ["edit","Edit records","Create and change records"],
  ["approve","Approve decisions","Say yes to offers, cover and messages"],
  ["pay","Manage fees","Statements, refunds and payment plans"],
  ["export","Export data","Download and share out"],
  ["agents","Manage agents","Create and grant agents"],
  ["settings","Change settings","Modules, roles, integrations"],
  ["audit","Read the audit log","Every action, everyone"]
];
const ROLE_SCOPES = ["All centres","Their centre","Assigned only"];
const DEFAULT_PERMS = {Admin:{view:true,edit:true,approve:true}, Manager:{view:true,edit:true,approve:true},
  Standard:{view:true,edit:true,approve:false}, External:{view:true,edit:false,approve:false}};
const INTEGRATIONS = [
  /* Every connection in this demo is simulated: no live service is reached and no data leaves the page. */
  {name:"Microsoft SharePoint", blurb:"Policies, staff documents and centre folders, read into Pulse with their versions. Simulated in this demo.", tint:"#38cfd0", status:"simulated", statusKind:"ok",
   glyph:"M4.5 7.5c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3-3.4 3-7.5 3-7.5-1.3-7.5-3Z M4.5 7.5v9c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-9",
   lastSync:"5 min ago", usage:"12 policies, 5 centre folders", auth:"Simulated", scopes:["Read","Write"]},
  {name:"Microsoft 365 and Outlook", blurb:"The hello mailbox and calendars. Emails are drafted in Pulse and sent from the existing mailbox once approved. Simulated in this demo.", tint:"#5eaefc", status:"simulated", statusKind:"ok",
   glyph:"M4 7.2 12 13 20 7.2 M4 7.2v10.6h16V7.2 M4 7.2 8.5 4h7L20 7.2",
   lastSync:"4 min ago", usage:"38 emails since 6pm", auth:"Simulated", scopes:["Read","Send"]},
  {name:"Website forms", blurb:"Every field on the expression-of-interest form maps to the family record, so parents never type it twice. Simulated in this demo.", tint:"#4fdaa0", status:"simulated", statusKind:"ok",
   glyph:"M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z M3 12h18 M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9",
   lastSync:"07:42", usage:"48 open enquiries", auth:"Simulated", scopes:["Read"]},
  {name:"Jotform preschool form", blurb:"Preschool applications arrive as applications and are checked for duplicates first. Nothing is merged without a person. Simulated in this demo.", tint:"#ff9f5a", status:"simulated", statusKind:"ok",
   glyph:"M7 3.5h7l4 4V20H6V3.5Z M14 3.5V8h4 M9 12h6 M9 15h6",
   lastSync:"Yesterday 21:06", usage:"1 held for review", auth:"Simulated", scopes:["Read"]},
  {name:"Childcare management software (needs discovery)", blurb:"Children, bookings and attendance. Vendor not yet confirmed: a one-off migration or a sync, depending on what the product allows.", tint:"var(--dim)", status:"needs discovery", statusKind:"ok",
   glyph:"M4 6.5h16v11H4z M4 10h16 M8 6.5v-2 M16 6.5v-2",
   lastSync:"Not connected", usage:"To be agreed", auth:"To be agreed", scopes:[]},
  {name:"Payroll and rostering (needs discovery)", blurb:"Staff, rotas and hours. Vendor not yet confirmed. Pulse can run rotas itself or read them from the current tool.", tint:"var(--dim)", status:"needs discovery", statusKind:"ok",
   glyph:"M4 6h16v13H4z M4 10h16 M9 6v13",
   lastSync:"Not connected", usage:"To be agreed", auth:"To be agreed", scopes:[]},
  {name:"Funding portal (proposed)", blurb:"Pulse keeps NCS and ECCE records and reconciliation tasks. It does not connect to government systems.", tint:"var(--dim)", status:"proposed", statusKind:"ok",
   glyph:"M4 10l8-5 8 5 M5.5 10v8 M9.5 10v8 M14.5 10v8 M18.5 10v8 M3.5 19.5h17",
   lastSync:"Not connected", usage:"72 funding records", auth:"None", scopes:[]}
];

/* Background catalogue. Each entry is pure CSS so a tile is the real thing at
   thumbnail size, not a picture of it. */
const BG_DEFS = [
  {id:"bloom", name:"Bloom", cat:"Signature",
   css:"background:radial-gradient(60% 48% at 50% 34%, var(--accent-faint), transparent 72%), radial-gradient(44% 38% at 16% 84%, rgba(255,255,255,.05), transparent 70%)",
   thumb:"background:radial-gradient(62% 58% at 46% 34%, var(--accent-soft), transparent 74%), radial-gradient(50% 46% at 82% 84%, rgba(255,255,255,.08), transparent 72%), var(--surface-2)"},
  {id:"mist", name:"Mist", cat:"Signature",
   css:"background:radial-gradient(52% 44% at 24% 22%, rgba(255,255,255,.07), transparent 70%), radial-gradient(56% 46% at 80% 76%, rgba(255,255,255,.05), transparent 72%)",
   thumb:"background:radial-gradient(58% 52% at 24% 22%, rgba(255,255,255,.16), transparent 72%), radial-gradient(60% 54% at 82% 78%, rgba(255,255,255,.10), transparent 74%), var(--surface-2)"},
  {id:"grid", name:"Grid", cat:"Signature",
   css:"background-image:linear-gradient(var(--border) 1px, transparent 1px),linear-gradient(90deg, var(--border) 1px, transparent 1px);background-size:56px 56px;mask-image:radial-gradient(62% 56% at 50% 46%, #000, transparent 78%);-webkit-mask-image:radial-gradient(62% 56% at 50% 46%, #000, transparent 78%)",
   thumb:"background-color:var(--surface-2);background-image:linear-gradient(var(--border-strong) 1px, transparent 1px),linear-gradient(90deg, var(--border-strong) 1px, transparent 1px);background-size:14px 14px"},
  {id:"none", name:"None", cat:"Signature", css:"", thumb:"background:var(--surface-2)"},

  {id:"aurora", name:"Aurora", cat:"Gradient",
   css:"background:radial-gradient(70% 52% at 18% 8%, var(--bloom-a), transparent 66%), radial-gradient(64% 48% at 84% 22%, var(--bloom-b), transparent 68%), radial-gradient(70% 60% at 50% 104%, var(--bloom-c), transparent 70%);filter:blur(24px)",
   thumb:"background:radial-gradient(72% 60% at 16% 6%, var(--bloom-a), transparent 68%), radial-gradient(66% 54% at 86% 24%, var(--bloom-b), transparent 70%), radial-gradient(74% 66% at 50% 108%, var(--bloom-c), transparent 72%), var(--surface-2)"},
  {id:"horizon", name:"Horizon", cat:"Gradient",
   css:"background:linear-gradient(180deg, transparent 0%, var(--accent-faint) 58%, transparent 100%), radial-gradient(90% 40% at 50% 72%, var(--accent-soft), transparent 70%)",
   thumb:"background:linear-gradient(180deg, var(--surface-2) 0%, var(--accent-faint) 58%, var(--surface-2) 100%), radial-gradient(90% 44% at 50% 74%, var(--accent-soft), transparent 70%)"},
  {id:"dusk", name:"Dusk", cat:"Gradient",
   css:"background:linear-gradient(200deg, var(--bloom-c) -10%, transparent 46%), linear-gradient(20deg, var(--bloom-b) -10%, transparent 52%);opacity:.5",
   thumb:"background:linear-gradient(200deg, var(--bloom-c) -12%, transparent 48%), linear-gradient(20deg, var(--bloom-b) -12%, transparent 54%), var(--surface-2)"},
  {id:"ember", name:"Ember", cat:"Gradient",
   css:"background:radial-gradient(60% 70% at 84% 96%, var(--bloom-a), transparent 64%), radial-gradient(50% 60% at 10% 96%, var(--bloom-c), transparent 66%)",
   thumb:"background:radial-gradient(64% 76% at 84% 100%, var(--bloom-a), transparent 66%), radial-gradient(54% 66% at 8% 100%, var(--bloom-c), transparent 68%), var(--surface-2)"},

  {id:"mesh", name:"Mesh", cat:"Abstract",
   css:"background-image:radial-gradient(var(--border-strong) 1px, transparent 1px);background-size:22px 22px;mask-image:radial-gradient(70% 62% at 50% 46%, #000, transparent 76%);-webkit-mask-image:radial-gradient(70% 62% at 50% 46%, #000, transparent 76%)",
   thumb:"background-color:var(--surface-2);background-image:radial-gradient(var(--border-strong) 1px, transparent 1px);background-size:8px 8px"},
  {id:"contour", name:"Contour", cat:"Abstract",
   css:"background:repeating-radial-gradient(circle at 30% 110%, transparent 0 22px, var(--border) 22px 23px);mask-image:radial-gradient(80% 70% at 40% 80%, #000, transparent 78%);-webkit-mask-image:radial-gradient(80% 70% at 40% 80%, #000, transparent 78%)",
   thumb:"background:repeating-radial-gradient(circle at 26% 116%, var(--surface-2) 0 9px, var(--border-strong) 9px 10px)"},
  {id:"weave", name:"Weave", cat:"Abstract",
   css:"background:repeating-linear-gradient(48deg, transparent 0 16px, var(--border) 16px 17px), repeating-linear-gradient(-48deg, transparent 0 16px, var(--border) 16px 17px);opacity:.7",
   thumb:"background-color:var(--surface-2);background-image:repeating-linear-gradient(48deg, transparent 0 7px, var(--border-strong) 7px 8px), repeating-linear-gradient(-48deg, transparent 0 7px, var(--border-strong) 7px 8px)"},
  {id:"halo", name:"Halo", cat:"Abstract",
   css:"background:repeating-radial-gradient(circle at 50% 50%, transparent 0 46px, var(--accent-line) 46px 47px);mask-image:radial-gradient(60% 60% at 50% 50%, #000, transparent 72%);-webkit-mask-image:radial-gradient(60% 60% at 50% 50%, #000, transparent 72%)",
   thumb:"background:repeating-radial-gradient(circle at 50% 50%, var(--surface-2) 0 11px, var(--accent-line) 11px 12px)"},
  {id:"drift", name:"Drift", cat:"Abstract",
   css:"background:conic-gradient(from 210deg at 32% 38%, var(--bloom-b), transparent 38%), conic-gradient(from 20deg at 76% 70%, var(--bloom-a), transparent 34%);filter:blur(30px);opacity:.6",
   thumb:"background:conic-gradient(from 210deg at 32% 38%, var(--bloom-b), transparent 38%), conic-gradient(from 20deg at 76% 70%, var(--bloom-a), transparent 34%), var(--surface-2)"},
  {id:"scan", name:"Scanlines", cat:"Abstract",
   css:"background:repeating-linear-gradient(0deg, var(--border) 0 1px, transparent 1px 7px);mask-image:linear-gradient(180deg, #000, transparent 88%);-webkit-mask-image:linear-gradient(180deg, #000, transparent 88%)",
   thumb:"background-color:var(--surface-2);background-image:repeating-linear-gradient(0deg, var(--border-strong) 0 1px, transparent 1px 5px)"}
];

const THEMES = [
  {id:"aloud", label:"School Kids Aloud", group:"Light", bg:"#eef0f6", surface:"#ffffff", ink:"#14132b", accent:"#1d0ba6"},
  {id:"aloud-night", label:"School Kids Aloud night", group:"Dark", bg:"#0b0b14", surface:"#15151f", ink:"#f3f5f4", accent:"#9d94ff"},
  {id:"dark", label:"Dark", group:"Dark", bg:"#0b0c0b", surface:"#1a1c19", ink:"#f2f3ef", accent:"#c8f04b"},
  {id:"indigo", label:"Indigo", group:"Dark", bg:"#0a0b13", surface:"#1a1b26", ink:"#f0f1fa", accent:"#8b93ff"},
  {id:"slate", label:"Slate", group:"Dark", bg:"#100e0c", surface:"#211c17", ink:"#f4f0ea", accent:"#e8a14a"},
  {id:"plum", label:"Plum", group:"Dark", bg:"#100a10", surface:"#20151f", ink:"#f6eef4", accent:"#f077b0"},
  {id:"ember", label:"Ember", group:"Dark", bg:"#0b0b0b", surface:"#1c1714", ink:"#f7f3ef", accent:"#f4561a"},
  {id:"harbour", label:"Harbour", group:"Dark", bg:"#0b0e10", surface:"#13171a", ink:"#f3f5f4", accent:"#5ee79a"},
  {id:"cargo", label:"Cargo", group:"Dark", bg:"#0a0a0a", surface:"#1a1c1a", ink:"#f2f5f2", accent:"#4ade80"},
  {id:"ocean", label:"Ocean", group:"Dark", bg:"#080e12", surface:"#141f25", ink:"#eaf4f8", accent:"#4fd4d0"},
  {id:"graphite", label:"Graphite", group:"Dark", bg:"#111112", surface:"#212124", ink:"#f4f4f5", accent:"#f4f4f5"},
  {id:"light", label:"Cream", group:"Light", bg:"#f4f2ed", surface:"#ffffff", ink:"#16181c", accent:"#0071e3"},
  {id:"warm", label:"Warm paper", group:"Light", bg:"#faf5ec", surface:"#fffdf9", ink:"#2a2016", accent:"#c9683f"},
  {id:"mist", label:"Mist", group:"Light", bg:"#eef1f4", surface:"#ffffff", ink:"#141e20", accent:"#0e9f6e"},
  {id:"sand", label:"Sand", group:"Light", bg:"#f6f1e6", surface:"#fffdf7", ink:"#221d12", accent:"#7d5fd6"}
];

const ADMIN_ICONS = {
  people:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9",
  teams:"M9 12a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 12Z M16.5 12.5a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z M2.6 19.6c.8-2.8 3.2-4.4 6.4-4.4s5.6 1.6 6.4 4.4 M17 15.4c2.2.4 3.7 1.8 4.3 4.2",
  structure:"M4.5 20V6.4A1.4 1.4 0 0 1 5.9 5h6.2a1.4 1.4 0 0 1 1.4 1.4V20 M13.5 10.5h4.6A1.4 1.4 0 0 1 19.5 12v8 M3 20h18 M7.5 8.5h2.5 M7.5 12h2.5",
  shield:"M12 3.6 19.5 6v6.1c0 4-3.1 6.9-7.5 8.3-4.4-1.4-7.5-4.3-7.5-8.3V6L12 3.6Z M9.2 12.2l2 2 3.6-3.7",
  agent:"M2 12h4l2.5-6 3.5 12 3-8 2 2h5",
  flow:"M18.5 8.5A5 5 0 0 0 8.9 7.3 3.8 3.8 0 0 0 6 14.6 M8 17.5l3.2 3.2 M11.2 20.7l3.2-3.2 M11.2 20.7V9.6",
  plug:"M9 3.5v5 M15 3.5v5 M6.5 8.5h11v3a5.5 5.5 0 0 1-11 0v-3Z M12 17v3.5",
  modules:"M6.6 4.4h10.8a2.2 2.2 0 0 1 2.2 2.2v10.8a2.2 2.2 0 0 1-2.2 2.2H6.6a2.2 2.2 0 0 1-2.2-2.2V6.6a2.2 2.2 0 0 1 2.2-2.2Z M4.4 9.6h15.2 M9.6 19.6V9.6",
  health:"M3 12.5h3.4l2-5 3 10 2.2-5H21",
  lock:"M6.5 10.5h11a1.5 1.5 0 0 1 1.5 1.5v7a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19v-7a1.5 1.5 0 0 1 1.5-1.5Z M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3",
  audit:"M8 3.5h8l3.5 3.5v13a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 6 3.5h2Z M9 12h6 M9 16h4",
  brand:"M12 3.5 14.6 9l6.4.6-4.8 4.2 1.4 6.2-5.6-3.3-5.6 3.3 1.4-6.2L3 9.6 9.4 9 12 3.5Z",
  bell:"M6 8.5a6 6 0 0 1 12 0c0 6.5 2.6 8.5 2.6 8.5H3.4S6 15 6 8.5Z M10.3 20.5a1.94 1.94 0 0 0 3.4 0",
  data:"M4.5 7.5c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3-3.4 3-7.5 3-7.5-1.3-7.5-3Z M4.5 7.5v9c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-9 M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"
};

const ADMIN_CARDS = [
  {id:"people", group:"ORGANISATION", title:"People & access", icon:"people", tint:"#6ad0f0",
   blurb:"Invite, suspend and offboard the people who use Pulse.",
   tags:["35 staff","5 centres","Head office"], badge:"2 invites", badgeKind:"warn",
   footer:"Last login checked 4 minutes ago", action:"Review 2 invites",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Add, invite or remove employees","",""],["Create teams and departments","6 teams"],["Assign managers","5 centre managers"],
     ["Set locations","5 centres and head office"],["Suspend accounts","none suspended"],["View last login","35 people tracked"]]},
  {id:"teams", group:"ORGANISATION", title:"Roles & permissions", icon:"shield", tint:"var(--accent)",
   blurb:"Permission templates, and exactly what each person can reach.",
   tags:["4 roles","64 permissions","3 scopes"],
   heroLabel:"THE QUESTION THIS ANSWERS", heroAction:"Show me what someone can access",
   heroText:"Pick a person and see every record, action and export they can reach. Medical and safeguarding fields are limited to the centre manager and the child's practitioners.",
   footer:"Preview Pulse as another user", action:"Open preview",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Create permission templates","4 in use"],["View, edit, export and delete access","per permission"],
     ["Restrict by team, location or record owner","3 scopes"],["Set approval limits","Managers approve offers"],["Preview Pulse as another user",""]]},
  {id:"structure", group:"ORGANISATION", title:"Company structure", icon:"structure", tint:"#f0c04b",
   blurb:"Who reports to whom, where they work and when.",
   tags:["5 centres","Europe/Dublin","EUR"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Company details","School Kids Aloud"],["Departments","6"],["Teams","6"],["Locations","5 centres and head office"],
     ["Reporting lines","5"],["Working hours","13:00 to 18:30 term time, 08:00 to 18:00 camps"],["Holidays","Irish school holidays"],
     ["Default currency and timezone","EUR · Europe/Dublin"]]},

  {id:"agents", group:"CONTROL", title:"Agents & AI controls", icon:"agent", tint:"var(--accent)",
   blurb:"What agents may read, what they may do, and where they must stop.",
   tags:["7 agents","142 actions today","All proposals reviewed"],
   heroLabel:"GLOBAL CONTROL", heroAction:"Pause every agent",
   heroText:"One switch stops every agent immediately. Anything mid-run finishes its current step and then holds.",
   footer:"Agents never decide on admission, safeguarding, medication or staff suitability", action:"Review limits",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Create approved agent roles","7 approved"],["Control which data agents can read","no medical or safeguarding detail"],
     ["Control which actions agents can take","draft and propose only"],["Set approval requirements","every message and offer", true],
     ["Set spending and usage limits","€40/month cap"],["Manage agent memory and retention","90 days"]]},
  {id:"wf", group:"CONTROL", title:"Workflow controls", icon:"flow", tint:"#9d8cf5",
   blurb:"The guardrails for anything that runs on its own.",
   tags:["Managers only","8 automations","Staff approve"],
   footer:"Recurring runs live in Work, on the Calendar", action:"Open Work",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Who can create workflows","Managers only"],["Maximum autonomy","proposes, never sends", true],
     ["Approval rules","offers, cover and messages"],["Failure handling","hold and notify, never overwrite"],
     ["Usage limits","500 runs/day"],["Global pause","all workflows", true],["Default notification settings","inbox only"]]},
  {id:"notif", group:"CONTROL", title:"Notifications", icon:"bell", tint:"#f0994b",
   blurb:"Which events reach people, on which channel, and when not to.",
   tags:["Inbox","Email","Quiet 19:00 to 07:00"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Which events trigger notifications","14 of 21 events"],["Email","", true],["SMS","", false],
     ["Mobile push","", true],["In-app","", true],["Escalation rules","after 1 hour unread"],
     ["Quiet hours","19:00 to 07:00"],["Daily and weekly summaries","08:30 daily"]]},

  {id:"integrations", group:"SYSTEMS", title:"Integrations", icon:"plug", tint:"#6ad0f0",
   blurb:"SharePoint, Outlook, website and Jotform forms, and which way data flows. All simulated in this demo.",
   tags:["4 simulated","2 in discovery","1 proposed"],
   footer:"No live service is connected in this demo", action:"Open integrations",
   listLabel:"CONNECTIONS",
   rows:[["Microsoft SharePoint","simulated, both ways"],["Microsoft 365 and Outlook","simulated, both ways"],["Website forms","simulated, into Pulse"],["Jotform preschool form","simulated, into Pulse"],
     ["Childcare management software","needs discovery"],["Payroll and rostering","needs discovery"],["Funding portal","proposed"]]},
  {id:"modules", group:"SYSTEMS", title:"Modules & configuration", icon:"modules", tint:"#f0c04b",
   blurb:"Turn modules on, and make Pulse speak the business's own words.",
   tags:["6 installed","2 renamed terms"],
   heroLabel:"TERMINOLOGY", heroAction:"Edit terminology",
   heroText:"Organisation reads as Family, and Location reads as Centre, everywhere in the interface, including what Helios says back to you.",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Enable or disable modules","6 installed"],["Rename business terminology","2 overridden"],
     ["Create custom fields","11 fields"],["Configure statuses","6 sets"],["Edit record types","21 types"],
     ["Set required information","per record type"],["Manage form layouts","4 layouts"]]},
  {id:"health", group:"SYSTEMS", title:"Data health", icon:"health", tint:"#e2705c",
   blurb:"What Pulse found in the data, and who should look at each.",
   tags:["5 review types","41 records"], badge:"2 to review", badgeKind:"warn",
   footer:"Last scanned 12 minutes ago", action:"Review",
   listLabel:"FOR REVIEW",
   trend:[68,63,59,54,49,45,41],
   bySeverity:[["High","2",RED],["Medium","26",AMBER],["Low","13",DIM]],
   issues:[["Possible duplicate families","2","high","Shared email or phone. A person decides; nothing merges on its own","Review"],
     ["Registrations missing details","12","medium","One or two fields left on most","Review"],
     ["Policy acknowledgements outstanding","23","medium","Collection Policy v4, sent 1 December","Review"],
     ["Missing check-out time","1","low","Pelletstown, Monday","Assign"],
     ["Contact details not confirmed this year","3","low","Families with camp bookings coming up","Review"]],
   rows:[]},

  {id:"security", group:"GOVERNANCE", title:"Security", icon:"lock", tint:"#8fa6ff",
   blurb:"Sign-in, sessions, devices and the keys that reach the API.",
   tags:["Demo sign-in","2FA planned","No live keys"],
   footer:"Real authentication is out of scope for this demo", action:"Review",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Single sign-on","Microsoft 365, planned", false],["Two-factor authentication","planned", false],
     ["Login policies","8-hour session"],["Active sessions","1 demo session"],["Approved devices","centre tablets"],
     ["IP restrictions","off", false],["Security alerts","on", true],["API keys","none"],
     ["Data retention rules","per Privacy Notice"]]},
  {id:"audit", group:"GOVERNANCE", title:"Audit log", icon:"audit", tint:"#9d8cf5",
   blurb:"A locked history of who changed what. Searchable, exportable, never editable.",
   tags:["Append-only","Session only in demo"],
   footer:"Nobody can edit or delete entries", action:"Export",
   listLabel:"WHAT IS RECORDED",
   rows:[["Permission changes","6 this month"],["Employee access","58"],["Data exports","2"],
     ["Integration changes","4"],["Agent actions","1,140"],["Deleted records","0"],["Admin changes","19"]]},
  {id:"datamgmt", group:"GOVERNANCE", title:"Data management", icon:"data", tint:"#5fe0a8",
   blurb:"Import, export, restore and, carefully, delete.",
   tags:["Synthetic data","Resets on reload"],
   footer:"Every record in this demo is synthetic", action:"Run backup",
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Import data","CSV, SharePoint lists, forms"],["Export data","full or per module"],["Backup status","demo only"],
     ["Restore previous versions","30 days available"],["Merge records","2 candidates, staff decide"],
     ["Data retention","per Privacy Notice"],["Delete company data","requires two admins"]]},

  {id:"brand", group:"EXPERIENCE", title:"Branding", icon:"brand", tint:"var(--accent)",
   blurb:"Logo, accent colour, templates and how agents appear.",
   tags:["School Kids Aloud colours","18 templates"],
   listLabel:"WHAT YOU CONTROL HERE",
   rows:[["Company logo","ska-mark.svg"],["Pulse accent colour","School Kids Aloud blue"],
     ["Email templates","18"],["Document templates","6"],["Agent appearance","12 faces · 6 shells"],
     ["Parent portal branding","on", true]]},
  {id:"appearance", group:"EXPERIENCE", title:"Appearance & themes", icon:"brand", tint:"#6ad0f0",
   blurb:"Pick a light or dark theme for how Pulse looks to you.",
   tags:["8 themes","4 dark","4 light"],
   listLabel:"THEMES", rows:[]}
];

/* How each Settings row is changed, keyed by the row's label in ADMIN_CARDS.
   A list = pick one from a menu (include the row's current value). "text" = type it in.
   A row with no entry here is shown as a fact and can't be edited. Re-skin with the rows. */
const ADMIN_CHOICES = {
  "Set approval limits": ["Managers approve offers", "Head office approves offers", "Owner approves offers"],
  "Company details": "text",
  "Working hours": "text",
  "Holidays": ["Irish school holidays", "Irish public holidays", "No holidays set"],
  "Default currency and timezone": ["EUR · Europe/Dublin", "GBP · Europe/London"],
  "Set spending and usage limits": ["€20/month cap", "€40/month cap", "€100/month cap", "No cap"],
  "Manage agent memory and retention": ["30 days", "90 days", "1 year"],
  "Who can create workflows": ["Admins only", "Managers only", "Everyone"],
  "Failure handling": ["hold and notify, never overwrite", "notify at once"],
  "Usage limits": ["100 runs/day", "500 runs/day", "2,000 runs/day"],
  "Default notification settings": ["inbox only", "inbox and email"],
  "Escalation rules": ["after 30 minutes unread", "after 1 hour unread", "after 4 hours unread", "never"],
  "Quiet hours": ["18:30 to 07:30", "19:00 to 07:00", "22:00 to 06:00", "off"],
  "Daily and weekly summaries": ["07:30 daily", "08:30 daily", "Mondays 08:30", "off"],
  "Login policies": ["8-hour session", "7-day session", "30-day session"],
  "Data retention rules": ["per Privacy Notice", "Review with data protection adviser"],
  "Data retention": ["per Privacy Notice", "Review with data protection adviser"],
  "Export data": ["full or per module", "full only", "admins only"],
  "Pulse accent colour": "text"
};

const ADMIN_GROUPS = [
  ["ORGANISATION", "repeat(3,1fr)"],
  ["CONTROL", "repeat(3,1fr)"],
  ["SYSTEMS", "repeat(3,1fr)"],
  ["GOVERNANCE", "repeat(3,1fr)"],
  ["EXPERIENCE", "repeat(3,1fr)"]
];

/* ---- activity feeds ---- */
const SRC_TINT = {Outlook:"#5eaefc", Pulse:"var(--accent)", SharePoint:"#38cfd0", Website:"#4fdaa0",
  Jotform:"#f0994b", Phone:"#e6c78a", Agent:"var(--accent)"};
const SRC_ABBR = {Outlook:"OL", Pulse:"PL", SharePoint:"SP", Website:"WB", Jotform:"JF", Phone:"PH", Agent:"AI"};

const DATA_EVENTS = [
  ["New enquiry received","Niamh Gallagher enquired for Oisín, Pelletstown afterschool, from the January places campaign.","Website form","Gallagher family","Website","completed"],
  ["Application held for review","A preschool application shares an email with an enrolled Luttrellstown family. Nothing was merged.","Jotform","Luttrellstown","Jotform","completed"],
  ["Email received","Sarah Hayes asked about a January place at Broombridge. Filed against the Hayes family.","sarah.hayes@example.com","Hayes family","Outlook","completed"],
  ["Policy version read","Collection Policy v4 read from the SharePoint policies library with its version history.","SharePoint","POL-02","SharePoint","completed"],
  ["Rota updated","Castleknock rota for the week of 14 December read from the centre folder.","SharePoint","Castleknock","SharePoint","completed"],
  ["Absence recorded","Ciarán Doyle off sick on Wednesday, logged by Gráinne after his call at 08:10.","Gráinne Moran","Castleknock","Phone","completed"],
  ["Direct debits matched","The 15 December run matched to every family statement on direct debit.","Fees","All centres","Pulse","completed"],
  ["Email received","Marta Whelan asked what Ella needs on her first day. Filed against the Whelan family.","marta.whelan@example.com","Whelan family","Outlook","completed"],
  ["Calendar synced","Centre managers' check-in and Christmas camp planning read from Outlook calendars.","Microsoft 365","Head office","Outlook","completed"]
];

const PEOPLE_EVENTS = [
  ["Megan approved a registration","Ella Whelan enrolled at Castleknock from 4 January.","Megan Doherty","Whelan family","Pulse","completed"],
  ["Gráinne recorded an absence","Ciarán Doyle off sick on Wednesday. Coverage recalculated.","Gráinne Moran","Castleknock","Pulse","completed"],
  ["Aoibhinn confirmed collections","Infants handed over from Broombridge ETNS classrooms at 13:34.","Aoibhinn Walsh","Broombridge","Pulse","completed"],
  ["Laura updated a policy","Collection Policy v4 published with the collection password.","Laura Fitzpatrick","POL-02","Pulse","completed"],
  ["Sinéad started a renewal","Garda vetting renewal opened for Zofia Nowak.","Sinéad Keogh","Head office","Pulse","completed"],
  ["Paul reconciled funding","November NCS hours checked against attendance for 72 funded children.","Paul Rafferty","Head office","Pulse","completed"],
  ["Offer waiting for approval","Broombridge place for Saoirse Hayes, Monday to Friday from 11 January.","Capacity Planner","Hayes family","Pulse","awaiting"],
  ["Cover waiting for approval","Jess Okafor for Castleknock, Wednesday 14:30 to 16:30.","Workforce Coordinator","Castleknock","Pulse","awaiting"]
];

const AI_EVENTS = [
  ["Admissions Coordinator triaged an enquiry","Matched the Gallagher enquiry to the January places campaign and drafted an acknowledgement.","Admissions Coordinator","Gallagher family","Website","working"],
  ["Capacity Planner ranked the waiting list","Six waiting families against six Broombridge places, siblings first, then date on list.","Capacity Planner","Broombridge","Agent","working"],
  ["Workforce Coordinator found cover","Three options for Castleknock on Wednesday. A manager confirms any change.","Workforce Coordinator","Castleknock","Agent","working"],
  ["Executive Assistant prepared the briefing","Three things need Jade. Everything else is covered.","Executive Assistant","Jade Singh","Agent","completed"],
  ["Agent paused for approval","Welcome pack for the Whelan family drafted. It waits for a yes before it sends.","Parent Communications","Whelan family","Outlook","awaiting"],
  ["Compliance Assistant listed acknowledgements","23 families have not acknowledged Collection Policy v4. Reminders drafted.","Compliance Assistant","POL-02","Agent","working"],
  ["Marketing Assistant built an audience","Summer Camps 2027 audience: families with marketing consent only, with who was left out and why.","Marketing Assistant","CMP-02","Agent","working"],
  ["Possible duplicate held","A Jotform application was held for review. Nothing merged or overwritten.","Admissions Coordinator","Luttrellstown","Jotform","completed"]
];

const STREAM_DEFS = [
  {id:"data", title:"New data", sub:"Information entering Pulse", pool:DATA_EVENTS, every:3200,
   tint:"#6ad0f0", icon:"M4.5 7.5c0-1.7 3.4-3 7.5-3s7.5 1.3 7.5 3-3.4 3-7.5 3-7.5-1.3-7.5-3Z M4.5 7.5v9c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-9 M4.5 12c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3"},
  {id:"people", title:"Staff activity", sub:"Decisions people made", pool:PEOPLE_EVENTS, every:6400,
   tint:"#f0c04b", icon:"M12 12.5a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2Z M5 20.2c.9-3.1 3.6-4.9 7-4.9s6.1 1.8 7 4.9"},
  {id:"ai", title:"AI activity", sub:"Agents at work", pool:AI_EVENTS, every:4600,
   tint:"var(--accent)", icon:"M2 12h4l2.5-6 3.5 12 3-8 2 2h5"}
];

/* The side rail. Order is locked (PulseLogic puts it back): Home, Briefing, then the Dashboards
   group (Overview, one dashboard per ASPECT_DEFS area, then any added with Add dashboard), then
   the Workspace group (Agents, Approvals, Records, Work, Activity). Re-skin the labels, icons and
   the two group titles here. Records and Work nest their own tabs from REC_SECTIONS and WORK_SECTIONS. */
const NAV = [
  {label:"Home", icon:"helios", page:"Home"},
  {label:"Briefing", icon:"brief", page:"Brief"},
  {section:"Dashboards"},
  {label:"Overview", icon:"navDash", page:"Dashboard"},
  {section:"Workspace"},
  {label:"Agents", icon:"navAgents", page:"Agents"},
  {label:"Approvals", icon:"approvals", page:"Approvals"},
  {label:"Records", icon:"navRecords", page:"Records"},
  {label:"Work", icon:"navWork", page:"Work"},
  {label:"Activity", icon:"pulseLine", page:"Activity", live:true}
];

/* The signed-in owner: the rail card and the top bar read this. While they are
   Away, delegate takes their approvals. */
const OWNER = {name:"Jade Singh", initials:"JS", role:"Founder and director", org:"School Kids Aloud", delegate:"Laura Fitzpatrick"};

/* The top-bar island and its Today card.
   needs: what only the owner can do, most important first. key = an ITEMS key, so acting
   here clears the inbox item (and the Approvals entry when approval is set). subject names
   the record in short, for the line that confirms what was done.
   raised = minutes ago. due = {in: minutes from now} or {day: days from today, at: "HH:MM"};
   with no deadline give stat instead, the one number that matters.
   act: done = handled with that label, ask = a question for Helios, open = a page.
   busy shows while a done action runs. critical items still reach the owner in Focus or Away.
   updates: for your information. They never badge the island.
   arrival: one live update the island shows once, delay seconds after the app opens. */
/* `by` on a need is the AGENT_DEFS id of the agent that raised it: its face shows on the item. */
const NOTIFY = {
  needs: [
    {key:"cover", by:"workforce", subject:"Castleknock cover", title:"Approve cover for Castleknock", meta:"Ciarán is off sick. Jess Okafor is free and nine minutes away.",
     tone:"accent", raised:16, due:{day:1, at:"14:30"}, dueLabel:"Session starts",
     act:{label:"Approve cover", done:"Cover approved", busy:"Asking Gráinne to confirm with Jess"}, approval:"PRP-02", critical:true,
     open:{page:"Approvals", label:"Open in Approvals"}},
    {key:"offer", by:"capacity", subject:"Broombridge offer", title:"Offer a Broombridge place to the Hayes family", meta:"6 places free in January. Saoirse is first on the list.",
     tone:"accent", raised:320, due:{day:1, at:"12:00"}, dueLabel:"Offers go out",
     act:{label:"Approve offer", done:"Offer approved"}, approval:"PRP-01", open:{page:"Approvals", label:"Open in Approvals"}},
    {key:"welcome", by:"parentcomms", subject:"Whelan welcome pack", title:"Send the Whelan welcome pack", meta:"Ella starts at Castleknock on 4 January. Drafted from her record.",
     tone:"warn", raised:500, due:{day:3, at:"17:00"}, dueLabel:"Send by",
     act:{label:"Approve and send", done:"Pack approved"}, approval:"PRP-03", open:{page:"Approvals", label:"Open in Approvals"}},
    {key:"policy", by:"compliance", subject:"Policy reminders", title:"Remind 23 families about Collection Policy v4", meta:"Version 4 went out on 1 December. Reminders are drafted.",
     tone:"warn", raised:330, stat:{n:"23", u:"families"},
     act:{label:"Approve reminders", done:"Reminders approved"}, approval:"PRP-04", open:{page:"Approvals", label:"Open in Approvals"}},
    {key:"dup", by:"admissions", subject:"Possible duplicate", title:"Review a possible duplicate family", meta:"A Jotform application shares an email with a Luttrellstown family. Nothing merged.",
     tone:"warn", raised:1040, stat:{n:"1", u:"to review"},
     act:{label:"Pass to Megan", done:"Passed to Megan"}, approval:"PRP-05", open:{page:"Records", label:"Open in Records"}}
  ],
  updates: [
    {id:"u-mention", who:"Gráinne Moran", person:"grainne", text:"mentioned you on “Find cover for Castleknock, Wed 14:30 to 16:30”", ago:12,
     open:{page:"Work", extra:{workSection:"tasks"}}},
    {id:"u-helios", who:"Helios", text:"noticed the January places campaign brought in five enquiries this week", ago:124,
     ask:"How is the January places campaign doing?"},
    {id:"u-brief", who:"Executive Assistant", text:"posted your morning briefing. Three things need you.", at:"08:30",
     open:{page:"Brief"}}
  ],
  arrival: {id:"u-jess", who:"Jess Okafor", person:"jess", text:"I'm free tomorrow afternoon if Castleknock needs a hand.",
    delay:40, open:{page:"Work", extra:{workSection:"tasks"}}}
};

/* Top-bar presence: who is working today. who = a CAL_PEOPLE key (calendarData.js),
   seen = minutes since they were last active in Pulse, where = where they are today.
   Each person's next commitment comes from the calendar seed. */
const TEAM_TODAY = [
  {who:"laura", role:"Operations Manager", where:"Head office", seen:2},
  {who:"megan", role:"Admissions Coordinator", where:"Head office", seen:6},
  {who:"grainne", role:"Centre Manager", where:"Castleknock", seen:12},
  {who:"aoibhinn", role:"Centre Manager", where:"Broombridge", seen:48},
  {who:"sinead", role:"HR and Payroll Lead", where:"Working from home", seen:34}
];

/* Real places for the maps, as [lat, lng]. Re-skin per client.
   places: where each centre sits (the names in LOCATIONS and the Operations legend).
   sites: the schools each centre collects from, [name, lat, lng, walking];

/* Real places for the maps, as [lat, lng]. Re-skin per client.
   places: where each location sits (the names in LOCATIONS and the Operations legend).
   sites: this week's jobs per location, [name, lat, lng, van]; van = a van is on its way there now. */
const GEO = {
  places: {
    "Broombridge": [53.3720, -6.2978],
    "Pelletstown": [53.3757, -6.3288],
    "Castleknock": [53.3726, -6.3638],
    "Phoenix Park": [53.3652, -6.3318],
    "Luttrellstown": [53.3700, -6.4003],
    "Head office": [53.3712, -6.3960]
  },
  sites: {
    "Broombridge": [
      ["Broombridge ETNS", 53.3724, -6.2972, true]
    ],
    "Pelletstown": [
      ["Pelletstown ETNS", 53.3760, -6.3294, true]
    ],
    "Castleknock": [
      ["Castleknock NS", 53.3741, -6.3620, true],
      ["St Brigid's NS", 53.3684, -6.3702],
      ["Castleknock Educate Together NS", 53.3788, -6.3742, true]
    ],
    "Phoenix Park": [
      ["Phoenix Park Specialist School", 53.3656, -6.3312]
    ],
    "Luttrellstown": [
      ["St Patrick's NS", 53.3736, -6.4061, true]
    ],
    "Head office": []
  }
};

/* Inbox items follow the real InboxItem shape: what happened, why it matters, what I can do. */
const ITEMS = {
  cover:{kind:"Approval", importance:"high", icon:ICONS.approvals, age:"16m",
    title:"Castleknock cover for Wednesday, 14:30 to 16:30",
    why:"Ciarán Doyle is off sick. 42 children expected, 3 staff rostered, and the configured staffing rule says 4.",
    detail:"The Workforce Coordinator ranked three options by availability, qualifications and travel. Jess Okafor is first: free on Wednesday and nine minutes away. A calculated ratio is a guide, not proof of compliance; Gráinne confirms with Jess before anything changes.",
    actionLabel:"Approve cover", secondaryLabel:"See options", group:"Approvals",
    fields:[{k:"Centre",v:"Castleknock"},{k:"Session",v:"Wed 14:30 to 16:30"},{k:"Children expected",v:"42"},{k:"Suggested cover",v:"Jess Okafor"}],
    history:[{when:"Today 08:14",text:"Gráinne Moran recorded Ciarán Doyle's sick leave"},{when:"Today 08:15",text:"Workforce Coordinator recalculated coverage and found three options"}]},
  offer:{kind:"Approval", importance:"high", icon:ICONS.approvals, age:"5h",
    title:"Broombridge place for Saoirse Hayes",
    why:"6 places free from 11 January. Saoirse is first on the list by the configured rules.",
    detail:"Siblings first, then date on list, then days that fit. Saoirse has been waiting since 3 June for Monday to Friday. Approving reserves the place for seven days and prepares the offer email for you to send.",
    actionLabel:"Approve offer", secondaryLabel:"See the ranking", group:"Approvals",
    fields:[{k:"Centre",v:"Broombridge"},{k:"Days",v:"Mon to Fri"},{k:"Start",v:"11 Jan 2027"},{k:"On the list since",v:"3 Jun 2026"}],
    history:[{when:"Fri 09:00",text:"Capacity Planner matched six waiting families to six places"},{when:"Today 09:00",text:"Offer proposal raised for approval"}]},
  welcome:{kind:"Approval", importance:"normal", icon:ICONS.approvals, age:"8h",
    title:"Welcome pack for the Whelan family",
    why:"Ella starts at Castleknock on 4 January. Marta asked what she needs on day one.",
    detail:"Drafted from Ella's record: start date, days, collection from her school, what to pack and Gráinne as her centre manager. No medical details are included in the email.",
    actionLabel:"Approve and send", secondaryLabel:"Edit draft", group:"Approvals",
    fields:[{k:"Child",v:"Ella Whelan"},{k:"Centre",v:"Castleknock"},{k:"Starts",v:"4 Jan 2027"},{k:"Template",v:"TPL-08 Welcome pack"}],
    history:[{when:"11 Dec",text:"Megan Doherty approved Ella's registration"},{when:"Today 06:05",text:"Parent Communications drafted the welcome pack"}]},
  policy:{kind:"Alert", importance:"normal", icon:ICONS.autos, age:"5h",
    title:"23 families have not acknowledged Collection Policy v4",
    why:"Version 4 added the collection password and went out on 1 December.",
    detail:"The Compliance Assistant matched acknowledgements against the current version and drafted one reminder per family from TPL-10. Nothing sends until you approve.",
    actionLabel:"Approve reminders", secondaryLabel:"See the families", group:"Automations",
    fields:[{k:"Policy",v:"POL-02, version 4"},{k:"Sent",v:"1 Dec 2026"},{k:"Not acknowledged",v:"23 families"},{k:"Template",v:"TPL-10 Policy update"}],
    history:[{when:"1 Dec",text:"Collection Policy v4 sent to enrolled families"},{when:"Today 09:00",text:"Compliance Assistant drafted 23 reminders"}]},
  dup:{kind:"Task", importance:"normal", icon:ICONS.work, age:"17h",
    title:"Possible duplicate family from a Jotform application",
    why:"The application uses the same email as an enrolled Luttrellstown family. Surname, phone and house number differ.",
    detail:"Held for review. Pulse never merges records on a name or a shared email alone, so nothing has been merged or overwritten. A person compares the two and decides.",
    actionLabel:"Pass to Megan", secondaryLabel:"Open both records", group:"Work",
    fields:[{k:"Source",v:"Jotform preschool form"},{k:"Match",v:"Same email"},{k:"Differs",v:"Surname, phone, house number"},{k:"Status",v:"Held for review"}],
    history:[{when:"Yesterday 21:06",text:"Jotform application received"},{when:"Yesterday 21:06",text:"Admissions Coordinator held it as a possible duplicate (DUP-01)"}]}
};
const ORDER = ["cover","offer","welcome","policy","dup"];

const ANSWERS = {
  credit:{tool:"core_search", effect:"read",
    text:"Eight families have a balance past due, €16.7k across every balance on the books. Each centre manager has their short list and a friendly reminder drafted. Nothing has been sent.",
    cols:["Centre","Families past due","Oldest"],
    rows:[["Pelletstown","3","38d"],["Castleknock","2","31d"],["Broombridge","2","24d"],["Luttrellstown","1","19d"]],
    actions:[["Review the reminders",1],["Open Fees",0]]},
  jobs:{tool:"core_tasks_find", effect:"read",
    text:"Eleven tasks are open this week and one is due today: recording Monday's missing check-out time at Pelletstown. The rest are on track, led by the Broombridge offers and Castleknock cover.",
    cols:["Task","Centre","Due","Owner"],
    rows:[["Record Monday check-out time","Pelletstown","Today","R. Kavanagh"],["Find cover, Wed 14:30 to 16:30","Castleknock","Wed","G. Moran"],["Prepare January offers","Broombridge","Wed","M. Doherty"]],
    actions:[["Open my tasks",1],["Open Work",0]]},
  chase:{tool:"core_email_draft", effect:"write", confirm:true,
    confirmSummary:"Send one welcome pack email to marta.whelan@example.com for Ella Whelan, starting at Castleknock on 4 January 2027. Demo only: nothing leaves this page.",
    text:"Drafted. Sending is a write tool, so I have not sent it. The proposal is stored with the exact arguments, and confirming replays those rather than anything from your yes.",
    actions:[["Confirm and send",1],["Edit draft",0]]},
  sync:{tool:"core_operations_health", effect:"read",
    text:"Every connection in this demo is simulated and current. SharePoint and Outlook read in the last ten minutes, the website form at 07:42 and Jotform last night. The childcare and payroll systems are still in discovery, so nothing is assumed about them.",
    actions:[["Open integrations",1],["Show the sync log",0]]},
  visits:{tool:"collections_find", effect:"read",
    text:"Today's school collections are planned for all five centres. Staff confirm each child as they are collected; I never mark a child as collected myself.",
    cols:["Centre","Schools","Infants out","Status"],
    rows:[["Castleknock","3","13:20","planned"],["Broombridge","1","13:30","planned"],["Luttrellstown","1","13:40","planned"]],
    actions:[["Open collections",1],["Open centres",0]]},
  lease:{tool:"core_search", effect:"read",
    text:"Renew it. The Castleknock Parish Centre agreement keeps the same hours for 2027 and writes in the new fire assembly point. The parish has signed; it is waiting for you in Signatures.",
    cols:["Castleknock hall","2027"],
    rows:[["Term-time hours","13:00 to 18:30"],["Camp weeks","07:45 to 18:30"],["Notice to end","3 months"]],
    actions:[["Open Signatures",1],["Read the agreement",0]]},
  fallback:{tool:"core_search", effect:"read",
    text:"I can answer that from the School Kids Aloud records you have access to: families, children, centres, staff, policies and fees. I draft and propose, and a person approves anything that leaves Pulse. I never decide on admissions, safeguarding, medication or staff suitability.",
    actions:[["Show me what you can do",0]]}
};
function synthesizeCustomArea(name){
  const trimmed = (name || "").trim();
  if (!trimmed) return null;
  let seed = 0;
  for (let i = 0; i < trimmed.length; i++) seed = (seed * 31 + trimmed.charCodeAt(i)) >>> 0;
  const rnd = (n) => (((seed >>> (n % 24)) ^ (seed << ((n * 7) % 13))) >>> 0) % 997 / 997;
  const low = trimmed.toLowerCase();
  const has = (...words) => words.some(w => low.indexOf(w) > -1);
  const growth = has("expansion","growth","launch","scale","pilot","new site","open","opening","grow");
  const risk = has("risk","issue","delay","problem","complaint","fault","incident","churn","decline");
  const dir = risk ? -1 : (growth ? 1 : (rnd(2) > 0.45 ? 1 : -1));

  let vocab = "generic";
  if (has("scotland","ireland","wales","england","region","dublin","belfast","cork","galway","london","glasgow","edinburgh"))
    vocab = "region";
  else if (has("cost","spend","budget","saving","margin")) vocab = "cost";
  else if (has("staff","hiring","team","recruit","headcount")) vocab = "people";
  else if (has("supplier","stock","inventory","warehouse","fleet")) vocab = "ops";
  else if (has("customer","client","retention","account")) vocab = "customer";

  const V = {
    region:   {labels:["New enquiries","Places filled","Fees","Centre coverage"], unit:"EUR · 30 DAYS"},
    cost:     {labels:["Spend","Cost per child","Savings found","Budget used"], unit:"EUR · 30 DAYS"},
    people:   {labels:["Headcount","Open roles","Time to hire","Retention"], unit:"PEOPLE"},
    ops:      {labels:["Places free","Days to offer","Waiting list","Offers made"], unit:"DAYS"},
    customer: {labels:["Active families","Return rate","Leavers","Satisfaction"], unit:"FAMILIES"},
    generic:  {labels:["Volume","Rate","Cost","Coverage"], unit:"ACTIVITY · 30 DAYS"}
  }[vocab];

  const months = ["Sep","Oct","Nov","Dec","Jan","Feb","Mar","Apr","May","Jun","Jul","Aug"];
  let v0 = 40 + Math.floor(rnd(1) * 220);
  const chart = months.map((m, i) => {
    v0 = Math.max(8, Math.round(v0 * (1 + dir * (0.03 + rnd(i + 3) * 0.07))));
    return [m, v0, String(v0)];
  });
  const metrics = V.labels.map((label, i) => {
    const val = 20 + Math.floor(rnd(i + 5) * 400);
    const pct = 2 + Math.round(rnd(i + 9) * 18);
    const up = dir > 0 ? rnd(i + 12) > 0.25 : rnd(i + 12) > 0.7;
    const bars = [0,1,2,3,4,5,6,7,8].map(k => 0.3 + rnd(i * 3 + k) * 0.7);
    return [label, i === 1 ? pct + "%" : String(val), (up ? "+" : "\u2212") + pct + (i === 1 ? "pt" : "%"), up ? "up" : "down", "vs last month", bars];
  });
  const capName = trimmed.replace(/\b\w/g, c => c.toUpperCase());
  const split = [
    [capName + ", direct", String(Math.round(v0 * 0.5)), "48%", 1],
    ["Existing pipeline", String(Math.round(v0 * 0.3)), "31%", 0],
    ["Everything else", String(Math.round(v0 * 0.2)), "21%", 0]
  ];
  const table = [1,2,3].map(w => [capName + ", week " + w, String(20 + Math.floor(rnd(20 + w) * 200)),
    (dir > 0 ? "+" : "\u2212") + (3 + Math.floor(rnd(23 + w) * 14)) + "%", "Auto-tagged from records mentioning \u201c" + low + "\u201d"]);
  table.push(["Everything else", String(20 + Math.floor(rnd(30) * 200)), "steady", "Baseline"]);
  return {
    id: trimmed, label: capName, color: "var(--accent)", owner: "CUSTOM DASHBOARD",
    description: "Built from \u201c" + trimmed + "\u201d in plain words, out of the records Pulse already reads. Rename it to tighten it up.",
    kind: "columns", chartTitle: capName + " over time", chartUnit: V.unit,
    chart, splitTitle: "Where \u201c" + low + "\u201d shows up", split,
    tableCols: ["Item","Value","Change","Note"], table,
    metrics, legend: [capName, "Pipeline", "Other"]
  };
}

function pickAnswer(q){
  const s = q.toLowerCase();
  if (/visit|site visit|installer/.test(s)) return ANSWERS.visits;
  if (/chase|email|draft|send/.test(s)) return ANSWERS.chase;
  if (/credit|limit|debtor|owe|outstanding/.test(s)) return ANSWERS.credit;
  if (/task|late|overdue|slip|work/.test(s)) return ANSWERS.jobs;
  if (/sync|xero|integration|token|fail|broke|health/.test(s)) return ANSWERS.sync;
  if (/lease|renew/.test(s)) return ANSWERS.lease;
  return ANSWERS.fallback;
}

const ORGS = [
  ["Broombridge","Afterschool and camps","42 of 48 places","6 free","active"],
  ["Pelletstown","Afterschool, Hour Club and camps","84 of 96 places","12 free","active"],
  ["Castleknock","Afterschool and camps","64 of 72 places","8 free","active"],
  ["Phoenix Park","Afterschool and camps","30 of 36 places","6 free","active"],
  ["Luttrellstown","Preschool, afterschool and camps","20 of 24 places","4 free","active"],
  ["Head office","Admissions, people and finance","35 staff","5 centres","active"]
];
const TEAMS = [
  ["Admissions","2 members","Megan Doherty","core:application:decide"],
  ["Centres","27 members","Laura Fitzpatrick","core:session:update"],
  ["People","1 member","Sinéad Keogh","core:employee:update"],
  ["Finance","1 member","Paul Rafferty","core:fee:update"],
  ["Compliance","2 members","Laura Fitzpatrick","core:policy:update"],
  ["Management","2 members","Jade Singh","all core permissions"]
];
const LOCATIONS = [
  ["Broombridge","Cabra, Dublin 7","4 staff","active"],
  ["Pelletstown","Pelletstown, Dublin 15","7 staff","active"],
  ["Castleknock","Castleknock Parish Centre, Dublin 15","6 staff","active"],
  ["Phoenix Park","Phoenix Park Specialist School, Dublin 15","6 staff","active"],
  ["Luttrellstown","64 Luttrellstown Way, Carpenterstown","5 staff","active"],
  ["Head office","Carpenterstown, Dublin 15","4 staff","active"]
];

const AGENT_DEFS = [
  {id:"briefing", name:"Morning briefing", shape:"rim-capsule", tint:"#1f2a10", state:"working", group:true,
   members:["executive","admissions","workforce"], role:"Executive Assistant, Admissions Coordinator and Workforce Coordinator on the same morning",
   when:"08:30", preview:"workforce: castleknock is one short tomorrow.",
   thread:[
     {kind:"stamp", text:"Today 08:20"},
     {kind:"routine", text:"Ran routine", routine:"Morning briefing"},
     {kind:"agent", from:"workforce", text:"ciarán doyle is off sick tomorrow. castleknock has 42 children expected and 3 staff rostered, where the configured rule says 4. jess okafor is free and nine minutes away."},
     {kind:"agent", from:"admissions", text:"one new enquiry at 07:42 for pelletstown, from the january campaign. and a jotform application that looks like a family we already have. i held it; nothing merged."},
     {kind:"agent", from:"executive", text:"so three things need jade today: the castleknock cover, the broombridge offer, and the policy reminders. everything else is covered."},
     {kind:"user", text:"do the cover first"},
     {kind:"agent", from:"workforce", text:"proposal is with you in approvals. once you say yes, gráinne confirms with jess. i won't book anyone myself."},
     {kind:"agent", from:"executive", text:"i'll put the outcome in tomorrow's briefing."}
   ]},
  {id:"executive", name:"Executive Assistant", shape:"crown-pebble", tint:"#241b2e", state:"complete", role:"Daily briefings, cross-centre summaries and turning questions into actions with owners",
   when:"08:30", preview:"three things need you today.",
   thread:[
     {kind:"stamp", text:"Today 08:30"},
     {kind:"routine", text:"Ran routine", routine:"Morning briefing"},
     {kind:"agent", text:"morning briefing:", lines:[
       {k:"Centres", v:"Castleknock one short tomorrow · cover found"},
       {k:"Admissions", v:"6 Broombridge places · Hayes family first"},
       {k:"Policies", v:"23 families yet to acknowledge Collection v4"}]},
     {kind:"agent", text:"three things need you today. everything else is covered, and every collection was confirmed yesterday."},
     {kind:"user", text:"put the christmas camp review on thursday"},
     {kind:"agent", text:"done. it's in your calendar for thursday at 14:00 with laura."}
   ]},
  {id:"admissions", name:"Admissions Coordinator", shape:"executive-capsule", tint:"#1b2430", state:"working", role:"Enquiry triage, follow-up drafts and registration progress",
   when:"07:43", preview:"gallagher enquiry captured. reply drafted.",
   thread:[
     {kind:"stamp", text:"Today 07:43"},
     {kind:"agent", text:"new enquiry from niamh gallagher for oisín, pelletstown afterschool, monday to thursday from january. it came from the january places campaign."},
     {kind:"agent", text:"i've drafted the acknowledgement. every field from the form is on the record, so the family won't type it again. it waits for megan's yes."},
     {kind:"user", text:"anything else overnight"},
     {kind:"agent", text:"a jotform preschool application shares an email with an enrolled luttrellstown family. different surname spelling, phone and house number. i held it for review and merged nothing."}
   ]},
  {id:"capacity", name:"Capacity Planner", shape:"control-cube", tint:"#10282a", state:"waiting", role:"Session availability, waiting-list matching and occupancy forecasts",
   when:"09:00", preview:"six broombridge places ranked. waiting on you.",
   thread:[
     {kind:"stamp", text:"Today 09:00"},
     {kind:"routine", text:"Ran routine", routine:"Waiting list match"},
     {kind:"agent", text:"six places open at broombridge from 11 january. i ranked the six waiting families by the configured rules: siblings first, then date on list, then days that fit."},
     {kind:"agent", text:"the hayes family is first. saoirse, monday to friday, on the list since 3 june. the offer is ready, and it waits for your approval."}
   ]},
  {id:"parentcomms", name:"Parent Communications", shape:"low-dome", tint:"#2b1b1e", state:"waiting", role:"Welcome packs, reminders and communication drafts",
   when:"06:05", preview:"whelan welcome pack drafted. nothing sent.",
   thread:[
     {kind:"stamp", text:"Today 06:05"},
     {kind:"agent", text:"ella whelan starts at castleknock on 4 january. i drafted her welcome pack from her record: days, collection from her school, what to pack, and gráinne as her centre manager."},
     {kind:"agent", text:"no medical details in the email. it waits for your yes."}
   ]},
  {id:"workforce", name:"Workforce Coordinator", shape:"shield", tint:"#2a2118", state:"waiting", role:"Rota exceptions, available cover and HR reminders",
   when:"08:15", preview:"castleknock cover: three options found.",
   thread:[
     {kind:"stamp", text:"Today 08:15"},
     {kind:"agent", text:"gráinne recorded ciarán doyle off sick tomorrow. castleknock 14:30 to 16:30 has 42 children and 3 staff; the configured rule says 4."},
     {kind:"agent", text:"three cover options. jess okafor is first: free tomorrow, relief on mondays, wednesdays and thursdays, nine minutes away. a calculated ratio is a guide, not proof of compliance, so gráinne confirms before anything changes."}
   ]},
  {id:"compliance", name:"Compliance Assistant", shape:"precision-brow", tint:"#16241f", state:"waiting", role:"Missing documentation, expiry dates and evidence organisation",
   when:"09:00", preview:"23 families yet to acknowledge collection v4.",
   thread:[
     {kind:"stamp", text:"Today 09:00"},
     {kind:"routine", text:"Ran routine", routine:"Policy reminders"},
     {kind:"agent", text:"collection policy v4 went out on 1 december. 23 enrolled families haven't acknowledged it. i drafted one reminder each from the policy update template."},
     {kind:"agent", text:"also coming up: gráinne moran's first aid renewal in january and zofia nowak's garda vetting renewal. sinéad has both."}
   ]},
  {id:"marketing", name:"Marketing Assistant", shape:"wide-eyed", tint:"#191c1f", state:"working", role:"Campaign preparation, audience selection and attribution",
   when:"Mon", preview:"summer camps audience built from consent only.",
   thread:[
     {kind:"stamp", text:"Monday 11:20"},
     {kind:"agent", text:"summer camps 2027 audience is built from families with marketing consent only. i've listed who was left out and why."},
     {kind:"agent", text:"the january places campaign brought in five enquiries this week. the gallagher enquiry this morning is one of them."}
   ]}
];

const KPI_DEFS = {
  revenue:{label:"Places filled", value:"240 of 276", delta:"87%", dir:"up", hint:"five centres", hero:true},
  cash:{label:"Open enquiries", value:"48", delta:"+5", dir:"up", hint:"this week"},
  overdue:{label:"Waiting list", value:"32", delta:"6 match Broombridge", dir:"up", hint:"families"},
  margin:{label:"Outstanding registrations", value:"12", delta:"−3", dir:"up", hint:"packs not yet complete"},
  jobs:{label:"Staff", value:"35", delta:"1 off sick Wed", dir:"down", hint:"including relief"},
  nps:{label:"Families", value:"192", delta:"+4", dir:"up", hint:"enrolled households"},
  pipeline:{label:"Policy acknowledgements", value:"23 to go", delta:"Collection v4", dir:"down", hint:"families"},
  utilisation:{label:"Christmas camp places", value:"36", delta:"per centre", dir:"up", hint:"21 to 23 Dec"}
};

const ASPECT_DEFS = [
  {id:"executive", label:"Executive", color:"var(--accent)", owner:"JADE SINGH", description:"Places, people and money across all five centres, and what needs a decision.",
   kind:"columns", chartTitle:"Places filled by month", chartUnit:"PLACES",
   chart:[["Jan",226,"226"],["Feb",229,"229"],["Mar",231,"231"],["Apr",230,"230"],["May",233,"233"],["Jun",218,"218"],["Jul",204,"204"],["Aug",212,"212"],["Sep",232,"232"],["Oct",236,"236"],["Nov",238,"238"],["Dec",240,"240"]],
   splitTitle:"Where the children are",
   split:[["Pelletstown","84","35%",1],["Castleknock","64","27%",0],["Broombridge","42","18%",0],["Phoenix Park","30","12%",0],["Luttrellstown","20","8%",0]],
   tableCols:["Centre","Filled","Free","Manager"],
   table:[["Pelletstown","84 of 96","12","Róisín Kavanagh"],["Castleknock","64 of 72","8","Gráinne Moran"],["Broombridge","42 of 48","6","Aoibhinn Walsh"],["Phoenix Park","30 of 36","6","Fiona Dunleavy"],["Luttrellstown","20 of 24","4","Deirdre Costello"]],
   metrics:[["Places filled","240 of 276","87%","up","five centres",[.7,.72,.74,.73,.76,.7,.66,.68,.84]],
     ["Open enquiries","48","+5","up","this week",[.4,.44,.46,.5,.52,.58,.6,.66,.72]],
     ["Waiting list","32","6 match","up","families",[.6,.62,.64,.62,.66,.68,.7,.7,.72]],
     ["Staff","35","1 off sick","down","including relief",[.8,.8,.82,.82,.8,.82,.84,.84,.8]]]},
  {id:"admissions", label:"Admissions", color:"#17b8a8", owner:"MEGAN DOHERTY", description:"Enquiry to first day: where families are and how long each step takes.",
   kind:"funnel", funnel:[["Enquiries","66","",66],["Waiting list","32","48% of enquiries",32],["Offered","19","59% of the list",19],["Registered","13","68% of offers",13]], chartTitle:"Enquiry to registration", chartUnit:"FAMILIES",
   chart:[["Jan",8,"8"],["Feb",5,"5"],["Mar",6,"6"],["Apr",9,"9"],["May",12,"12"],["Jun",10,"10"],["Jul",4,"4"],["Aug",7,"7"],["Sep",11,"11"],["Oct",6,"6"],["Nov",7,"7"],["Dec",9,"9"]],
   splitTitle:"Where enquiries came from",
   split:[["Website form","31","47%",1],["Email","14","21%",0],["Jotform","11","17%",0],["Phone","10","15%",0]],
   tableCols:["Family","Centre","Stage","Next step"],
   table:[["Hayes","Broombridge","Waiting list","Offer for approval"],["Gallagher","Pelletstown","New enquiry","Acknowledgement drafted"],["Whelan","Castleknock","Enrolled","Welcome pack"],["Brennan","Luttrellstown","Enrolled","Christmas camp booking"]],
   metrics:[["Open enquiries","48","+5","up","this week",[.4,.44,.46,.5,.52,.58,.6,.66,.72]],
     ["Waiting list","32","+2","up","families",[.6,.62,.64,.62,.66,.68,.7,.7,.72]],
     ["Registrations open","12","−3","up","not complete",[.7,.66,.64,.6,.58,.54,.5,.48,.44]],
     ["Days to first reply","0.4","−0.6","up","average",[.8,.74,.7,.62,.56,.5,.44,.4,.36]]]},
  {id:"centre", label:"Centre operations", color:"#f58a2e", owner:"LAURA FITZPATRICK", description:"Today in each centre: children expected, staff on, collections and cover.",
   kind:"stacked", legend:["Broombridge","Pelletstown","Castleknock","Phoenix Park","Luttrellstown"],
   stacked:[["Jan",[40,79,60,28,19]],["Feb",[40,80,61,28,20]],["Mar",[41,81,61,28,20]],["Apr",[41,80,61,28,20]],["May",[41,82,62,28,20]],["Jun",[38,76,58,26,20]],["Jul",[36,70,54,24,20]],["Aug",[37,72,56,27,20]],["Sep",[41,82,62,29,18]],["Oct",[42,83,63,29,19]],["Nov",[42,84,63,30,19]],["Dec",[42,84,64,30,20]]],
   chartTitle:"Children by centre", chartUnit:"CHILDREN",
   chart:[["Jan",226,"226"],["Feb",229,"229"],["Mar",231,"231"],["Apr",230,"230"],["May",233,"233"],["Jun",218,"218"],["Jul",204,"204"],["Aug",212,"212"],["Sep",232,"232"],["Oct",236,"236"],["Nov",238,"238"],["Dec",240,"240"]],
   splitTitle:"Today's collections",
   split:[["Confirmed by staff","7","100%",1],["Still to collect","0","0%",0]],
   tableCols:["Centre","Expected today","Staff on","Schools"],
   table:[["Pelletstown","78","7","1"],["Castleknock","58","6","3"],["Broombridge","40","4","1"],["Phoenix Park","28","6","1"],["Luttrellstown","18","5","1"]],
   metrics:[["Children today","222","+4","up","expected",[.6,.62,.64,.66,.64,.68,.7,.72,.74]],
     ["Collections confirmed","7 of 7","yesterday","up","by staff",[.9,.9,.9,.9,.9,.9,.9,.9,.9]],
     ["Check-outs recorded","99.6%","1 to add","up","this week",[.9,.92,.94,.94,.96,.96,.98,.98,.99]],
     ["Sessions short","1","Castleknock Wed","down","cover found",[.2,.2,.2,.2,.2,.2,.2,.2,.4]]]},
  {id:"workforce", label:"Workforce", color:"#10a878", owner:"SINÉAD KEOGH", description:"Rotas, leave, vetting and training against what each centre needs.",
   kind:"rows", rows:[["Castleknock","6 staff",6],["Pelletstown","7 staff",7],["Phoenix Park","6 staff",6],["Luttrellstown","5 staff",5],["Broombridge","4 staff",4],["Head office","4 staff",4],["Relief","3 staff",3]], chartTitle:"Staff by centre", chartUnit:"STAFF",
   chart:[["Jan",31,"31"],["Feb",31,"31"],["Mar",32,"32"],["Apr",32,"32"],["May",33,"33"],["Jun",33,"33"],["Jul",34,"34"],["Aug",34,"34"],["Sep",35,"35"],["Oct",35,"35"],["Nov",35,"35"],["Dec",35,"35"]],
   splitTitle:"By role",
   split:[["Practitioners","24","69%",1],["Centre managers","5","14%",0],["Head office","4","11%",0],["Relief","3","9%",0]],
   tableCols:["Person","Renewal","Due","Owner"],
   table:[["Zofia Nowak","Garda vetting","28 Dec","Sinéad Keogh"],["Gráinne Moran","First aid","30 Dec","Sinéad Keogh"],["Ciarán Doyle","Sick leave","Wed","Gráinne Moran"],["LV-02","Annual leave","21 to 23 Dec","Sinéad Keogh"]],
   metrics:[["Staff","35","+1","up","including relief",[.8,.8,.82,.82,.84,.84,.86,.86,.88]],
     ["Timesheets filed","31 of 35","due Fri","up","this week",[.5,.6,.66,.7,.74,.78,.8,.84,.88]],
     ["Renewals due","2","next 30 days","up","vetting and first aid",[.4,.4,.36,.4,.44,.4,.36,.4,.4]],
     ["Cover found","3 options","Castleknock","up","for Wed",[.4,.5,.5,.6,.6,.7,.7,.8,.9]]]},
  {id:"commercial", label:"Commercial", color:"#d9a514", owner:"PAUL RAFFERTY", description:"Fees, funding, outstanding balances and campaign returns.",
   kind:"area", chartTitle:"Fees collected by month", chartUnit:"EUR",
   chart:[["Jan",128,"€0k"],["Feb",131,"€0k"],["Mar",134,"€0k"],["Apr",129,"€0k"],["May",136,"€0k"],["Jun",118,"€0k"],["Jul",96,"€0k"],["Aug",102,"€0k"],["Sep",132,"€0k"],["Oct",137,"€0k"],["Nov",99,"€0k"],["Dec",82,"€0k"]],
   splitTitle:"Balances by age",
   split:[["Under 30 days","€11.2k","67%",1],["31 to 60 days","€4.1k","25%",0],["Over 60 days","€1.4k","8%",0]],
   tableCols:["Campaign","Status","Enquiries","Owner"],
   table:[["January places","live","14","Megan Doherty"],["Summer Camps 2027","scheduled 12 Jan","0","Laura Fitzpatrick"],["Preschool applications 2027/28","live","9","Deirdre Costello"],["September afterschool intake","live","22","Megan Doherty"]],
   metrics:[["Billed in November","€140,485","on schedule","up","all centres",[.5,.56,.5,.62,.58,.68,.66,.74,.8]],
     ["Collected in December","€82,424","so far","up","to the 15th",[.42,.48,.5,.56,.58,.62,.66,.7,.74]],
     ["Families past due","8","−2","up","centre managers have it",[.7,.66,.62,.6,.58,.54,.5,.48,.44]],
     ["Funded children","72","NCS and ECCE","up","records",[.6,.62,.64,.66,.66,.68,.7,.7,.72]]]},
  {id:"compliance", label:"Compliance", color:"#d96aae", owner:"LAURA FITZPATRICK", description:"Policies, acknowledgements, training expiry and incident follow-up.",
   kind:"dots", target:10, targetLabel:"Goal: 10 or fewer outstanding acknowledgements", chartTitle:"Outstanding acknowledgements", chartUnit:"FAMILIES",
   chart:[["Jan",6,"6"],["Feb",4,"4"],["Mar",3,"3"],["Apr",5,"5"],["May",4,"4"],["Jun",2,"2"],["Jul",3,"3"],["Aug",8,"8"],["Sep",12,"12"],["Oct",7,"7"],["Nov",5,"5"],["Dec",23,"23"]],
   splitTitle:"By policy",
   split:[["Collection Policy v4","23","100%",1]],
   tableCols:["Item","Due","Owner","State"],
   table:[["Collection Policy v4 reminders","This week","Laura Fitzpatrick","drafted"],["Garda vetting: Zofia Nowak","28 Dec","Sinéad Keogh","in progress"],["First aid: Gráinne Moran","30 Dec","Sinéad Keogh","booked"],["INC-119 follow-up call","Wed","Gráinne Moran","planned"]],
   metrics:[["Acknowledgements due","23","Collection v4","down","families",[.2,.2,.24,.2,.3,.4,.5,.7,.9]],
     ["Policies current","12 of 12","reviewed","up","this year",[.9,.9,.9,.9,.9,.9,.9,.9,.9]],
     ["Renewals due","2","next 30 days","up","staff",[.4,.4,.36,.4,.44,.4,.36,.4,.4]],
     ["Incident follow-ups","1","INC-119","up","open",[.3,.3,.2,.3,.2,.2,.3,.2,.2]]]}
];

/* Metrics: what each area's day-by-day activity grid counts, and about how many a
   day, keyed by ASPECT_DEFS id. A new area without an entry counts "records". */
const ASPECT_ACTIVITY = {
  executive:{grid:"Children in", unit:"children", week:"Children by weekday", rate:222},
  admissions:{grid:"Enquiries", unit:"enquiries", week:"Enquiries by weekday", rate:2.2},
  centre:{grid:"Collections confirmed", unit:"collections", week:"Collections by weekday", rate:7},
  workforce:{grid:"Shifts worked", unit:"shifts", week:"Shifts by weekday", rate:31},
  commercial:{grid:"Payments received", unit:"payments", week:"Payments by weekday", rate:9},
  compliance:{grid:"Acknowledgements", unit:"acknowledgements", week:"Acknowledgements by weekday", rate:3}
};

/* Add dashboard: one-tap ideas, named the way the owner talks. Each becomes a live dashboard
   built by synthesizeCustomArea. Re-skin per client. */
const DASHBOARD_IDEAS = ["Summer Camps 2027", "Preschool intake", "Late collections", "Funding claims", "Christmas camp"];

const FILTER_GROUPS = [
  {title:"AREA", items:["Executive","Admissions","Centre operations","Workforce","Commercial","Compliance"]},
  {title:"SPINE", items:["Centre","Team","Person","Family","Module"]},
  {title:"TIME", items:["This week","This month","This term","Year to date"]}
];

const OPS_DEFS = [
  {id:"o1", name:"Weekly centres report", kind:"report", owner:"Executive Assistant", ownerKind:"agent", initials:"EA",
   trigger:"Mon, 08:00", triggerKind:"schedule", next:"Mon 08:00", last:"Sent to 5 people", status:"healthy", rate:98, on:true,
   what:"Pulls last week's places, enquiries, staffing and fees for all five centres and writes one page for Monday's managers' call.",
   why:"The call used to start with each manager reading out their own numbers.",
   saved:"5 hours a month",
   steps:[["Trigger","Every Monday at 08:00"],["Find","Last week's numbers for every centre"],["Check","Flag anything that moved more than 10%"],["Draft","Write the one-page summary"],["Send","Email the centre managers"],["Update","File the report against the week"]],
   runs:[["Mon 08:00","1m 06s","ok","5 recipients","€0.04"],["Mon 7 Dec 08:00","1m 02s","ok","5 recipients","€0.04"],["Mon 30 Nov 08:00","58s","ok","5 recipients","€0.03"]]},
  {id:"o2", name:"Offers from the waiting list", kind:"automation", owner:"Capacity Planner", ownerKind:"agent", initials:"CP",
   trigger:"A place becomes available", triggerKind:"event", next:"Event-based", last:"6 ranked for Broombridge", status:"approval", rate:100, on:true,
   what:"When a place opens, ranks waiting families by the configured rules and prepares an offer. Staff approve every offer.",
   why:"Free places sat for weeks while the list was checked by hand.",
   saved:"8 hours a month",
   steps:[["Trigger","A session place becomes available"],["Find","Waiting families for that centre and those days"],["Check","Siblings first, then date on list"],["Draft","Prepare the offer email"],["Approval","A manager approves the offer","gate"],["Update","Hold the place for seven days"]],
   runs:[["Today 09:00","38s","ok","6 ranked","€0.02"],["Thu 3 Dec 10:12","31s","ok","2 ranked","€0.02"],["Mon 23 Nov 14:40","29s","ok","1 ranked","€0.01"]]},
  {id:"o3", name:"New enquiry follow-up", kind:"automation", owner:"Admissions Coordinator", ownerKind:"agent", initials:"AC",
   trigger:"New enquiry received", triggerKind:"event", next:"Event-based", last:"1 captured today", status:"healthy", rate:100, on:true,
   what:"Captures a new enquiry from the website form, Jotform, email or phone, checks for duplicates and drafts the acknowledgement.",
   why:"Enquiries arriving in the evening waited until someone opened the inbox.",
   saved:"12 hours a month",
   steps:[["Trigger","A new enquiry arrives"],["Find","Match against existing families"],["Check","Hold possible duplicates for a person"],["Draft","Write the acknowledgement"],["Approval","Admissions approves the reply","gate"],["Update","Add the application to the list"]],
   runs:[["Today 07:43","6s","ok","1 enquiry","€0.01"],["Yesterday 21:06","7s","ok","1 held for review","€0.01"],["Yesterday 16:20","6s","ok","1 enquiry","€0.01"]]},
  {id:"o4", name:"Training and vetting renewals", kind:"routine", owner:"Compliance Assistant", ownerKind:"agent", initials:"CA",
   trigger:"60 days before expiry", triggerKind:"event", next:"Tomorrow", last:"2 coming up", status:"healthy", rate:100, on:true,
   what:"Watches first aid, safeguarding training and Garda vetting dates and gives sixty days' notice to HR before one lapses.",
   why:"Renewals were tracked in a spreadsheet only one person opened.",
   saved:"3 hours a month",
   steps:[["Trigger","60 days before a certificate expires"],["Find","The person and their centre"],["Check","Is a renewal already booked?"],["Send","Notify HR and the centre manager"],["Update","Create the renewal task"]],
   runs:[["Today 06:00","3s","ok","0 new","€0.00"],["Yesterday 06:00","4s","ok","1 notified","€0.01"],["Mon 06:00","4s","ok","0 new","€0.00"]]},
  {id:"o5", name:"Morning briefing", kind:"routine", owner:"Executive Assistant", ownerKind:"agent", initials:"EA",
   trigger:"Weekdays, 08:20", triggerKind:"schedule", next:"Tomorrow", last:"Delivered 08:30", status:"healthy", rate:100, on:true,
   what:"Reads every centre overnight and tells Jade the few things that need her.",
   why:"Jade was opening six screens and the hello mailbox before the first call.",
   saved:"9 hours a month",
   steps:[["Trigger","Every weekday at 08:20"],["Find","Overnight changes across centres, admissions, staff and fees"],["Check","Drop anything already handled"],["Draft","Write the briefing"],["Send","Post to Home"]],
   runs:[["Today 08:20","22s","ok","1 briefing","€0.02"],["Yesterday 08:20","19s","ok","1 briefing","€0.02"],["Fri 08:20","24s","ok","1 briefing","€0.02"]]},
  {id:"o6", name:"Daily attendance check", kind:"task", owner:"Workforce Coordinator", ownerKind:"agent", initials:"WC",
   trigger:"Weekdays, 13:00", triggerKind:"schedule", next:"Today 13:00", last:"1 check-out to record", status:"healthy", rate:100, on:true,
   what:"Checks yesterday's registers for any missing check-in or check-out time and gives the centre manager a task to record it.",
   why:"Gaps in the register were only found at the end of the month.",
   saved:"4 hours a month",
   steps:[["Trigger","Every weekday at 13:00"],["Find","Register entries with no time recorded"],["Check","Already recorded since?"],["Update","Create a task for the centre manager"]],
   runs:[["Today 13:00","9s","ok","1 to record","€0.01"],["Yesterday 13:00","8s","ok","0 to record","€0.00"]]},
  {id:"o7", name:"Policy reminders", kind:"automation", owner:"Compliance Assistant", ownerKind:"agent", initials:"CA",
   trigger:"Weekdays, 09:00", triggerKind:"schedule", next:"Tomorrow", last:"23 drafted", status:"approval", rate:100, on:true,
   what:"Matches acknowledgements to the current version of each policy and drafts reminders for anyone outstanding. Nothing sends without approval.",
   why:"A new policy version reached families, but nobody could say who had read it.",
   saved:"6 hours a month",
   steps:[["Trigger","Every weekday at 09:00"],["Find","Families and staff without the current acknowledgement"],["Draft","One reminder each"],["Approval","Operations approves","gate"],["Send","Email from the hello mailbox"]],
   runs:[["Today 09:00","14s","ok","23 drafted","€0.02"],["Yesterday 09:00","12s","ok","0 new","€0.00"]]},
  {id:"o8", name:"Absence to cover", kind:"routine", owner:"Workforce Coordinator", ownerKind:"agent", initials:"WC",
   trigger:"A staff absence is recorded", triggerKind:"event", next:"Event-based", last:"3 options for Castleknock", status:"healthy", rate:100, on:true,
   what:"Recalculates the session against the configured staffing rule and ranks cover by availability, qualifications and travel. A manager confirms.",
   why:"Cover was found by ringing round at lunchtime.",
   saved:"5 hours a month",
   steps:[["Trigger","An absence is recorded"],["Find","Affected sessions this week"],["Check","Staff against the configured rule"],["Draft","Rank cover options"],["Approval","Centre manager confirms","gate"]],
   runs:[["Today 08:15","11s","ok","3 options","€0.01"],["Thu 3 Dec 07:58","10s","ok","2 options","€0.01"]]},
  {id:"o9", name:"Timesheet reminder", kind:"task", owner:"HR and Payroll", ownerKind:"person", initials:"SK",
   trigger:"Fri, 15:00", triggerKind:"schedule", next:"Fri 15:00", last:"31 of 35 filed", status:"healthy", rate:100, on:true,
   what:"Reminds anyone who has not filed hours, then gives Sinéad the list still to come.",
   why:"Payroll was chasing the same people every Friday.",
   saved:"3 hours a month",
   steps:[["Trigger","Every Friday at 15:00"],["Find","Staff with no hours filed"],["Send","Remind each person"],["Approval","Sinéad signs off the week","gate"]],
   runs:[["Fri 15:00","12s","ok","35 of 35","€0.01"],["Fri 4 Dec 15:00","11s","ok","35 of 35","€0.01"]]},
  {id:"o10", name:"Welcome pack before a start date", kind:"automation", owner:"Parent Communications", ownerKind:"agent", initials:"PC",
   trigger:"14 days before a start", triggerKind:"event", next:"Event-based", last:"Whelan pack drafted", status:"healthy", rate:100, on:true,
   what:"Drafts the welcome pack from the child's record: days, collection, what to pack and who to ask. No medical details in the email.",
   why:"Parents were emailing the week before to ask the same questions.",
   saved:"4 hours a month",
   steps:[["Trigger","14 days before a child starts"],["Find","The enrolment and centre details"],["Draft","Write the welcome pack"],["Approval","Admissions approves","gate"],["Send","Email the family"]],
   runs:[["Today 06:05","9s","ok","1 drafted","€0.01"],["Mon 30 Nov 06:05","8s","ok","2 drafted","€0.01"]]},
  {id:"o11", name:"Monthly fees statements", kind:"report", owner:"Finance", ownerKind:"person", initials:"PR",
   trigger:"1st, 07:00", triggerKind:"schedule", next:"1 Jan 07:00", last:"Delivered 1 Dec", status:"healthy", rate:100, on:true,
   what:"Prepares each family's statement with fees, subsidies and payments, for Paul to check before they go out.",
   why:"Statements took two days of copying between spreadsheets.",
   saved:"14 hours a month",
   steps:[["Trigger","First of the month at 07:00"],["Find","Fees, NCS subsidies and payments"],["Check","Match payments to statements"],["Approval","Paul checks the run","gate"],["Send","Email the statements"]],
   runs:[["1 Dec 07:00","3m 12s","ok","192 statements","€0.08"],["1 Nov 07:00","3m 05s","ok","188 statements","€0.08"]]}
];

const OPS_FILTERS = [
  ["all","All"], ["routine","Agent routines"], ["automation","Automations"],
  ["report","Scheduled reports"], ["task","Recurring tasks"], ["approval","Needs approval"]
];

const WORK_SECTIONS = [
  {id:"tasks", label:"Tasks", blurb:"Everything assigned to you or your team, in one permission-filtered list.",
   views:["All tasks","Due tasks","Review","Done"], filters:["Due date","Any status","Anyone","Any due date"]},
  {id:"canvas", label:"Canvas", blurb:"Pages, sheets, trackers and files in one place, filed by client and team.",
   views:[], filters:[]},
  {id:"signatures", label:"Signatures", blurb:"Send a PDF, place the fields, and watch it come back signed.",
   views:[], filters:[]},
  {id:"schedules", label:"Calendar", blurb:"Meetings, agent routines and time blocked for tasks, beside the list of what is next.",
   views:[], filters:[]},
  {id:"automations", label:"Automations", blurb:"Triggers, conditions, actions and approval steps, with every run recorded.",
   views:[], filters:[]},
  {id:"workflows", label:"Workflows", blurb:"The connected journeys from enquiry to first day, and where each family is in them.",
   views:[], filters:[]}
];

const WORK_TASKS = [
  {id:"w1", title:"Prepare Broombridge January offers", status:"In progress", priority:"High", who:"MD",
   due:"Due today", late:false, client:"Broombridge", day:"Today", mins:"30 mins", view:"Due tasks"},
  {id:"w2", title:"Find cover for Castleknock, Wed 14:30 to 16:30", status:"In progress", priority:"High", who:"GM",
   due:"Due today", late:false, client:"Castleknock", day:"Today", mins:"15 mins", view:"Due tasks"},
  {id:"w3", title:"Welcome pack for Ella Whelan", status:"Review", priority:"Medium", who:"MD",
   due:"Fri", late:false, client:"Whelan family", day:"Fri", mins:"10 mins", view:"Review"},
  {id:"w4", title:"Remind 23 families about Collection Policy v4", status:"Review", priority:"Medium", who:"LF",
   due:"Fri", late:false, client:"Head office", day:"Fri", mins:"15 mins", view:"Review"},
  {id:"w5", title:"Review duplicate family records (2)", status:"Not started", priority:"Medium", who:"MD",
   due:"Thursday", late:false, client:"Luttrellstown", day:"Thu", mins:"20 mins", view:"All tasks"},
  {id:"w6", title:"Record Monday check-out time at Pelletstown", status:"Not started", priority:"Medium", who:"RK",
   due:"Due today", late:false, client:"Pelletstown", day:"Today", mins:"5 mins", view:"Due tasks"},
  {id:"w7", title:"Garda vetting renewal: Zofia Nowak", status:"In progress", priority:"Medium", who:"SK",
   due:"28 Dec", late:false, client:"Head office", day:"Any day", mins:"20 mins", view:"All tasks"},
  {id:"w8", title:"Reconcile NCS claims for November", status:"In progress", priority:"Medium", who:"PR",
   due:"Sat", late:false, client:"Head office", day:"Any day", mins:"2 hours", view:"All tasks"},
  {id:"w9", title:"Christmas camp register check, Luttrellstown", status:"Done", priority:"Medium", who:"DC",
   due:"Done Monday", late:false, client:"Luttrellstown", day:"Mon", mins:"30 mins", view:"Done", done:true}
];

const WORKFLOWS = [
  {name:"New website enquiry", state:"live", trigger:"event · enquiry.received",
   actions:[["applications.create","write"],["email.draft","write"]], lastRun:"Today 07:43",
   result:"ok", resultKind:"ok", runSummary:"14 ok",
   runs:["ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok"]},
  {name:"Place becomes available", state:"live", trigger:"event · session.place.available",
   actions:[["waitlist.rank","read"],["approvals.create","write"]], lastRun:"Today 09:00",
   result:"ok", resultKind:"ok", runSummary:"6 ok",
   runs:["idle","idle","ok","idle","idle","ok","idle","ok","idle","idle","ok","idle","ok","ok"]},
  {name:"Employee absence", state:"live", trigger:"event · absence.recorded",
   actions:[["shifts.recalculate","read"],["notify.inbox","write"]], lastRun:"Today 08:15",
   result:"ok", resultKind:"ok", runSummary:"5 ok",
   runs:["idle","ok","idle","idle","ok","idle","idle","ok","idle","idle","ok","idle","idle","ok"]},
  {name:"Policy updated", state:"live", trigger:"schedule · weekdays 09:00",
   actions:[["acknowledgements.find","read"],["email.draft","write"]], lastRun:"Today 09:00",
   result:"ok", resultKind:"ok", runSummary:"14 ok",
   runs:["ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok","ok"]}
];

const SCHEDULES = [
  {id:"s1", name:"Morning briefing", cadence:"Every weekday · 08:20", next:"Tomorrow 08:20", owner:"Executive Assistant", on:true, day:1},
  {id:"s2", name:"Policy reminders", cadence:"Weekdays · 09:00", next:"Tomorrow 09:00", owner:"Compliance Assistant", on:true, day:1},
  {id:"s3", name:"Daily attendance check", cadence:"Weekdays · 13:00", next:"Today 13:00", owner:"Workforce Coordinator", on:true, day:0},
  {id:"s4", name:"Waiting list match", cadence:"Weekdays · 08:00", next:"Tomorrow 08:00", owner:"Capacity Planner", on:true, day:1},
  {id:"s5", name:"Monthly fees statements", cadence:"1st of the month · 07:00", next:"1 Jan 07:00", owner:"Finance", on:true, day:4}
];

const WIDGET_DEFS = [["brief","Morning brief"],["inbox","Agents"],["work","My work"],["activity","Activity"],["kpi","Today's numbers"],["visits","Today's collections"]];
const WORK_WIDGETS = [
  {id:"queue", label:"My queue", value:"9", hint:"assigned to you", icon:"work", queue:"mine"},
  {id:"late", label:"Due today", value:"3", hint:"offers, cover and a register", icon:"health", queue:"overdue"},
  {id:"unassigned", label:"Unassigned", value:"0", hint:"every task has an owner", icon:"teams", queue:"unassigned"},
  {id:"week", label:"Next 7 days", value:"6", hint:"due this week", icon:"visits", queue:"upcoming"}
];
const PERSONALITIES = ["Straight-talking","Warm","Formal","Dry"];
const ANSWER_STYLES = ["Short answers","Show the working","Ask before acting"];
/* Every context source and every registered tool the agent could be granted:
   the builder shows the whole catalogue, grouped, rather than a sample. */
const CONTEXT_DEFS = [
  ["Organisations","records","Families, centres and schools"],
  ["People","records","Guardians, children and staff"],
  ["Files","records","Policies, forms and rotas"],
  ["Tasks","work","Queues, owners, due dates"],
  ["Collections","work","Schools, collection groups and times"],
  ["Approvals","work","Offers, cover and messages waiting on a yes"],
  ["Invoices","money","Monthly fees and statements"],
  ["Funding","money","NCS and ECCE records"],
  ["Payments","money","Direct debits and card payments"],
  ["Activity log","system","Every event, agent and human"],
  ["Modules","system","What this business has installed"],
  ["Insights","system","Saved metrics and trends"]
];
const CONTEXT_SOURCES = CONTEXT_DEFS.map(c => c[0]);
const SKILL_DEFS = [
  ["Search records","read"],["Summarise activity","read"],["Read fees","read"],
  ["Read rotas","read"],["Check permissions","read"],
  ["Draft email","write"],["Create task","write"],["Update record","write"],
  ["Propose cover","write"],["Raise approval","write"],
  ["Send email","external"],["Save to SharePoint","external"]
];
/* The two questions the agent asks back once it knows the job. */
const TRAIN_PHASES = [
  ["Reading the whole ontology", "3,140 records"],
  ["Learning how this business words things", "organisation → family"],
  ["Reading the policies and handbook", "12 policies"],
  ["Writing its own system prompt", "1,180 tokens"]
];
const BRIEF_QUESTIONS = [
  {title:"What should it cover?", sub:"Pick as many as you like. We can refine it later.",
   options:[["Calendar","Meetings and what is coming up"],["Email","The hello mailbox and anything to answer"],
            ["Centres","Children, staff and collections"],["Fees","Payments, balances and funding"],
            ["Something else","Tell me in the next message"]]},
  {title:"When should it land?", sub:"One is enough to start.",
   options:[["Every morning 08:30","Before the managers' calls"],["Weekdays 08:00","Monday to Friday only"],
            ["Only when something changes","Event-driven, no noise"],["On demand","When you ask for it"]]}
];
/* The words under a name, keyed to the same state the face lights with. */
const STATE_LABELS = {working:"working", thinking:"thinking", waiting:"waiting on you",
  complete:"up to date", attention:"needs you", idle:"idle"};

/* Every agent is a ball with two eyes (components/AgentFace.tsx); this picks its eyes.
   The ids are the ones agents already store, from when they named an outline. */
const FACE_SHAPES = [
  ["crown-pebble","Steady eyes"],["executive-capsule","Round eyes"],["shield","Keen eyes"],
  ["glass-visor","Visor"],["control-cube","Square eyes"],["low-dome","Smiling eyes"],
  ["offset-pebble","Soft eyes"],["rim-capsule","Narrow eyes"],["wide-eyed","Wide eyes"],
  ["precision-brow","Lidded eyes"],["tall-unit","Small eyes"],["soft-asymmetric","One eye"]
];
/* Agent colours. Each pair is [deep, name, shell]: the shell is the bright body
   every theme shows, the deep tone draws the eyes. The first value is the id an
   agent stores. The badge on the shoulder keeps the state, cut out from the body. */
const FACE_TINTS = [
  ["#191c1f","Lemon","#ffd35c"],["#1b2430","Sky","#5eaefc"],["#241b2e","Violet","#a98bff"],
  ["#2a2118","Tangerine","#ff9f5a"],["#16241f","Mint","#4fdaa0"],["#2b1b1e","Coral","#ff7b8f"],
  ["#10282a","Teal","#38cfd0"],["#1f2a10","Lime","#b5e655"]
];

/* ---- ontology graph: generation, Dijkstra traversal, canvas render ---- */
const CLUSTERS = [
  ["Families",     "#c8f04b", 0.00, 0.62, 46],
  ["People",       "#6ad0f0", 0.90, 0.70, 52],
  ["Policies",     "#b06cf0", 1.75, 0.66, 40],
  ["Tasks",        "#f0c04b", 2.55, 0.72, 44],
  ["Fees",         "#f0567f", 3.35, 0.60, 38],
  ["Sessions",     "#5fe0a8", 4.15, 0.70, 40],
  ["Centres",      "#f0803a", 4.95, 0.64, 30],
  ["Approvals",    "#5f7cf0", 5.65, 0.72, 34]
];

function mulberry(seed){
  return function(){
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

/* Hub-and-spoke clusters around a dense phyllotaxis core, in unit space
   (-1..1 on both axes) so the layout is resolution independent. */
const _hexCache = {};
function hexRGB(hex){
  if (_hexCache[hex]) return _hexCache[hex];
  const h = hex.replace("#", "");
  const v = [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  _hexCache[hex] = v;
  return v;
}


function buildGraph(){
  const rnd = mulberry(20260902);
  const nodes = [], edges = [], adj = [];
  const add = (x, y, z, r, cluster, kind) => {
    nodes.push({x, y, z, r, cluster, kind}); adj.push([]); return nodes.length - 1;
  };
  const link = (a, b) => {
    const dx = nodes[a].x - nodes[b].x, dy = nodes[a].y - nodes[b].y, dz = nodes[a].z - nodes[b].z;
    const w = Math.sqrt(dx * dx + dy * dy + dz * dz) + 0.004;
    const id = edges.length;
    edges.push({a, b, w});
    adj[a].push([b, w, id]); adj[b].push([a, w, id]);
  };

  // the core is a filled sphere on a Fibonacci lattice, not a disc
  const CORE = 880, coreIds = [];
  for (let i = 0; i < CORE; i++){
    const t = (i + 0.5) / CORE;
    const phi = Math.acos(1 - 2 * t);
    const theta = i * 2.39996;
    const shell = 0.16 + 0.28 * Math.pow(rnd(), 0.5);
    const grade = rnd();
    coreIds.push(add(
      Math.sin(phi) * Math.cos(theta) * shell * 1.04,
      Math.cos(phi) * shell * 0.96,
      Math.sin(phi) * Math.sin(theta) * shell,
      grade < 0.06 ? 3.4 + rnd() * 1.4 : grade < 0.3 ? 2.1 + rnd() * 0.7 : 1.0 + rnd() * 0.8, 0, "core"));
  }
  // lattice neighbours plus a mesh of chords, so the sphere reads as a volume
  for (let i = 1; i < coreIds.length; i++){
    link(coreIds[i], coreIds[i - 1]);
    if (i >= 13) link(coreIds[i], coreIds[i - 13]);
    if (i >= 21 && i % 2 === 0) link(coreIds[i], coreIds[i - 21]);
    if (i >= 34 && i % 3 === 0) link(coreIds[i], coreIds[i - 34]);
    if (i >= 55 && i % 4 === 0) link(coreIds[i], coreIds[i - 55]);
    if (i >= 89 && i % 5 === 0) link(coreIds[i], coreIds[i - 89]);
    if (i % 6 === 0) link(coreIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
  }

  // a mid shell between the nucleus and the lobes: the layer that makes it
  // read as a network rather than a ball with satellites
  const MID = 560, midIds = [];
  for (let i = 0; i < MID; i++){
    const t = (i + 0.5) / MID;
    const phi = Math.acos(1 - 2 * t), theta = i * 2.39996 + 0.7;
    const d = 0.52 + 0.16 * Math.pow(rnd(), 0.6);
    const g2 = rnd();
    midIds.push(add(
      Math.sin(phi) * Math.cos(theta) * d * 1.02,
      Math.cos(phi) * d * 0.96,
      Math.sin(phi) * Math.sin(theta) * d,
      g2 < 0.05 ? 2.6 + rnd() * 1.0 : g2 < 0.3 ? 1.6 + rnd() * 0.6 : 0.8 + rnd() * 0.7, 0, "core"));
  }
  for (let i = 0; i < midIds.length; i++){
    if (i >= 1) link(midIds[i], midIds[i - 1]);
    if (i >= 17) link(midIds[i], midIds[i - 17]);
    if (i >= 29 && i % 2 === 0) link(midIds[i], midIds[i - 29]);
    // radial spokes tying the shell to the nucleus
    if (i % 2 === 0) link(midIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
    if (i % 9 === 0) link(midIds[i], coreIds[Math.floor(rnd() * coreIds.length)]);
  }

  // clusters ride a sphere: each hub gets its own latitude as well as longitude
  const hubs = [], clusterLeaves = [];
  const onSphere = (lon, lat, d0) => { const d = d0 * 1.22;
    return [Math.cos(lat) * Math.cos(lon) * d * 1.02, Math.sin(lat) * d * 0.96, Math.cos(lat) * Math.sin(lon) * d]; };
  CLUSTERS.forEach((c, ci) => {
    const [, , ang, dist, leaves] = c;
    const lat = (ci % 2 ? 1 : -1) * (0.26 + rnd() * 0.5);
    const wob = 1.06 + rnd() * 0.16;
    const hp = onSphere(ang, lat, dist * wob);
    const hub = add(hp[0], hp[1], hp[2], 5.4, ci, "hub");
    hubs.push(hub);
    const mine = [];
    clusterLeaves.push(mine);
    for (let k = 0; k < 3; k++) link(hub, coreIds[Math.floor(rnd() * coreIds.length)]);
    for (let k = 0; k < 5; k++) link(hub, midIds[Math.floor(rnd() * midIds.length)]);

    const subs = 5 + Math.floor(rnd() * 4);
    const subIds = [];
    for (let s = 0; s < subs; s++){
      const sa = ang + (rnd() - 0.5) * 0.52, sl = lat + (rnd() - 0.5) * 0.3;
      const sd = dist + 0.08 + rnd() * 0.18;
      const sp = onSphere(sa, sl, sd);
      const sub = add(sp[0], sp[1], sp[2], 3.2, ci, "sub");
      subIds.push(sub);
      link(sub, hub);
      if (s > 0 && rnd() < 0.7) link(sub, subIds[s - 1]);
      const fan = Math.floor((leaves * 7.4) / subs);
      const spread = 0.17 + rnd() * 0.2;
      let prev = -1;
      for (let l = 0; l < fan; l++){
        const la = sa + (rnd() - 0.5) * spread * 2 + (rnd() - 0.5) * 0.06;
        const ll = sl + (rnd() - 0.5) * spread * 1.1;
        const ld = sd + 0.03 + Math.pow(rnd(), 0.8) * 0.17;
        const lp = onSphere(la, ll, ld);
        const lg = rnd();
        const leaf = add(lp[0], lp[1], lp[2],
          lg < 0.08 ? 2.8 + rnd() * 1.2 : lg < 0.34 ? 1.8 + rnd() * 0.6 : 1.0 + rnd() * 0.7, ci, "leaf");
        link(leaf, sub);
        mine.push(leaf);
        if (rnd() < 0.14) link(leaf, hub);
        if (prev >= 0 && rnd() < 0.34) link(leaf, prev);
        if (rnd() < 0.16) link(leaf, midIds[Math.floor(rnd() * midIds.length)]);
        prev = leaf;
      }
    }
  });
  // far satellites hanging off the outer leaves
  CLUSTERS.forEach((c, ci) => {
    const [, , ang, dist] = c;
    for (let s = 0; s < 7; s++){
      const sa = ang + (rnd() - 0.5) * 1.5, sl = (rnd() - 0.5) * 1.3;
      const sd = dist + 0.42 + rnd() * 0.22;
      const ap = onSphere(sa, sl, sd);
      const anchor = add(ap[0], ap[1], ap[2], 2.4, ci, "sub");
      link(anchor, hubs[ci]);
      const n = 14 + Math.floor(rnd() * 18);
      for (let l = 0; l < n; l++){
        const la = sa + (rnd() - 0.5) * 0.9, ll = sl + (rnd() - 0.5) * 0.7;
        const ld = sd + 0.02 + Math.pow(rnd(), 0.8) * 0.18;
        const p = onSphere(la, ll, ld);
        const leaf = add(p[0], p[1], p[2], 0.8 + rnd() * 0.9, ci, "leaf");
        link(leaf, anchor);
        clusterLeaves[ci].push(leaf);
      }
    }
  });

  // two hub rings and long chords across the sphere
  hubs.forEach((h, i) => {
    link(h, hubs[(i + 1) % hubs.length]);
    link(h, hubs[(i + 2) % hubs.length]);
    if (i % 3 === 0) link(h, hubs[(i + 4) % hubs.length]);
  });
  // neighbouring clusters share records, so their leaves cross-link
  for (let ci = 0; ci < clusterLeaves.length; ci++){
    const a = clusterLeaves[ci], b = clusterLeaves[(ci + 1) % clusterLeaves.length];
    const n = 26 + Math.floor(rnd() * 16);
    for (let k = 0; k < n; k++){
      link(a[Math.floor(rnd() * a.length)], b[Math.floor(rnd() * b.length)]);
    }
    // and a good number reach right across to the far side
    for (let k = 0; k < 12; k++){
      const far = clusterLeaves[(ci + 3) % clusterLeaves.length];
      link(a[Math.floor(rnd() * a.length)], far[Math.floor(rnd() * far.length)]);
    }
    for (let k = 0; k < 8; k++){
      const far = clusterLeaves[(ci + 4) % clusterLeaves.length];
      link(a[Math.floor(rnd() * a.length)], far[Math.floor(rnd() * far.length)]);
    }
  }

  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, minZ = 1e9, maxZ = -1e9;
  for (const n of nodes){
    if (n.x < minX) minX = n.x; if (n.x > maxX) maxX = n.x;
    if (n.y < minY) minY = n.y; if (n.y > maxY) maxY = n.y;
    if (n.z < minZ) minZ = n.z; if (n.z > maxZ) maxZ = n.z;
  }
  const bounds = {minX, maxX, minY, maxY, cx:(minX + maxX) / 2, cy:(minY + maxY) / 2,
    cz:(minZ + maxZ) / 2, w:maxX - minX, h:maxY - minY, d:maxZ - minZ,
    radius: Math.max(maxX - minX, maxY - minY, maxZ - minZ) / 2,
    reach: nodes.reduce((m, n) => Math.max(m, Math.sqrt(n.x * n.x + n.y * n.y + n.z * n.z)), 0)};
  return {nodes, edges, adj, hubs, coreIds, bounds};
}

export {
  INK,
  BODY,
  DIM,
  FAINT,
  LIME,
  GREEN,
  AMBER,
  RED,
  NEUTRAL,
  MONO,
  ICONS,
  REC_SECTIONS,
  CONTACTS,
  FILE_TREE,
  ONTO_NODES,
  ONTO_EDGES,
  REC_TEMPLATES,
  REC_TEMPLATE_CATS,
  PEOPLE,
  ROLE_LEVELS,
  PERM_KEYS,
  GRANT_DEFS,
  ROLE_SCOPES,
  DEFAULT_PERMS,
  INTEGRATIONS,
  BG_DEFS,
  THEMES,
  ADMIN_ICONS,
  ADMIN_CARDS,
  ADMIN_GROUPS,
  ADMIN_CHOICES,
  SRC_TINT,
  SRC_ABBR,
  DATA_EVENTS,
  PEOPLE_EVENTS,
  AI_EVENTS,
  STREAM_DEFS,
  NAV,
  OWNER,
  NOTIFY,
  TEAM_TODAY,
  GEO,
  ITEMS,
  ORDER,
  ANSWERS,
  synthesizeCustomArea,
  pickAnswer,
  ORGS,
  TEAMS,
  LOCATIONS,
  AGENT_DEFS,
  KPI_DEFS,
  ASPECT_DEFS,
  ASPECT_ACTIVITY,
  FILTER_GROUPS,
  DASHBOARD_IDEAS,
  OPS_DEFS,
  OPS_FILTERS,
  WORK_SECTIONS,
  WORK_TASKS,
  WORKFLOWS,
  SCHEDULES,
  WIDGET_DEFS,
  WORK_WIDGETS,
  PERSONALITIES,
  ANSWER_STYLES,
  CONTEXT_DEFS,
  CONTEXT_SOURCES,
  SKILL_DEFS,
  TRAIN_PHASES,
  BRIEF_QUESTIONS,
  STATE_LABELS,
  FACE_SHAPES,
  FACE_TINTS,
  CLUSTERS,
  mulberry,
  _hexCache,
  hexRGB,
  buildGraph
};
