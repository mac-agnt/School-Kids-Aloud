/* The School Kids Aloud modules and their tabs. The rail, breadcrumbs and
   router all read this list, so a tab is added in one place. */

export type SkaTab = [id: string, label: string];
export interface SkaModule {
  page: string;
  label: string;
  icon: string;
  tabs: SkaTab[];
}

export const SKA_MODULES: SkaModule[] = [
  { page: "Admissions", label: "Admissions", icon: "admissions",
    tabs: [["overview", "Overview"], ["enquiries", "Enquiries"], ["waitlists", "Waiting lists"], ["offers", "Offers"], ["registration", "Registration"], ["onboarding", "Onboarding"]] },
  { page: "Childcare", label: "Childcare", icon: "childcare",
    tabs: [["centres", "Centres"], ["attendance", "Attendance"], ["collections", "School collections"], ["camps", "Camps"], ["dailycare", "Daily care"], ["compliance", "Compliance"]] },
  { page: "People", label: "People", icon: "people",
    tabs: [["team", "Team"], ["rotas", "Rotas"], ["leave", "Leave"], ["timesheets", "Timesheets"], ["training", "Training"], ["recruitment", "Recruitment"]] },
  { page: "Marketing", label: "Marketing", icon: "marketing",
    tabs: [["campaigns", "Campaigns"], ["audiences", "Audiences"], ["communications", "Communications"], ["templates", "Templates"], ["performance", "Performance"]] },
  { page: "Finance", label: "Finance", icon: "finance",
    tabs: [["overview", "Overview"], ["accounts", "Family accounts"], ["fees", "Fees"], ["funding", "Funding"], ["outstanding", "Outstanding payments"]] },
];
export const SKA_PAGES = SKA_MODULES.map((m) => m.page);
export const skaModule = (page: string) => SKA_MODULES.find((m) => m.page === page);

/** Records tabs that School Kids Aloud adds after Ontology, Files, Contacts and Data. */
export const SKA_RECORD_TABS: SkaTab[] = [["families", "Families"], ["children", "Children"], ["employees", "Employees"], ["linked", "Linked records"]];
/** Work tabs added after Tasks, Canvas, Signatures and Calendar. */
export const SKA_WORK_TABS: SkaTab[] = [["automations", "Automations"], ["workflows", "Workflows"]];
/** Dashboards: each one is designed around the decisions its reader makes. */
export const SKA_DASHBOARDS: SkaTab[] = [["executive", "Executive"], ["admissions", "Admissions"], ["centre", "Centre operations"], ["workforce", "Workforce"], ["commercial", "Commercial"], ["compliance", "Compliance"]];

export const SKA_ICONS: Record<string, string> = {
  admissions: "M5 4.5h9l5 5v10a1.5 1.5 0 0 1-1.5 1.5h-12A1.5 1.5 0 0 1 4 19.5V6a1.5 1.5 0 0 1 1-1.5Z M14 4.5V9.5h5 M8 13h8 M8 16.5h5",
  childcare: "M12 10.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z M6.5 20c.6-3.4 2.7-5.5 5.5-5.5s4.9 2.1 5.5 5.5 M4 9.5l2 1.5 M20 9.5l-2 1.5",
  people: "M9 11.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z M16.5 11.5a2.6 2.6 0 1 0 0-5.2 M3 19.5c.8-3 3.1-4.6 6-4.6s5.2 1.6 6 4.6 M16.8 14.9c2 .3 3.5 1.8 4.1 4.6",
  marketing: "M4 10v4a1 1 0 0 0 1 1h2l6 4V5L7 9H5a1 1 0 0 0-1 1Z M16.5 9a4 4 0 0 1 0 6 M19 6.5a7.5 7.5 0 0 1 0 11",
  finance: "M4 7.5h16v10a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5v-10Z M4 7.5 6 4.5h12l2 3 M15.5 13.2h.01 M4 11h16",
};
