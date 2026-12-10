/* Signatures (Work › Signatures): seed data for the e-sign tab.
   Re-skin per client like data.js: people, documents and wording all live here.
   Times are minutes before the page loads, so the demo always reads as recent.
   All documents, people and addresses are synthetic demo data. Nothing is sent. */

const D = 1440, H = 60;

/* Who is signed in. Envelopes with this email show "Your turn to sign". */
export const SIGN_ME = { name: "Jade Singh", email: "jade@schoolkidsaloud.example" };

/* One colour per signer, in the order they are added. Muted enough to read on dark and light. */
export const SIGN_COLORS = ["#5b8def", "#d98a3a", "#a07ad6", "#2fa39a"];

/* Shown in the audit trail next to each signer's IP. */
export const SIGN_WHERE = "Dublin, IE";

/* Closing clauses every seeded document shares. */
export const SIGN_COMMON_CLAUSES = [
  ["Notices", "Notices under this document are given in writing to the addresses above, or by email to the named contacts, and take effect on the next working day."],
  ["Personal data", "Personal information in this document is held by School Kids Aloud under its Privacy Notice for Families (POL-06) and kept only for the retention periods it lists."],
  ["Governing law", "This document is governed by the laws of Ireland. The parties submit to the jurisdiction of the Irish courts."]
];

/* Documents render as real pages. `sides` label the two signature columns; `org`/`addr` set the letterhead. */
export const SIGN_DOCS = {
  "relief": {
    title: "Contract Variation, Relief Practitioner", ref: "SKA-HR-2026-033",
    intro: "This letter varies the contract of employment between School Kids Aloud (“the Company”) and Jess Okafor (“the Employee”). All other terms stay the same.",
    sides: ["For School Kids Aloud", "Employee"],
    clauses: [
      ["Role", "Relief practitioner, available to Pelletstown and Castleknock, effective 16 December 2026."],
      ["Availability", "Mondays, Wednesdays and Thursdays from 13:00 to 18:30 during term, and camp weeks by agreement."],
      ["Cover requests", "Centre managers offer cover through Pulse. The Employee may accept or decline each request, and a manager confirms every booking."],
      ["Pay", "Hours are paid at the relief rate in the staff handbook, through the normal monthly payroll."],
      ["Travel", "Travel between centres during a shift is paid. Travel from home to the first centre is not."]
    ]
  },
  "registration": {
    title: "Registration and Consents, Afterschool", ref: "SKA-REG-2027-031",
    intro: "This form records the registration of a child with School Kids Aloud (“the Service”) by their parent or guardian (“the Parent”). Details were prefilled from the enquiry and checked by the Parent.",
    sides: ["For School Kids Aloud", "Parent or guardian"],
    clauses: [
      ["Place", "Afterschool at the centre and on the days shown on the child's record, with collection from the named school."],
      ["Collection", "Only the people on the collection list may collect the child. Anyone else must give the family's collection password, as set out in the Collection and Late Collection Policy v4."],
      ["Photographs", "Photographs of the child may be used in the parent portal. They are not used in marketing without a separate written consent."],
      ["Outings", "The child may take part in local outings on foot with staff. Outings by bus need a separate consent for each trip."],
      ["Policies", "The Parent has read and acknowledges the current versions of the Collection, Fees, Medication and Privacy policies."]
    ]
  },
  "preschool": {
    title: "Preschool Place Agreement 2026/27", ref: "SKA-PS-2026-014",
    intro: "This agreement confirms a preschool place at School Kids Aloud Luttrellstown, 64 Luttrellstown Way, Carpenterstown (“the Service”) for the programme year 2026/27.",
    sides: ["For School Kids Aloud", "Parent or guardian"],
    clauses: [
      ["Sessions", "Three hours a day, Monday to Friday, during the programme year. Extra hours are booked separately."],
      ["Funding", "The Parent confirms the child's details for the free preschool programme. The Service keeps the funding record and the Parent keeps any reference they are given."],
      ["Settling in", "The first week runs shorter sessions agreed with the room leader."],
      ["Notice", "Either party may end the place on four weeks' written notice."]
    ]
  },
  "hall": {
    title: "Hall Use Agreement 2027", ref: "CPC-HU-2027-002", org: "CASTLEKNOCK PARISH CENTRE", addr: "Castleknock, Dublin 15",
    intro: "This agreement is made between Castleknock Parish Centre (“the Centre”) and School Kids Aloud (“the Service”) for use of the main hall and two meeting rooms.",
    sides: ["For Castleknock Parish Centre", "For School Kids Aloud"],
    clauses: [
      ["Use", "School days from 13:00 to 18:30, and camp weeks from 07:45 to 18:30, for afterschool and camps."],
      ["Term", "Twelve months from 1 January 2027, renewing each year unless either party gives three months' notice."],
      ["Fire safety", "The Service follows the Centre's evacuation plan. The assembly point is the car park entrance."],
      ["Keys", "The Service holds two sets of keys. The parish office keeps a spare set."],
      ["Insurance", "The Service holds public liability cover and gives the Centre a certificate each year."]
    ]
  },
  "camp-consent": {
    title: "Camp Booking and Outings Consent", ref: "SKA-CAMP-2026-XMS",
    intro: "This form confirms a camp booking with School Kids Aloud. Details already on the child's record were used and the Parent confirmed they are up to date.",
    sides: ["For School Kids Aloud", "Parent or guardian"],
    clauses: [
      ["Booking", "The camp, centre and days shown on the booking. Drop-off from 08:00, collection by 18:00."],
      ["Outings", "The child may take part in the camp's planned outings with staff."],
      ["Food", "Lunch and an afternoon snack are provided. Dietary notes on the child's record are shared with the camp team."]
    ]
  },
  "practitioner": {
    title: "Contract of Employment, Practitioner", ref: "SKA-HR-2027-001",
    intro: "This contract is made between School Kids Aloud (“the Company”) and the practitioner named below (“the Employee”).",
    sides: ["For School Kids Aloud", "Employee"],
    clauses: [
      ["Role", "Practitioner at the centre named on the rota, reporting to the centre manager."],
      ["Hours", "Afternoons on school days, with extra hours in camp weeks by agreement."],
      ["Before starting", "Garda vetting and Children First training must be complete before the first solo session."]
    ]
  },
  "policy-ack": {
    title: "Policy Acknowledgement, Collection Policy v4", ref: "SKA-POL-02-V4",
    intro: "By signing, the Parent confirms they have read version 4 of the Collection and Late Collection Policy (POL-02), which applies from 1 December 2026.",
    sides: ["For School Kids Aloud", "Parent or guardian"],
    clauses: [
      ["What changed", "A collection password is now needed for any adult who is not on the child's collection list."],
      ["Late collection", "Collection after 18:00 is charged at €10 for every 10 minutes."]
    ]
  },
  "volunteer": {
    title: "Volunteer Confidentiality Agreement", ref: "SKA-VOL-2026-004",
    intro: "This agreement is made between School Kids Aloud and a student volunteer on placement at one of its centres.",
    sides: ["For School Kids Aloud", "Volunteer"],
    clauses: [
      ["Confidential information", "Anything learned about children, families or staff during the placement."],
      ["Use", "Information is used only for the placement and is never shared outside the centre."],
      ["Duration", "These obligations continue after the placement ends."]
    ]
  }
};

/* What "From Canvas" offers. `doc` points at SIGN_DOCS. */
export const SIGN_CANVAS_PICKS = [
  { name: "Registration pack 2026/27.pdf", where: "Company handbook / Admissions", meta: "2 pages", doc: "registration" },
  { name: "Collection Policy v4 acknowledgement.pdf", where: "Policies", meta: "1 page", doc: "policy-ack" },
  { name: "Practitioner contract template.pdf", where: "Templates", meta: "2 pages", doc: "practitioner" },
  { name: "Volunteer confidentiality agreement.pdf", where: "Company handbook / People and HR", meta: "1 page", doc: "volunteer" }
];

/* Envelopes in the Sent list, newest work first. `party` is the signature column (0 left, 1 right). */
export const SIGN_ENVELOPES = [
  { id: "env-jess", title: "Jess Okafor relief hours", doc: "relief", status: "waiting", sentAgo: 6 * H,
    message: "Hi Jess, this adds Castleknock to your relief centres, as we talked about this morning. Sign where marked. Jade",
    signers: [
      { name: "Jade Singh", email: "jade@schoolkidsaloud.example", party: 0, me: true, state: "signed", signedAgo: 6 * H - 4 },
      { name: "Jess Okafor", email: "jess@schoolkidsaloud.example", party: 1, state: "viewed", viewedAgo: 2 * H }
    ] },
  { id: "env-hall", title: "Castleknock Parish Centre hall agreement 2027", doc: "hall", status: "waiting", sentAgo: D + 5 * H,
    message: "Jade, the 2027 agreement as discussed. We have signed our side. Parish office",
    signers: [
      { name: "Bernadette Lyons", email: "office@castleknockparish.example", party: 0, state: "signed", viewedAgo: D + 2 * H, signedAgo: 20 * H },
      { name: "Jade Singh", email: "jade@schoolkidsaloud.example", party: 1, me: true, state: "waiting" }
    ] },
  { id: "env-hayes", title: "Hayes registration, Broombridge", doc: "registration", status: "draft", editedAgo: 3 * H, signers: [] },
  { id: "env-camp", title: "Christmas camp consent, Luttrellstown", doc: "camp-consent", status: "draft", editedAgo: 2 * D + 4 * H,
    message: "Hi Aoife, Cillian is booked for Christmas camp. We used the details on his record, so this is just the outings consent. Deirdre",
    signers: [
      { name: "Deirdre Costello", email: "deirdre@schoolkidsaloud.example", party: 0, state: "waiting" },
      { name: "Aoife Brennan", email: "aoife.brennan@example.com", party: 1, state: "waiting" }
    ] },
  { id: "env-whelan", title: "Whelan registration and consents", doc: "registration", status: "signed", sentAgo: 6 * D,
    message: "Hi Marta, Ella's registration is ready. We filled in what you gave us at enquiry, so it is only the consents left. Megan",
    signers: [
      { name: "Marta Whelan", email: "marta.whelan@example.com", party: 1, state: "signed", viewedAgo: 5 * D + 6 * H, signedAgo: 5 * D },
      { name: "Megan Doherty", email: "megan@schoolkidsaloud.example", party: 0, state: "signed", signedAgo: 4 * D }
    ] },
  { id: "env-brennan", title: "Ruby Brennan preschool place 2026/27", doc: "preschool", status: "signed", sentAgo: 110 * D,
    message: "Hi Aoife, Ruby's preschool place at Luttrellstown for this year. Deirdre",
    signers: [
      { name: "Deirdre Costello", email: "deirdre@schoolkidsaloud.example", party: 0, state: "signed", signedAgo: 110 * D - 10 },
      { name: "Aoife Brennan", email: "aoife.brennan@example.com", party: 1, state: "signed", viewedAgo: 109 * D + 6 * H, signedAgo: 109 * D }
    ] },
  { id: "env-kevin", title: "Kevin Malone relief contract", doc: "practitioner", status: "signed", sentAgo: 16 * D,
    message: "Kevin, your relief contract for the new year. Sinéad",
    signers: [
      { name: "Sinéad Keogh", email: "sinead@schoolkidsaloud.example", party: 0, state: "signed", signedAgo: 16 * D - 20 },
      { name: "Kevin Malone", email: "kevin@schoolkidsaloud.example", party: 1, state: "signed", viewedAgo: 15 * D + 4 * H, signedAgo: 13 * D + 2 * H }
    ] }
];
