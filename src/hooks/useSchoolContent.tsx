import { createContext, createElement, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import {
  demoDocuments, demoEvents, demoGallery, demoSiteSettings,
  type GalleryImage, type SchoolDocument, type SchoolEvent, type SiteSettings,
} from "../data/siteContent";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

interface SchoolContentState {
  events: SchoolEvent[];
  documents: SchoolDocument[];
  gallery: GalleryImage[];
  settings: SiteSettings;
  isDemo: { events: boolean; documents: boolean; gallery: boolean; settings: boolean };
  errors: { events: string | null; documents: string | null; gallery: string | null; settings: string | null };
  loading: { events: boolean; documents: boolean; gallery: boolean; settings: boolean };
  refreshEvents: () => Promise<void>;
  refreshDocuments: () => Promise<void>;
  refreshGallery: () => Promise<void>;
  refreshSettings: () => Promise<void>;
}

const initialDemo = { events: true, documents: true, gallery: true, settings: true };
const initialErrors = { events: null, documents: null, gallery: null, settings: null };
const initialLoading = { events: isSupabaseConfigured, documents: isSupabaseConfigured, gallery: isSupabaseConfigured, settings: isSupabaseConfigured };
const SchoolContentContext = createContext<SchoolContentState | null>(null);

export function SchoolContentProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState(demoEvents);
  const [documents, setDocuments] = useState(demoDocuments);
  const [gallery, setGallery] = useState(demoGallery);
  const [settings, setSettings] = useState(demoSiteSettings);
  const [isDemo, setIsDemo] = useState<SchoolContentState["isDemo"]>(initialDemo);
  const [errors, setErrors] = useState<SchoolContentState["errors"]>(initialErrors);
  const [loading, setLoading] = useState<SchoolContentState["loading"]>(initialLoading);

  const refreshEvents = useCallback(async () => {
    if (!supabase) return;
    setLoading((current) => ({ ...current, events: true }));
    const { data, error } = await supabase.from("events").select("id, title, date, time, location, category, description, is_demo").order("date", { ascending: true });
    if (error) {
      setEvents(demoEvents);
      setIsDemo((current) => ({ ...current, events: true }));
      setErrors((current) => ({ ...current, events: `Live events could not be loaded: ${error.message}` }));
      setLoading((current) => ({ ...current, events: false }));
      return;
    }
    setEvents(data?.length ? data.map((item) => ({ id: item.id, title: item.title, date: item.date, time: item.time.slice(0, 5), location: item.location, category: item.category, description: item.description, isDemo: item.is_demo })) : demoEvents);
    setIsDemo((current) => ({ ...current, events: !data?.length }));
    setErrors((current) => ({ ...current, events: null }));
    setLoading((current) => ({ ...current, events: false }));
  }, []);

  const refreshDocuments = useCallback(async () => {
    const client = supabase;
    if (!client) return;
    setLoading((current) => ({ ...current, documents: true }));
    const { data, error } = await client.from("documents").select("id, title, category, file_path, is_demo").order("created_at", { ascending: false });
    if (error) {
      setDocuments(demoDocuments);
      setIsDemo((current) => ({ ...current, documents: true }));
      setErrors((current) => ({ ...current, documents: `Live documents could not be loaded: ${error.message}` }));
      setLoading((current) => ({ ...current, documents: false }));
      return;
    }
    setDocuments(data?.length ? data.map((item) => ({
      id: item.id,
      title: item.title,
      category: item.category,
      filePath: item.file_path,
      url: client.storage.from("school-documents").getPublicUrl(item.file_path).data.publicUrl,
      isDemo: item.is_demo,
    })) : demoDocuments);
    setIsDemo((current) => ({ ...current, documents: !data?.length }));
    setErrors((current) => ({ ...current, documents: null }));
    setLoading((current) => ({ ...current, documents: false }));
  }, []);

  const refreshGallery = useCallback(async () => {
    const client = supabase;
    if (!client) return;
    setLoading((current) => ({ ...current, gallery: true }));
    const { data, error } = await client.from("gallery").select("id, title, caption, category, file_path, is_demo").order("created_at", { ascending: false });
    if (error) {
      setGallery(demoGallery);
      setIsDemo((current) => ({ ...current, gallery: true }));
      setErrors((current) => ({ ...current, gallery: `Live gallery could not be loaded: ${error.message}` }));
      setLoading((current) => ({ ...current, gallery: false }));
      return;
    }
    setGallery(data?.length ? data.map((item) => ({
      id: item.id,
      title: item.title,
      caption: item.caption,
      category: item.category,
      filePath: item.file_path,
      url: client.storage.from("school-gallery").getPublicUrl(item.file_path).data.publicUrl,
      isDemo: item.is_demo,
    })) : demoGallery);
    setIsDemo((current) => ({ ...current, gallery: !data?.length }));
    setErrors((current) => ({ ...current, gallery: null }));
    setLoading((current) => ({ ...current, gallery: false }));
  }, []);

  const refreshSettings = useCallback(async () => {
    if (!supabase) return;
    setLoading((current) => ({ ...current, settings: true }));
    const { data, error } = await supabase.from("site_settings").select("announcement_enabled, announcement_message, admissions_open, admissions_note").eq("id", 1).maybeSingle();
    if (error) {
      setSettings(demoSiteSettings);
      setIsDemo((current) => ({ ...current, settings: true }));
      setErrors((current) => ({ ...current, settings: `Live site settings could not be loaded: ${error.message}` }));
      setLoading((current) => ({ ...current, settings: false }));
      return;
    }
    setSettings(data ? {
      announcementEnabled: data.announcement_enabled,
      announcementMessage: data.announcement_message,
      admissionsOpen: data.admissions_open,
      admissionsNote: data.admissions_note,
    } : demoSiteSettings);
    setIsDemo((current) => ({ ...current, settings: !data }));
    setErrors((current) => ({ ...current, settings: null }));
    setLoading((current) => ({ ...current, settings: false }));
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    void Promise.all([refreshEvents(), refreshDocuments(), refreshGallery(), refreshSettings()]).catch((reason: unknown) => {
      const message = reason instanceof Error ? reason.message : "An unexpected error occurred.";
      setEvents(demoEvents);
      setDocuments(demoDocuments);
      setGallery(demoGallery);
      setSettings(demoSiteSettings);
      setIsDemo(initialDemo);
      setErrors({
        events: `Live events could not be loaded: ${message}`,
        documents: `Live documents could not be loaded: ${message}`,
        gallery: `Live gallery could not be loaded: ${message}`,
        settings: `Live site settings could not be loaded: ${message}`,
      });
      setLoading({ events: false, documents: false, gallery: false, settings: false });
    });
  }, [refreshDocuments, refreshEvents, refreshGallery, refreshSettings]);

  return createElement(SchoolContentContext.Provider, {
    value: { events, documents, gallery, settings, isDemo, errors, loading, refreshEvents, refreshDocuments, refreshGallery, refreshSettings },
  }, children);
}

export function useSchoolContent(): SchoolContentState {
  const state = useContext(SchoolContentContext);
  if (!state) throw new Error("useSchoolContent must be used within a SchoolContentProvider.");
  return state;
}

export async function submitInquiry(inquiry: {
  name: string;
  contact: string;
  learnerName?: string;
  stage?: string;
  subject: string;
  message: string;
  source: "admissions" | "contact";
}): Promise<void> {
  if (!supabase) throw new Error("Enquiry submission is unavailable because Supabase is not configured.");
  const { error } = await supabase.from("inquiries").insert({
    name: inquiry.name.trim(),
    contact: inquiry.contact.trim(),
    learner_name: inquiry.learnerName?.trim() || null,
    stage: inquiry.stage || null,
    subject: inquiry.subject.trim(),
    message: inquiry.message.trim(),
    source: inquiry.source,
  });
  if (error) throw new Error(error.message);
}
