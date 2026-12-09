export type EventCategory = "Academic" | "Sports" | "Cultural" | "Community" | "General";
export type DocumentCategory = "Admissions" | "Fees" | "Circulars" | "Academics";
export type GalleryCategory = "Sports" | "Academics" | "Cultural" | "Campus";
export type InquirySource = "admissions" | "contact";
export type InquiryStatus = "Pending" | "Contacted" | "Resolved";

export interface SchoolEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  location: string;
  category: EventCategory;
  description: string;
  isDemo?: boolean;
}

export interface SchoolDocument {
  id: string;
  title: string;
  category: DocumentCategory;
  filePath: string | null;
  url: string | null;
  isDemo?: boolean;
}

export interface GalleryImage {
  id: string;
  title: string;
  caption: string;
  category: GalleryCategory;
  filePath: string | null;
  url: string;
  isDemo?: boolean;
}

export interface SiteSettings {
  announcementEnabled: boolean;
  announcementMessage: string;
  admissionsOpen: boolean;
  admissionsNote: string;
}

export interface Inquiry {
  id: string;
  name: string;
  contact: string;
  learnerName: string | null;
  stage: string | null;
  subject: string;
  message: string;
  source: InquirySource;
  status: InquiryStatus;
  createdAt: string;
}

export function getLocalDateString(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export const demoEvents: SchoolEvent[] = [
  { id: "demo-event-1", title: "Term opening", date: "2027-01-12", time: "07:30", location: "School campus", category: "Academic", description: "Sample term opening date. Confirm the official school calendar before relying on this information.", isDemo: true },
  { id: "demo-event-2", title: "Inter-house sports programme", date: "2027-02-05", time: "09:00", location: "School grounds", category: "Sports", description: "Sample sports programme. Confirm event arrangements with the school office.", isDemo: true },
  { id: "demo-event-3", title: "Cultural celebration", date: "2026-03-20", time: "10:00", location: "School assembly area", category: "Cultural", description: "A sample past event shown to illustrate the events calendar.", isDemo: true },
];

export const demoDocuments: SchoolDocument[] = [
  { id: "demo-document-1", title: "Admissions document checklist", category: "Admissions", filePath: null, url: null, isDemo: true },
  { id: "demo-document-2", title: "Academic information circular", category: "Academics", filePath: null, url: null, isDemo: true },
];

export const demoGallery: GalleryImage[] = [
  { id: "demo-gallery-1", title: "School community", caption: "A moment together on the school grounds.", category: "Campus", filePath: null, url: "/assets/kubatana-school-community.png", isDemo: true },
  { id: "demo-gallery-2", title: "Outdoor learning", caption: "Learners studying together outside the classroom.", category: "Academics", filePath: null, url: "/assets/kubatana-outdoor-learning.png", isDemo: true },
  { id: "demo-gallery-3", title: "A day at school", caption: "Learners arriving for a school day.", category: "Cultural", filePath: null, url: "/assets/kubatana-school-day.png", isDemo: true },
];

export const demoSiteSettings: SiteSettings = {
  announcementEnabled: true,
  announcementMessage: "Demo announcement: please confirm current school updates with the official school office.",
  admissionsOpen: true,
  admissionsNote: "Demo status — contact the school office to confirm current availability.",
};
