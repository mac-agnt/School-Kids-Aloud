/* Seed data for Home › Brief, the owner's morning brief. Re-skin per client like data.js.
   The shape is fixed (CLAUDE.md, "Brief"): change the words, never the sections.

   Text tokens keep the demo reading as this morning, whatever day it is opened:
     {today}   this weekday, e.g. "Tuesday"
     {in:N}    the weekday N days from today, e.g. {in:2} on a Tuesday is "Thursday"
     {owner}   the owner's first name (the Home greeting name)
   Sources are keys of BRIEF_SOURCES. Every line names one. */

/* Every tool the brief read this morning and when it last synced. A source may carry `failed`,
   the reason it did not come through; the demo has none, so the rail reads "Every tool came through". */
export const BRIEF_SOURCES = {
  outlook:    {name:"Outlook", abbr:"OL", tint:"#5eaefc", synced:"08:28"},
  sharepoint: {name:"SharePoint", abbr:"SP", tint:"#38cfd0", synced:"08:25"},
  website:    {name:"Website forms", abbr:"WB", tint:"#a8e0c0", synced:"07:42"},
  jotform:    {name:"Jotform", abbr:"JF", tint:"#f0994b", synced:"08:20"},
  phone:      {name:"Phone line", abbr:"PH", tint:"#e6c78a", synced:"08:14"},
  calendar:   {name:"Calendar", abbr:"CA", tint:"#c8b4f0", synced:"08:30"},
  pulse:      {name:"Pulse", abbr:"PL", tint:"var(--accent)", synced:"08:30"}
};

export const BRIEF = {
  compiledAt: "08:30",
  readMins: 5,
  /* calm | watch | act: the chip beside the date */
  status: "watch",
  headline: "Castleknock is a person short {in:1}, and six Broombridge places are ready to offer.",

  /* Needs you: at most three, the decisions only the owner can make.
     kind: decision | deadline | overdue | risk.
     Actions: done = mark handled with that label, ask = put the question to Helios on Home,
     open = an Approvals id whose work viewer opens.
     sync ties an item to the rest of Pulse: inbox = an ITEMS key, approval = an Approvals id.
     joined: one fact per tool about the same record. Make one item do this: it is the line that sells. */
  needs: [
    {id:"cover", kind:"deadline", title:"Castleknock {in:1}: approve cover for Ciarán",
     why:"Ciarán Doyle is off sick. 42 children are expected and 3 staff are rostered, where the configured rule says 4. Jess Okafor is free and nine minutes away. Gráinne confirms with her.",
     sources:["pulse","phone","calendar"],
     primary:{label:"Approve cover", done:"Cover approved"}, secondary:{label:"See options", open:"PRP-02"},
     sync:{inbox:"cover", approval:"PRP-02"}},
    {id:"offer", kind:"decision", title:"Offer the first Broombridge place to the Hayes family",
     joined:[["pulse","6 places free at Broombridge from 11 January"], ["website","Saoirse on the list since 3 June, Monday to Friday"],
             ["outlook","Sarah Hayes asked about January last night"], ["sharepoint","Aoibhinn's January room plan has space for six"]],
     primary:{label:"Approve offer", done:"Offer approved"}, secondary:{label:"See the ranking", open:"PRP-01"},
     sync:{inbox:"offer", approval:"PRP-01"}},
    {id:"policy", kind:"decision", title:"Remind 23 families about Collection Policy v4",
     why:"Version 4 went out on 1 December with the new collection password. 23 enrolled families have not acknowledged it. The reminders are drafted and nothing has been sent.",
     sources:["pulse","sharepoint"],
     primary:{label:"Approve reminders", done:"Reminders approved"}, secondary:{label:"Who are they", ask:"Which families have not acknowledged the collection policy?"},
     sync:{inbox:"policy", approval:"PRP-04"}}
  ],

  /* Everything else that happened, one area each, always in this order:
     inbox | messages | money | customers | operations. Reword titles and summaries; keep the ids.
     summary: the gist in one or two sentences. numbers: optional, what moved off its normal
     (tone up = good, down = bad; spark = recent shape, oldest first, 0 to 1).
     items: what happened, explained. Each has who (a person, company or system), at (when),
     tag [label, tone], title, text (what happened), note (why it matters, or what Pulse did),
     source, and at most one action. person = a key in calendarData.js CAL_PEOPLE for the avatar,
     otherwise initials + tint, otherwise the source's own badge.
     tone: ok | warn | bad | accent | neutral */
  areas: [
    {id:"inbox", title:"Inbox", tab:"Inbox", sources:["outlook"],
     summary:"38 emails to the hello mailbox since 6pm. Five are worth your time and two need a reply today. Pulse filed the rest against each family.",
     footer:"33 others filed: 19 parent updates already answered, 8 school newsletters and 6 internal threads.",
     items:[
       {id:"e-hayes", who:"Sarah Hayes", org:"Hayes family", initials:"SH", tint:"#7fdcd2", at:"21:12", tag:["Needs reply","warn"],
        title:"Any news on January at Broombridge?",
        text:"Saoirse is in senior infants at Broombridge ETNS. Sarah asks whether a place might open in January, Monday to Friday.",
        note:"She is first on the ranked list. The offer at the top answers her.",
        action:{label:"See the offer", open:"PRP-01"}, source:"outlook"},
       {id:"e-whelan", who:"Marta Whelan", org:"Whelan family", initials:"MW", tint:"#f0a8d2", at:"20:05", tag:["Needs reply","warn"],
        title:"What does Ella need on day one?",
        text:"Ella starts at Castleknock on 4 January. Marta asks what to pack and who meets her at the classroom door.",
        note:"The welcome pack answers all of it. Parent Communications drafted it from Ella's record.",
        action:{label:"Send pack", done:"Pack approved"}, sync:{inbox:"welcome", approval:"PRP-03"}, source:"outlook"},
       {id:"e-parish", who:"Bernadette Lyons", org:"Castleknock Parish Centre", initials:"BL", tint:"#c8b4f0", at:"18:40", tag:["Sign","accent"],
        title:"Hall agreement for 2027",
        text:"The parish has signed the 2027 hall agreement and it is waiting for your signature in Signatures.",
        note:"Same hours as this year, with the new fire assembly point written in.",
        action:{label:"Signed", done:"Signed"}, source:"outlook"},
       {id:"e-pelletstown", who:"Pelletstown ETNS", org:"School office", initials:"PE", tint:"#f5b07a", at:"16:30", tag:["FYI","neutral"],
        title:"Half day on 22 December",
        text:"The school closes at 12:00 on 22 December, so infants and seniors come out together.",
        note:"Pulse added a note to that day's Pelletstown collection list for Róisín to confirm.", source:"outlook"},
       {id:"e-paul", who:"Paul Rafferty", org:"Head office", initials:"PR", tint:"#f0d27a", at:"17:10", tag:["FYI","neutral"],
        title:"November NCS claims ready to reconcile",
        text:"Paul has matched November's subsidised hours against attendance and will finish the reconciliation by Friday.", source:"outlook"}
     ]},

    {id:"messages", title:"Messages and calls", tab:"Messages", sources:["phone","pulse"],
     summary:"Gráinne logged Ciarán's sick call at 08:14 and two parents left messages. Nothing here is urgent beyond the cover decision.",
     items:[
       {id:"c-grainne", who:"Gráinne Moran", org:"Castleknock", person:"grainne", at:"08:14", tag:["Absence","accent"],
        title:"Ciarán Doyle is off sick {in:1}",
        text:"Ciarán phoned Gráinne at 08:10 and expects to be back on {in:2}. The Workforce Coordinator recalculated {in:1} straight away.",
        note:"This is the cover decision at the top.", source:"pulse"},
       {id:"c-brennan", who:"Aoife Brennan", org:"Brennan family", initials:"AB", tint:"#9fd6f0", at:"17:55", tag:["Voicemail","accent"],
        title:"Can Cillian do all three days of Christmas camp?",
        text:"Cillian already goes to Castleknock afterschool and Ruby is in the Luttrellstown preschool. Aoife would like Cillian at Christmas camp from the 21st to the 23rd.",
        note:"Everything is on file, so the booking only needs her to confirm the details. Two places are left at Castleknock.",
        action:{label:"Prepare booking", done:"Booking prepared"}, source:"phone"},
       {id:"c-laura", who:"Laura Fitzpatrick", org:"Head office", person:"laura", at:"07:50", tag:["FYI","neutral"],
        title:"Christmas camp staffing is set",
        text:"Both camp centres are staffed for the 21st to the 23rd against the bookings so far, with Kevin Malone on relief.", source:"pulse"}
     ]},

    {id:"money", title:"Fees and funding", tab:"Money", sources:["pulse","sharepoint"],
     summary:"December fees are coming in on schedule. Eight families have a balance past due, which the centre managers are handling, and NCS claims for November are with Paul.",
     numbers:[
       {label:"Collected in December", value:"€82.4k", delta:"On schedule", tone:"up", note:"direct debits and card", source:"pulse",
        spark:[.42,.48,.5,.56,.58,.62,.66,.7,.74]},
       {label:"Families past due", value:"8", delta:"−2", tone:"up", note:"€16.7k across all balances", source:"pulse",
        spark:[.7,.66,.62,.6,.58,.54,.5,.48,.44]}
     ],
     items:[
       {id:"m-dd", who:"Direct debits", at:"06:00", tag:["Collected","ok"],
        title:"Mid-month direct debits collected",
        text:"The 15 December run went through for every family on direct debit and was matched to their statements.", source:"pulse"},
       {id:"m-overdue", who:"Centre managers", at:"Yesterday", tag:["In hand","neutral"],
        title:"Eight families past due",
        text:"Each centre manager has a short list and a friendly reminder drafted for approval. None has been sent.",
        action:{label:"Who owes us", ask:"Which families owe us?"}, source:"pulse"},
       {id:"m-ncs", who:"Paul Rafferty", at:"Yesterday", tag:["Funding","neutral"],
        title:"November NCS reconciliation underway",
        text:"Subsidised hours are being checked against attendance for 72 funded children. The funding records stay the source of truth.", source:"sharepoint"}
     ]},

    {id:"customers", title:"Families and admissions", tab:"Families", sources:["website","jotform","pulse"],
     summary:"One new enquiry this morning, a possible duplicate held for review, and Ella Whelan's start is on track.",
     numbers:[
       {label:"Open enquiries", value:"48", delta:"+5 this week", tone:"up", note:"most from the January campaign", source:"website",
        spark:[.4,.44,.46,.5,.52,.58,.6,.66,.72]},
       {label:"Waiting list", value:"32", delta:"6 match Broombridge", tone:"up", note:"siblings first, then date on list", source:"pulse",
        spark:[.6,.62,.64,.62,.66,.68,.7,.7,.72]}
     ],
     items:[
       {id:"s-gallagher", who:"Niamh Gallagher", at:"07:42", tag:["New enquiry","accent"],
        title:"Oisín, Pelletstown afterschool from January",
        text:"Website form for Oisín, in 1st class at Pelletstown ETNS, Monday to Thursday. It came from the January places campaign.",
        note:"The Admissions Coordinator drafted an acknowledgement. Every field from the form is on the record, so the family will not type it again.",
        action:{label:"Approve reply", done:"Reply approved"}, source:"website"},
       {id:"s-dup", who:"Jotform", at:"Yesterday 21:06", tag:["Review","warn"],
        title:"A preschool application may be a family we already have",
        text:"Same email as an enrolled Luttrellstown family, but a different surname spelling, phone and house number.",
        note:"Held for review. Nothing was merged or overwritten.",
        action:{label:"Review it", done:"Opened for review"}, sync:{inbox:"dup", approval:"PRP-05"}, source:"jotform"},
       {id:"s-whelan", who:"Whelan family", at:"11 Dec", tag:["Enrolled","ok"],
        title:"Ella Whelan starts at Castleknock on 4 January",
        text:"Megan approved the registration. 14 of the 24 fields were already filled from the enquiry.", source:"pulse"},
       {id:"s-regs", who:"Registrations", at:"07:00", tag:["Waiting","neutral"],
        title:"12 registrations still open",
        text:"Most are missing one or two details. The Admissions Coordinator has reminders ready for Megan to approve.", source:"pulse"},
       {id:"s-camps", who:"Summer Camps 2027", at:"12 Jan", tag:["Scheduled","neutral"],
        title:"Campaign ready for your approval",
        text:"Eight themed weeks at Castleknock and Luttrellstown. Bookings open to existing families first.", source:"pulse"}
     ]},

    {id:"operations", title:"Centres and staffing", tab:"Centres", sources:["pulse","calendar"],
     summary:"Every collection was completed yesterday. One check-out time is missing from Monday at Pelletstown, and two renewals are coming up.",
     numbers:[
       {label:"Places filled", value:"240 of 276", delta:"36 free", tone:"up", note:"across the five centres", source:"pulse",
        spark:[.7,.72,.74,.76,.78,.8,.82,.84,.86]},
       {label:"Staff", value:"35", delta:"1 off sick {in:1}", tone:"down", note:"including three relief", source:"pulse",
        spark:[.8,.8,.82,.82,.8,.82,.84,.84,.8]}
     ],
     items:[
       {id:"o-collections", who:"Yesterday's collections", at:"13:41", tag:["Complete","ok"],
        title:"Every school collection confirmed by staff",
        text:"Infants handed over at Broombridge ETNS by 13:34 and Castleknock's three schools by 13:41. Each collection was confirmed by a person.", source:"pulse"},
       {id:"o-checkout", who:"Pelletstown", at:"Monday 18:30", tag:["To record","warn"],
        title:"One check-out time not recorded",
        text:"The attendance check found one child with no check-out time on Monday's register.",
        note:"Róisín has the task to record it from the sign-out sheet.", source:"pulse"},
       {id:"o-firstaid", who:"Training", at:"January", tag:["Booked","ok"],
        title:"Gráinne Moran's first aid renewal is due",
        text:"Her certificate runs to January. Sinéad has it on the training list for the 30th.", source:"pulse"},
       {id:"o-vetting", who:"HR", at:"28 Dec", tag:["In hand","neutral"],
        title:"Garda vetting renewal for Zofia Nowak",
        text:"Sinéad has started the renewal. Zofia stays off the relief rota until it is back.", source:"pulse"}
     ]}
  ],

  /* who = a person key in calendarData.js (CAL_PEOPLE). state: in | free | out | stretched */
  team: {
    summary: "34 of 35 in {in:1}. Timesheets: 31 of 35 filed.",
    people: [
      {who:"grainne", state:"stretched", note:"Castleknock one short {in:1} until cover is confirmed."},
      {who:"jess", state:"free", note:"Free {in:1} afternoon, nine minutes from Castleknock."},
      {who:"megan", state:"in", note:"Offers and the Whelan pack ready for your yes."},
      {who:"laura", state:"in", note:"Christmas camp staffing set."}
    ]
  },

  /* Agents overnight: id = an agent in AGENT_DEFS (data.js), mins = work it saved */
  agents: [
    {id:"workforce", did:"Recalculated Castleknock for {in:1} and found three cover options. Nobody is booked until you and Gráinne say so.", mins:30},
    {id:"capacity", did:"Ranked six waiting families against six Broombridge places using the configured rules.", mins:40},
    {id:"parentcomms", did:"Drafted Ella Whelan's welcome pack from her record. Nothing sent.", mins:20},
    {id:"compliance", did:"Listed the 23 families without a Collection Policy v4 acknowledgement and drafted reminders.", mins:25}
  ],

  clear: ["registers", "payroll", "fire checks", "first aid cover", "every connection"],

  /* The voice note. Written for the ear: numbers the way people say them.
     target = a needs id, an area id, or headline | coming | agents | clear.
     {coming} is spoken from the calendar. Lines for needs already handled are skipped. */
  voice: {
    lang: ["en-IE", "en-GB", "en-AU", "en-US"],
    rate: 1,
    script: [
      {target:"headline", text:"Morning {owner}. Here's your brief for {today}. Castleknock is a person short tomorrow, and six Broombridge places are ready to offer."},
      {target:"cover", text:"First, Castleknock. Ciarán Doyle is off sick tomorrow. Forty-two children are expected and three staff are rostered, where the rule says four. Jess Okafor is free and nine minutes away. Approve it and Gráinne confirms with her."},
      {target:"offer", text:"Second, Broombridge. Six places open in January. The Hayes family are top of the list, on it since June, and Sarah emailed last night asking about January."},
      {target:"policy", text:"Third, the collection policy. Twenty-three families haven't acknowledged version four. The reminders are drafted and waiting on you."},
      {target:"inbox", text:"Your inbox. Thirty-eight emails since six, and five worth your time. Marta Whelan wants to know what Ella needs on day one, and the welcome pack answers it. The parish has signed the hall agreement for next year."},
      {target:"messages", text:"On messages. Aoife Brennan would like Cillian at all three days of Christmas camp, and everything's on file. Laura has the camp staffing set."},
      {target:"money", text:"On fees. Eighty-two thousand has come in so far this month, on schedule. Eight families are past due, and the centre managers have it in hand."},
      {target:"customers", text:"On admissions. A new enquiry came in for Pelletstown this morning from the January campaign. A Jotform application looks like a family we already have, so it's held for review and nothing was merged."},
      {target:"operations", text:"On the centres. Every collection was confirmed yesterday. One check-out time is missing from Monday at Pelletstown, and Róisín has it."},
      {target:"coming", text:"{coming}"},
      {target:"agents", text:"Overnight the agents put in about two hours. Cover options found, the waiting list ranked, the welcome pack drafted, and the policy reminders ready."},
      {target:"clear", text:"Everything else checked out: registers, payroll, fire checks and first aid cover. That's you sorted, {owner}."}
    ]
  }
};
