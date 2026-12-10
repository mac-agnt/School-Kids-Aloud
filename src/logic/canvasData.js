/* Seed data for Work › Canvas (pages, sheets, trackers, pipelines and files).
   Re-skin per client like data.js: names, folders, people and contents. */

/* People who own or edit things. "me" is whoever is signed in. */
export const CANVAS_PEOPLE = {
  me:       {name:"Jade Singh", short:"Me", initials:"JS", tint:"var(--accent)"},
  laura:    {name:"Laura Fitzpatrick", short:"Laura Fitzpatrick", initials:"LF", tint:"#9fd6f0"},
  megan:    {name:"Megan Doherty", short:"Megan Doherty", initials:"MD", tint:"#7fdcd2"},
  grainne:  {name:"Gráinne Moran", short:"Gráinne Moran", initials:"GM", tint:"#f0a8d2"},
  sinead:   {name:"Sinéad Keogh", short:"Sinéad Keogh", initials:"SK", tint:"#a8e0c0"},
  uploaded: {name:"Uploaded", short:"Uploaded", initials:"", tint:""},
  signed:   {name:"Signatures", short:"Signatures", initials:"", tint:""}
};

export const CANVAS_FOLDERS = [
  {id:"centres", name:"Centres", parent:null},
  {id:"broombridge", name:"Broombridge", parent:"centres"},
  {id:"pelletstown", name:"Pelletstown", parent:"centres"},
  {id:"castleknock", name:"Castleknock", parent:"centres"},
  {id:"luttrellstown", name:"Luttrellstown", parent:"centres"},
  {id:"os", name:"Company handbook", parent:null},
  {id:"admissions", name:"Admissions", parent:"os"},
  {id:"finance", name:"Fees and funding", parent:"os"},
  {id:"hr", name:"People and HR", parent:"os"},
  {id:"camps", name:"Camps", parent:null},
  {id:"policies", name:"Policies", parent:null},
  {id:"inspection", name:"Inspection evidence", parent:null},
  {id:"signed", name:"Signed documents", parent:null},
  {id:"templates", name:"Templates", parent:null}
];

/* kind: page | sheet | tracker | pipeline | pdf | image | file
   access: me (only me) | people (n people) | company | public (link) | records
   ago: minutes since the last activity. live: who has it open right now. */
export const CANVAS_DOCS = [
  {id:"d-summer-plan", title:"Summer Camps 2027 plan", kind:"page", folder:"camps", owner:"laura", access:"people", people:4, ago:52, shared:true, live:["laura"]},
  {id:"d-xmas-camp", title:"Christmas camp 2026 set-up", kind:"tracker", folder:"camps", owner:"laura", access:"people", people:5, ago:130, shared:true, live:["laura","grainne"]},
  {id:"d-broombridge-jan", title:"Broombridge January places", kind:"page", folder:"broombridge", owner:"me", access:"me", ago:240},
  {id:"d-intake", title:"September 2027 intake", kind:"pipeline", folder:"admissions", owner:"megan", access:"company", ago:60 * 20, starred:true},
  {id:"d-whelan-start", title:"January starters checklist", kind:"tracker", folder:"castleknock", owner:"grainne", access:"company", ago:60 * 26, shared:true, starred:true},
  {id:"d-handbook", title:"Staff handbook 2026/27", kind:"page", folder:"hr", owner:"sinead", access:"company", ago:60 * 30, shared:true},
  {id:"d-fees", title:"Fees calculator 2026/27", kind:"sheet", folder:"finance", owner:"me", access:"company", ago:60 * 72, starred:true, live:["megan"]},
  {id:"d-places", title:"Places by centre, January", kind:"sheet", folder:"admissions", owner:"megan", access:"company", ago:60 * 24 * 2, shared:true},
  {id:"d-collections-guide", title:"School collections guide", kind:"page", folder:"os", owner:"laura", access:"company", ago:60 * 24 * 5, shared:true},
  {id:"d-relief", title:"Relief cover hours 2026", kind:"sheet", folder:"hr", owner:"sinead", access:"people", people:2, ago:60 * 24 * 6, shared:true},
  {id:"f-collection-v4", title:"Collection and Late Collection Policy v4.pdf", kind:"pdf", folder:"policies", owner:"uploaded", access:"public", ago:60 * 24 * 14, size:"320 KB", pages:4,
   body:["Children are collected only by a parent, guardian or a named adult on the child's collection list. From version 4, any adult not on the list must give the family's collection password.",
     "Late collection after 18:00 is charged at €10 for every 10 minutes. After 18:30 the centre manager phones the emergency contacts in order.",
     "Families acknowledge this version in the parent portal. Version 4 replaces version 3 from 1 December 2026."]},
  {id:"d-fees-sheet", title:"Fees and payment terms 2026/27", kind:"sheet", folder:"finance", owner:"me", access:"public", ago:60 * 24 * 8},
  {id:"d-onboarding", title:"New practitioner onboarding", kind:"page", folder:"hr", owner:"sinead", access:"company", ago:60 * 24 * 13, shared:true},
  {id:"f-reg-pack", title:"Registration pack 2026/27.pdf", kind:"pdf", folder:"admissions", owner:"uploaded", access:"records", ago:60 * 24 * 21, size:"412 KB", pages:6,
   body:["The registration pack every family completes before a first day: child details, collection list, emergency contacts, medical and dietary information, consents and the policies to acknowledge.",
     "In Pulse the pack is prefilled from the enquiry, so a family only adds what is missing. The paper version stays for families who ask for it.",
     "Medical and safeguarding sections are visible only to the centre manager and the child's practitioners."]},
  {id:"f-safeguarding", title:"Child Safeguarding Statement v6.pdf", kind:"pdf", folder:"policies", owner:"uploaded", access:"records", ago:60 * 24 * 19, size:"1.2 MB", pages:8,
   body:["The statement names the designated liaison person for each centre and the deputy, and sets out how concerns are recorded and reported.",
     "Reviewed every year. Version 6 was approved on 1 September 2026 with the updated designated liaison person for Phoenix Park."]},
  {id:"f-castleknock-licence", title:"Castleknock Parish Centre hall agreement.pdf", kind:"pdf", folder:"castleknock", owner:"uploaded", access:"records", ago:60 * 24 * 40, size:"220 KB", pages:3,
   body:["Agreement for use of the main hall and two meeting rooms on school days from 13:00 to 18:30, and during camp weeks from 07:45.",
     "The fire assembly point moved to the car park entrance in October. The parish office holds a spare set of keys."]},
  {id:"f-training-certs", title:"First aid certificates 2026.pdf", kind:"pdf", folder:"inspection", owner:"uploaded", access:"records", ago:60 * 24 * 55, size:"2.4 MB", pages:9,
   body:["Current first aid certificates for staff across the five centres, grouped by centre.",
     "Gráinne Moran's renewal is due in January and is on the training list."]},
  {id:"f-signed-kevin", title:"Kevin Malone relief contract (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 13, size:"96 KB", pages:2,
   body:["Relief contract for Kevin Malone for 2027. Signed by Kevin Malone and Sinéad Keogh."]},
  {id:"f-signed-whelan", title:"Whelan registration consents (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 4, size:"204 KB", pages:2,
   body:["Registration consents for Ella Whelan at Castleknock: photo consent, outings and the collection list. Signed by Marta Whelan."]},
  {id:"f-signed-brennan", title:"Ruby Brennan preschool place (signed).pdf", kind:"pdf", folder:"signed", owner:"signed", access:"records", ago:60 * 24 * 70, size:"151 KB", pages:1,
   body:["Preschool place agreement for Ruby Brennan at Luttrellstown, 2026/27. Signed by Aoife Brennan and Deirdre Costello."]},
  {id:"d-tpl-incident", title:"Centre notice template", kind:"page", folder:"templates", owner:"me", access:"company", ago:60 * 24 * 34},
  {id:"d-tpl-camp", title:"Camp week plan", kind:"page", folder:"templates", owner:"laura", access:"company", ago:60 * 24 * 41, shared:true},
  {id:"d-tpl-roster", title:"Session staffing sheet", kind:"sheet", folder:"templates", owner:"me", access:"company", ago:60 * 24 * 48},
  {id:"b-fees-25", title:"Fees 2025/26", kind:"sheet", folder:"finance", owner:"me", access:"company", ago:60 * 24 * 9, binned:true},
  {id:"b-xmas", title:"Christmas closing dates, draft", kind:"page", folder:"", owner:"laura", access:"company", ago:60 * 24 * 3, binned:true, shared:true}
];

/* Page contents. Each block: [type, text, checked]. Types: h1 h2 h3 p bullet number todo quote callout divider */
export const CANVAS_PAGES = {
  "d-summer-plan": [
    ["callout","Eight themed weeks at Castleknock and Luttrellstown, 28 June to 20 August 2027. 48 places a week at each centre."],
    ["h2","Where we are"],
    ["p","Bookings open to existing families on 12 January through the parent portal, then to everyone a week later. Families already with us book in under a minute because their details are on file."],
    ["h2","To do before launch"],
    ["todo","Confirm the eight weekly themes", true],
    ["todo","Approve the Summer Camps 2027 campaign", false],
    ["todo","Check camp staffing against the configured rule for each week", false],
    ["h2","Notes"],
    ["bullet","Hot lunch at 12:30, tea at 16:30, as in term time."],
    ["bullet","Outings need the consent on the child's record. Pulse asks only families without one."],
    ["quote","Last summer the Castleknock weeks filled first. Open Luttrellstown at the same time so families have a choice."]
  ],
  "d-broombridge-jan": [
    ["callout","6 places free at Broombridge from January. 6 families on the waiting list."],
    ["h2","The match"],
    ["p","The Capacity Planner ranked the six waiting families by the configured rules: siblings first, then date on the list, then days that fit. The Hayes family is first: Saoirse, Monday to Friday, on the list since June."],
    ["h2","Next steps"],
    ["todo","Approve the first offer", false],
    ["todo","Ask Aoibhinn to confirm the room plan for January", true],
    ["todo","Send the remaining offers once the first is accepted", false],
    ["p","Offers are held for seven days. A place shows as reserved until the family answers."]
  ],
  "d-handbook": [
    ["h2","Your first week"],
    ["p","Shadow a room leader for three sessions, read the safeguarding statement and complete your policy acknowledgements in Pulse."],
    ["bullet","Children First training before your first solo session"],
    ["bullet","Garda vetting confirmed before you start"],
    ["bullet","Fire safety walk at your centre"],
    ["h2","On the floor"],
    ["p","Phones stay in the staff press during sessions. Use the centre phone for collections and parents."],
    ["h2","Absence"],
    ["p","Phone your centre manager before 09:00. Pulse recalculates the session and the manager confirms any cover."]
  ],
  "d-collections-guide": [
    ["p","How we collect children from school, in order. Pulse shows each group live, but a person always confirms who has been collected."],
    ["h2","The walk"],
    ["number","Check the collection list for the day before leaving the centre."],
    ["number","Meet each class at the agreed door. Count the children against the list."],
    ["number","Mark each child as collected on the centre phone."],
    ["number","If a child is missing from the line, phone the school office and the centre manager straight away."],
    ["h2","Times"],
    ["p","Infants finish at 13:20 to 13:40 and seniors at 14:20 to 14:40, depending on the school."],
    ["divider"],
    ["p","Last reviewed by Laura Fitzpatrick, November 2026."]
  ],
  "d-onboarding": [
    ["p","What a new practitioner needs in their first week, in the order they need it."],
    ["h2","Before day one"],
    ["todo","Garda vetting confirmed and filed", false],
    ["todo","Contract signed through Signatures", false],
    ["todo","Added to the centre rota", false],
    ["h2","By Friday"],
    ["todo","Policy acknowledgements complete in Pulse", false],
    ["todo","First aid and Children First dates recorded", false]
  ],
  "d-tpl-incident": [
    ["h2","What is happening"],
    ["p","One or two sentences families can read on a phone."],
    ["h2","What it means for you"],
    ["p","Times, dates and anything families need to do."],
    ["h2","Who to contact"],
    ["p","The centre manager's name and the centre phone."]
  ],
  "d-tpl-camp": [
    ["p","Fill this in for each camp week."],
    ["h2","Theme"],
    ["bullet","Daily activities"],
    ["bullet","Outings and consents needed"],
    ["h2","Staffing"],
    ["bullet","Children booked and staff rostered each day"],
    ["h2","Food"],
    ["p","Lunch and tea, with any dietary notes from the children's records."]
  ],
  "b-xmas": [
    ["p","Centres close at 18:00 on 23 December and reopen on 4 January. Christmas camp runs 21 to 23 December at Castleknock and Luttrellstown."]
  ],
  "t-meeting": [
    ["p","Date, time and who was there."],
    ["h2","Decisions"],
    ["bullet",""],
    ["h2","Actions"],
    ["todo","", false]
  ]
};

/* Sheets. rows: first row first; strings starting with = are formulas.
   fmt: per-column number format (eur | pct). bold: 1-based rows drawn bold. */
export const CANVAS_SHEETS = {
  "d-fees": [
    {name:"Weekly fee", widths:{A:210, E:170}, fmt:{C:"eur", D:"eur"}, bold:[1, 9],
     rows:[
       ["Item","Days","Rate","Total","Notes"],
       ["Afterschool","4","26","=B2*C2","Example rate"],
       ["Hour Club","0","9","=B3*C3",""],
       ["Late collection","0","10","=B4*C4","Per 10 minutes after 18:00"],
       ["Camp day","0","37","=B5*C5",""],
       [],
       ["Subtotal","","","=SUM(D2:D5)",""],
       ["NCS subsidy","","","=-D7*0.3","Example only"],
       ["Weekly total","","","=D7+D8",""]
     ]},
    {name:"Preschool", widths:{A:210}, fmt:{B:"eur", C:"eur"}, bold:[1],
     rows:[
       ["Item","Rate","Week"],
       ["ECCE session, 3 hours","0","=B2*5"],
       ["Extra hour","18","=B3*5"]
     ]}
  ],
  "d-places": [
    {name:"January 2027", widths:{A:150}, bold:[1, 8], fmt:{E:"pct"},
     rows:[
       ["Centre","Capacity","Confirmed","Available","Occupancy"],
       ["Broombridge","48","42","=B2-C2","=C2/B2"],
       ["Pelletstown","96","84","=B3-C3","=C3/B3"],
       ["Castleknock","72","64","=B4-C4","=C4/B4"],
       ["Phoenix Park","36","30","=B5-C5","=C5/B5"],
       ["Luttrellstown","24","20","=B6-C6","=C6/B6"],
       [],
       ["All centres","=SUM(B2:B6)","=SUM(C2:C6)","=SUM(D2:D6)","=C8/B8"]
     ]}
  ],
  "d-relief": [
    {name:"2026", widths:{A:150}, fmt:{}, bold:[1, 6],
     rows:[
       ["Relief","Oct","Nov","Dec","Total"],
       ["Jess Okafor","22","26","9","=SUM(B2:D2)"],
       ["Zofia Nowak","18","20","6","=SUM(B3:D3)"],
       ["Kevin Malone","14","16","4","=SUM(B4:D4)"],
       [],
       ["All relief","=SUM(B2:B4)","=SUM(C2:C4)","=SUM(D2:D4)","=SUM(E2:E4)"]
     ]}
  ],
  "d-fees-sheet": [
    {name:"2026/27", widths:{A:220}, fmt:{B:"eur"}, bold:[1],
     rows:[
       ["Service","Rate"],
       ["Afterschool, per day","26"],
       ["Hour Club, per day","9"],
       ["Late collection, per 10 minutes","10"],
       ["Camp day","37"],
       ["Preschool extra hour","18"]
     ]}
  ],
  "d-tpl-roster": [
    {name:"Session", widths:{A:210}, fmt:{}, bold:[1, 6],
     rows:[
       ["Slot","Children","Ratio","Staff needed"],
       ["13:30","20","12","=ROUND(B2/C2+0.49,0)"],
       ["14:30","42","12","=ROUND(B3/C3+0.49,0)"],
       ["16:30","30","12","=ROUND(B4/C4+0.49,0)"],
       [],
       ["Peak","=MAX(B2:B4)","","=MAX(D2:D4)"]
     ]}
  ],
  "b-fees-25": [
    {name:"2025/26", widths:{A:220}, fmt:{B:"eur"}, bold:[1],
     rows:[["Service","Rate"],["Afterschool, per day","25"],["Hour Club, per day","8.5"]]}
  ]
};

/* Trackers and pipelines. who: a key of CANVAS_PEOPLE. value: euro, pipelines only. */
export const CANVAS_BOARDS = {
  "d-xmas-camp": {view:"board",
    columns:[{id:"todo", name:"Not started"},{id:"doing", name:"In progress"},{id:"done", name:"Done"}],
    cards:[
      {id:"c1", title:"Confirm Christmas camp staffing", col:"doing", who:"laura", due:"Thu", tag:"High"},
      {id:"c2", title:"Elf workshop materials", col:"doing", who:"grainne", due:"Fri", tag:"Medium"},
      {id:"c3", title:"Check dietary notes for booked children", col:"todo", who:"grainne", due:"18 Dec", tag:"High"},
      {id:"c4", title:"Camp registers printed as backup", col:"todo", who:"laura", due:"18 Dec", tag:"Low"},
      {id:"c5", title:"Parent reminder with drop-off times", col:"todo", who:"megan", due:"17 Dec", tag:"Medium"},
      {id:"c6", title:"Book the hall for 21 to 23 December", col:"done", who:"me", due:"Done", tag:"Medium"},
      {id:"c7", title:"Open bookings to existing families", col:"done", who:"megan", due:"Done", tag:"Medium"}
    ]},
  "d-whelan-start": {view:"table",
    columns:[{id:"todo", name:"Not started"},{id:"doing", name:"In progress"},{id:"done", name:"Done"}],
    cards:[
      {id:"m1", title:"Ella Whelan: registration approved", col:"done", who:"megan", due:"11 Dec", tag:"High"},
      {id:"m2", title:"Ella Whelan: welcome pack", col:"doing", who:"megan", due:"18 Dec", tag:"Medium"},
      {id:"m3", title:"Add January starters to collection groups", col:"doing", who:"grainne", due:"22 Dec", tag:"Medium"},
      {id:"m4", title:"First-day checklist for each starter", col:"todo", who:"grainne", due:"2 Jan", tag:"High"},
      {id:"m5", title:"Start date reminders to families", col:"todo", who:"megan", due:"28 Dec", tag:"Medium"}
    ]},
  "d-intake": {view:"board",
    columns:[{id:"new", name:"Expression of interest"},{id:"quoted", name:"Waiting list"},{id:"talks", name:"Offered"},{id:"won", name:"Registered"}],
    cards:[
      {id:"p1", title:"Pelletstown junior infants", col:"new", who:"megan", due:"School newsletter", value:0},
      {id:"p2", title:"Castleknock junior infants", col:"new", who:"megan", due:"Open evening 20 Jan", value:0},
      {id:"p3", title:"Luttrellstown preschool", col:"quoted", who:"me", due:"Jotform applications", value:0},
      {id:"p4", title:"Broombridge junior infants", col:"quoted", who:"megan", due:"Website form", value:0},
      {id:"p5", title:"Sibling places, all centres", col:"talks", who:"megan", due:"Priority offers", value:0},
      {id:"p6", title:"September registrations (12)", col:"won", who:"megan", due:"Packs in progress", value:0}
    ]}
};

/* The template gallery. from: a seeded doc whose contents the template copies. */
export const CANVAS_TEMPLATES = [
  {id:"t-page", kind:"page", title:"Blank page", sub:"Write anything. Type / for blocks", blank:true},
  {id:"t-sheet", kind:"sheet", title:"Blank sheet", sub:"Formulas, totals, tabs", blank:true},
  {id:"t-tracker", kind:"tracker", title:"Blank tracker", sub:"Table and board views", blank:true},
  {id:"t-pipeline", kind:"pipeline", title:"Blank pipeline", sub:"Stages you drag cards through", blank:true},
  {id:"t-meeting", kind:"page", title:"Meeting notes", sub:"Who was there, decisions, actions", from:"t-meeting"},
  {id:"t-notice", kind:"page", title:"Centre notice", sub:"What is happening, what it means, who to contact", from:"d-tpl-incident"},
  {id:"t-camp", kind:"page", title:"Camp week plan", sub:"Theme, staffing, food", from:"d-tpl-camp"},
  {id:"t-roster", kind:"sheet", title:"Session staffing", sub:"Children, ratio and staff needed", from:"d-tpl-roster"},
  {id:"t-places", kind:"sheet", title:"Places by centre", sub:"Capacity, confirmed, available", from:"d-places"},
  {id:"t-checklist", kind:"tracker", title:"Starters checklist", sub:"Owners, due dates, status", from:"d-whelan-start"},
  {id:"t-intake", kind:"pipeline", title:"Intake pipeline", sub:"Interest to registered", from:"d-intake"},
  {id:"t-onboard", kind:"page", title:"Staff onboarding", sub:"The first week, step by step", from:"d-onboarding"}
];
