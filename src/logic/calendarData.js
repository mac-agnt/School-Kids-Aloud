/* Seed data for Work › Calendar. Re-skin per client like data.js.
   Days are relative, so the demo always opens on a full week:
   - series: repeat on ISO weekdays (1 = Monday ... 7 = Sunday)
   - events: day = days from this week's Monday (negative = earlier weeks)
   - tasks: due = days from today */

export const CAL_PEOPLE = {
  me:       {name:"Jade Singh", initials:"JS", tint:"var(--accent)"},
  laura:    {name:"Laura Fitzpatrick", initials:"LF", tint:"#9fd6f0"},
  megan:    {name:"Megan Doherty", initials:"MD", tint:"#7fdcd2"},
  grainne:  {name:"Gráinne Moran", initials:"GM", tint:"#f0a8d2"},
  sinead:   {name:"Sinéad Keogh", initials:"SK", tint:"#a8e0c0"},
  paul:     {name:"Paul Rafferty", initials:"PR", tint:"#f0d27a"},
  aoibhinn: {name:"Aoibhinn Walsh", initials:"AW", tint:"#c8b4f0"},
  jess:     {name:"Jess Okafor", initials:"JO", tint:"#f5b07a"},
  deirdre:  {name:"Deirdre Costello", initials:"DC", tint:"#e6c78a"}
};

/* kind: meeting | call | routine (an agent runs it) | focus (time blocked for work) */
export const CAL_SERIES = [
  {id:"s-brief", title:"Morning briefing", kind:"routine", days:[1,2,3,4,5], start:"08:20", end:"08:30",
   agent:"Executive Assistant", note:"Reads every centre overnight and puts the things that need Jade on Home and in the Briefing."},
  {id:"s-match", title:"Waiting list match", kind:"routine", days:[1,2,3,4,5], start:"08:00", end:"08:20",
   agent:"Capacity Planner", note:"Checks every session for free places and ranks waiting families by the configured rules. Staff approve every offer."},
  {id:"s-policy", title:"Policy reminders", kind:"routine", days:[1,2,3,4,5], start:"09:00", end:"09:15",
   agent:"Compliance Assistant", note:"Lists families and staff who have not acknowledged the current version of a policy, and prepares reminders for approval."},
  {id:"s-managers", title:"Centre managers check-in", kind:"call", days:[1], start:"09:30", end:"10:15",
   who:["me","laura","grainne","aoibhinn","deirdre"], meet:true},
  {id:"s-admissions", title:"Admissions review", kind:"meeting", days:[2,4], start:"10:30", end:"11:00",
   who:["me","megan"], place:"Head office, Luttrellstown Way"},
  {id:"s-attendance", title:"Daily attendance check", kind:"routine", days:[1,2,3,4,5], start:"13:00", end:"13:15",
   agent:"Workforce Coordinator", note:"Compares children expected with staff rostered at each centre and flags any session below the configured staffing rule."},
  {id:"s-finance", title:"Fees and funding", kind:"call", days:[3], start:"15:00", end:"15:45",
   who:["me","paul"], meet:true},
  {id:"s-timesheet", title:"Timesheet reminder", kind:"routine", days:[5], start:"15:00", end:"15:20",
   agent:"Workforce Coordinator", note:"Nudges anyone without hours filed for the week, then sends Sinéad the list."}
];

export const CAL_EVENTS = [
  {day:-5, title:"Halloween camp review", kind:"meeting", start:"11:00", end:"12:00", who:["me","laura"], place:"Head office"},
  {day:-3, title:"Collection Policy v4 sign-off", kind:"focus", start:"14:00", end:"15:30", who:["me","laura"]},
  {day:-1, title:"Whelan registration review", kind:"call", start:"11:00", end:"11:30", who:["megan"], meet:true},
  {day:0, title:"Payroll cut-off check", kind:"call", start:"16:00", end:"16:30", who:["me","sinead"], meet:true},
  {day:1, title:"Broombridge January offers", kind:"focus", start:"11:30", end:"12:30", who:["me","megan","aoibhinn"]},
  {day:1, title:"Preschool open morning planning", kind:"meeting", start:"16:00", end:"16:45", who:["deirdre","megan"], place:"Luttrellstown"},
  {day:2, title:"Castleknock cover: Ciarán off sick", kind:"meeting", start:"13:00", end:"13:20", who:["grainne","jess"], place:"Castleknock Parish Centre"},
  {day:2, title:"Christmas camp planning", kind:"meeting", start:"10:00", end:"11:00", who:["me","laura","deirdre"], place:"Head office"},
  {day:3, title:"Whelan start prep with Gráinne", kind:"call", start:"10:15", end:"10:45", who:["megan","grainne"], meet:true},
  {day:3, title:"Summer Camps 2027 campaign review", kind:"meeting", start:"14:00", end:"15:00", who:["me","laura"], place:"Head office"},
  {day:4, title:"December timesheets sign-off", kind:"focus", start:"11:00", end:"12:00", who:["sinead"]},
  {day:7, title:"Christmas camp, day one", kind:"meeting", start:"08:00", end:"09:00", who:["laura","grainne","deirdre"], place:"Castleknock and Luttrellstown"},
  {day:8, title:"Christmas camp, day two", kind:"meeting", start:"08:00", end:"09:00", who:["laura","deirdre"], place:"Luttrellstown"},
  {day:21, title:"January starters: Ella Whelan first day", kind:"meeting", start:"13:20", end:"14:00", who:["grainne"], place:"Castleknock Parish Centre"}
];

/* All-day checklists on the given weekdays. The first one is already ticked on past days. */
export const CAL_CHECKLISTS = [
  {title:"Collection lists checked", days:[1,2,3,4,5]},
  {title:"Registers closed and signed", days:[1,3,5]},
  {title:"Fire doors and exits walk", days:[1,3]}
];

/* Up next. leverage: 1 to 5, how much finishing it moves the business. mins: how long it takes. */
export const CAL_TASKS = [
  {title:"Approve Broombridge offer to the Hayes family", due:0, leverage:5, priority:"High", mins:15},
  {title:"Confirm Castleknock cover for Wednesday", due:0, leverage:5, priority:"High", mins:10},
  {title:"Send the Whelan welcome pack", due:1, leverage:4, priority:"High", mins:10},
  {title:"Approve Collection Policy v4 reminders", due:1, leverage:4, priority:"Medium", mins:10},
  {title:"Review a possible duplicate family", due:2, leverage:3, priority:"Medium", mins:15},
  {title:"Approve December timesheets", due:3, leverage:4, priority:"Medium", mins:45},
  {title:"Reconcile NCS claims for November", due:4, leverage:4, priority:"Medium", mins:60},
  {title:"Book first aid renewal for Gráinne Moran", due:15, leverage:3, priority:"Medium", mins:15},
  {title:"Garda vetting renewal for Zofia Nowak", due:13, leverage:3, priority:"Medium", mins:20},
  {title:"Approve Summer Camps 2027 campaign", due:2, leverage:3, priority:"Medium", mins:20},
  {title:"Preschool open morning flyer", due:7, leverage:2, priority:"Low", mins:30},
  {title:"Update the staff handbook phone policy", due:9, leverage:2, priority:"Low", mins:45}
];
