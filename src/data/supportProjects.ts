export type ProjectStatus = "Priority" | "Fundraising" | "In Progress" | "Planning";
export interface SupportProject {
  id: string;
  title: string;
  summary: string;
  status: ProjectStatus;
  progress: number;
}

export const supportProjects: SupportProject[] = [
  { id: "classrooms", title: "Classroom Block & Furniture Drive", summary: "Permanent classrooms and adequate desks and chairs for dignified, comfortable learning.", status: "Priority", progress: 20 },
  { id: "books", title: "Textbooks, Readers & Library Corner", summary: "Curriculum textbooks, storybooks and a welcoming corner for independent reading.", status: "Fundraising", progress: 35 },
  { id: "ict", title: "ICT & Solar Power Initiative", summary: "Computers, tablets and reliable solar lighting for learning continuity.", status: "Planning", progress: 10 },
  { id: "welfare", title: "Sports Kits & Learner Welfare", summary: "Sports gear, footwear and appropriate support for learners who need it.", status: "Priority", progress: 25 },
];
