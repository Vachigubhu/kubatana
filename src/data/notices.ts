export type NoticeCategory = "Academic" | "SDC" | "Sports" | "Admissions" | "General";
export interface Notice {
  id: string;
  title: string;
  date: string;
  category: NoticeCategory;
  summary: string;
  featured?: boolean;
  isDemo?: boolean;
}

export const notices: Notice[] = [
  { id: "demo-sports", title: "Inter-house sports programme", date: "2027-02-05", category: "Sports", summary: "DEMO SAMPLE — Replace with the approved sports schedule and learner guidance.", isDemo: true },
  { id: "demo-sdc", title: "School Development Committee meeting", date: "2027-01-20", category: "SDC", summary: "DEMO SAMPLE — Replace with the confirmed SDC meeting date, time and venue.", featured: true, isDemo: true },
  { id: "demo-ecd", title: "ECD A and B enrolment enquiries", date: "2027-01-15", category: "Admissions", summary: "DEMO SAMPLE — Replace with confirmed enrolment dates and official school office guidance.", featured: true, isDemo: true },
  { id: "demo-term", title: "Term opening arrangements", date: "2027-01-12", category: "Academic", summary: "DEMO SAMPLE — Replace with verified reporting times, book requirements and uniform arrangements.", featured: true, isDemo: true },
];
