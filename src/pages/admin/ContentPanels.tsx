import { FormEvent, useCallback, useEffect, useState } from "react";
import { CheckCircle2, ExternalLink, Trash2 } from "lucide-react";
import {
  getLocalDateString, type DocumentCategory, type EventCategory, type GalleryCategory, type Inquiry, type InquiryStatus,
  type SchoolEvent, type SiteSettings,
} from "../../data/siteContent";
import { useSchoolContent } from "../../hooks/useSchoolContent";
import { supabase } from "../../lib/supabase";

const eventCategories: EventCategory[] = ["Academic", "Sports", "Cultural", "Community", "General"];
const documentCategories: DocumentCategory[] = ["Admissions", "Fees", "Circulars", "Academics"];
const galleryCategories: GalleryCategory[] = ["Sports", "Academics", "Cultural", "Campus"];
const inquiryStatuses: InquiryStatus[] = ["Pending", "Contacted", "Resolved"];
const maxPdfSize = 10 * 1024 * 1024;
const maxImageSize = 5 * 1024 * 1024;

function getError(error: unknown): string {
  return error instanceof Error ? error.message : "An unexpected error occurred.";
}

function Feedback({ error, success }: { error: string | null; success: string | null }) {
  return <>
    {error && <div className="notice-alert" role="alert">{error}</div>}
    {success && <div className="success-alert" role="status"><CheckCircle2 size={18} />{success}</div>}
  </>;
}

export function EventsPanel() {
  const { events, isDemo, errors, loading, refreshEvents } = useSchoolContent();
  const [form, setForm] = useState({ title: "", date: "", time: "", location: "", category: "General" as EventCategory, description: "" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const today = getLocalDateString();
  const upcoming = events.filter((item) => item.date >= today).sort((a, b) => a.date.localeCompare(b.date));
  const past = events.filter((item) => item.date < today).sort((a, b) => b.date.localeCompare(a.date));

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    setSaving(true); setError(null); setSuccess(null);
    try {
      const values = { ...form, title: form.title.trim(), location: form.location.trim(), description: form.description.trim(), is_demo: false };
      const result = editingId
        ? await supabase.from("events").update(values).eq("id", editingId).select("id").single()
        : await supabase.from("events").insert(values).select("id").single();
      if (result.error) { setError(`Unable to save event: ${result.error.message}`); return; }
      setSuccess(editingId ? "Event updated." : "Event created.");
      setEditingId(null);
      setForm({ title: "", date: "", time: "", location: "", category: "General", description: "" });
      await refreshEvents();
    } catch (reason: unknown) {
      setError(`Unable to save event: ${getError(reason)}`);
    } finally { setSaving(false); }
  };

  const remove = async (item: SchoolEvent) => {
    if (!supabase || item.isDemo || !window.confirm(`Delete "${item.title}"?`)) return;
    setError(null); setSuccess(null);
    try {
      const { error: deleteError } = await supabase.from("events").delete().eq("id", item.id);
      if (deleteError) { setError(`Unable to delete event: ${deleteError.message}`); return; }
      setSuccess("Event deleted.");
      await refreshEvents();
    } catch (reason: unknown) {
      setError(`Unable to delete event: ${getError(reason)}`);
    }
  };

  const edit = (item: SchoolEvent) => {
    if (item.isDemo) return;
    setEditingId(item.id);
    setForm({ title: item.title, date: item.date, time: item.time, location: item.location, category: item.category, description: item.description });
  };

  const eventList = (label: string, items: SchoolEvent[]) => <section className="content-list-section">
    <h3>{label}</h3>
    {loading.events && <p role="status">Loading events…</p>}
    {!loading.events && !items.length && <p className="empty-state">No {label.toLowerCase()} events.</p>}
    {items.map((item) => <article className="content-row" key={item.id}>
      <div><div className="notice-meta"><span className="badge">{item.category}</span>{item.isDemo && <span className="badge badge-demo">Demo</span>}</div><h4>{item.title}</h4><p>{new Date(`${item.date}T00:00:00`).toLocaleDateString()} · {item.time} · {item.location}</p><p>{item.description}</p></div>
      <div className="admin-actions"><button type="button" aria-label={`Edit ${item.title}`} disabled={item.isDemo} onClick={() => edit(item)}>Edit</button><button type="button" aria-label={`Delete ${item.title}`} disabled={item.isDemo} onClick={() => void remove(item)}><Trash2 size={17} /></button></div>
    </article>)}
  </section>;

  return <div className="module-layout">
    <form className="form-card module-form" onSubmit={save}>
      <h2>{editingId ? "Edit event" : "Add event"}</h2>
      <label>Event title<input required maxLength={120} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
      <div className="form-pair"><label>Date<input required type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></label><label>Time<input required type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} /></label></div>
      <label>Location<input required maxLength={120} value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></label>
      <label>Category<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as EventCategory })}>{eventCategories.map((category) => <option key={category}>{category}</option>)}</select></label>
      <label>Description<textarea required maxLength={1000} rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></label>
      <div className="button-row"><button className="button button-primary" type="submit" disabled={saving}>{saving ? "Saving…" : editingId ? "Save changes" : "Create event"}</button>{editingId && <button className="button button-outline" type="button" onClick={() => { setEditingId(null); setForm({ title: "", date: "", time: "", location: "", category: "General", description: "" }); }}>Cancel</button>}</div>
    </form>
    <div><Feedback error={error || errors.events} success={success} />{isDemo.events && <p className="demo-explainer">Sample event listings are shown until school events are published.</p>}{eventList("Upcoming events", upcoming)}{eventList("Past events", past)}</div>
  </div>;
}

export function DocumentsPanel() {
  const { documents, isDemo, errors, loading, refreshDocuments } = useSchoolContent();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<DocumentCategory>("Admissions");
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const upload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase || !file) return;
    const validType = file.type === "application/pdf" && file.name.toLowerCase().endsWith(".pdf");
    if (!validType) { setError("Choose a valid PDF file."); return; }
    if (file.size > maxPdfSize) { setError("PDF files must be 10 MB or smaller."); return; }
    setSaving(true); setError(null); setSuccess(null);
    const filePath = `${crypto.randomUUID()}-${file.name.replace(/[^\w.-]/g, "_")}`;
    try {
      const { error: uploadError } = await supabase.storage.from("school-documents").upload(filePath, file, { contentType: "application/pdf", upsert: false });
      if (uploadError) { setError(`Unable to upload PDF: ${uploadError.message}`); return; }
      const { error: insertError } = await supabase.from("documents").insert({ title: title.trim(), category, file_path: filePath, is_demo: false });
      if (insertError) {
        const { error: cleanupError } = await supabase.storage.from("school-documents").remove([filePath]);
        setError(`Unable to save document: ${insertError.message}${cleanupError ? ` The uploaded file also could not be removed: ${cleanupError.message}` : ""}`);
        return;
      }
      setTitle(""); setFile(null);
      const input = document.getElementById("document-file") as HTMLInputElement | null;
      if (input) input.value = "";
      setSuccess("Document uploaded.");
      await refreshDocuments();
    } catch (reason: unknown) { setError(`Unable to upload document: ${getError(reason)}`); }
    finally { setSaving(false); }
  };

  const remove = async (item: typeof documents[number]) => {
    if (!supabase || item.isDemo || !window.confirm(`Delete "${item.title}"?`)) return;
    setError(null); setSuccess(null);
    try {
      const { error: rowError } = await supabase.from("documents").delete().eq("id", item.id);
      if (rowError) { setError(`Unable to delete document: ${rowError.message}`); return; }
      const { error: fileError } = item.filePath
        ? await supabase.storage.from("school-documents").remove([item.filePath])
        : { error: null };
      if (fileError) setError(`Document record deleted, but its storage file could not be removed: ${fileError.message}`);
      else setSuccess("Document deleted.");
      await refreshDocuments();
    } catch (reason: unknown) {
      setError(`Unable to delete document: ${getError(reason)}`);
    }
  };

  return <div className="module-layout">
    <form className="form-card module-form" onSubmit={(e) => void upload(e)}>
      <h2>Upload a PDF</h2>
      <p>PDF only, maximum 10 MB.</p>
      <label>Document title<input required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
      <label>Category<select value={category} onChange={(e) => setCategory(e.target.value as DocumentCategory)}>{documentCategories.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>PDF file<input id="document-file" type="file" accept=".pdf,application/pdf" required onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></label>
      <button className="button button-primary" type="submit" disabled={saving || !file}>{saving ? "Uploading…" : "Upload document"}</button>
    </form>
    <div><Feedback error={error || errors.documents} success={success} />{isDemo.documents && <p className="demo-explainer">Demo document titles are shown until official PDFs are uploaded.</p>}
      <div className="content-list-section"><h3>Published documents</h3>{loading.documents && <p role="status">Loading documents…</p>}{documents.map((item) => <article className="content-row" key={item.id}><div><div className="notice-meta"><span className="badge">{item.category}</span>{item.isDemo && <span className="badge badge-demo">Demo</span>}</div><h4>{item.title}</h4>{item.url ? <a className="text-link" href={item.url} target="_blank" rel="noreferrer">Preview / download <ExternalLink size={16} /></a> : <p>Official PDF will be available here when uploaded.</p>}</div><button className="icon-action danger" type="button" disabled={item.isDemo} aria-label={`Delete ${item.title}`} onClick={() => void remove(item)}><Trash2 size={17} /></button></article>)}</div>
    </div>
  </div>;
}

export function GalleryPanel() {
  const { gallery, isDemo, errors, loading, refreshGallery } = useSchoolContent();
  const [title, setTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [category, setCategory] = useState<GalleryCategory>("Campus");
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const upload = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase || !file) return;
    const allowed = new Map([["image/jpeg", [".jpg", ".jpeg"]], ["image/png", [".png"]], ["image/webp", [".webp"]]]);
    const expectedExtensions = allowed.get(file.type);
    if (!expectedExtensions || !expectedExtensions.some((extension) => file.name.toLowerCase().endsWith(extension))) { setError("Choose a JPG, PNG, or WebP image file."); return; }
    if (file.size > maxImageSize) { setError("Images must be 5 MB or smaller."); return; }
    setSaving(true); setError(null); setSuccess(null);
    const filePath = `${crypto.randomUUID()}-${file.name.replace(/[^\w.-]/g, "_")}`;
    try {
      const { error: uploadError } = await supabase.storage.from("school-gallery").upload(filePath, file, { contentType: file.type, upsert: false });
      if (uploadError) { setError(`Unable to upload image: ${uploadError.message}`); return; }
      const { error: insertError } = await supabase.from("gallery").insert({ title: title.trim(), caption: caption.trim(), category, file_path: filePath, is_demo: false });
      if (insertError) {
        const { error: cleanupError } = await supabase.storage.from("school-gallery").remove([filePath]);
        setError(`Unable to save gallery image: ${insertError.message}${cleanupError ? ` The uploaded file also could not be removed: ${cleanupError.message}` : ""}`);
        return;
      }
      setTitle(""); setCaption(""); setFile(null);
      const input = document.getElementById("gallery-file") as HTMLInputElement | null;
      if (input) input.value = "";
      setSuccess("Image uploaded.");
      await refreshGallery();
    } catch (reason: unknown) { setError(`Unable to upload image: ${getError(reason)}`); }
    finally { setSaving(false); }
  };

  const remove = async (item: typeof gallery[number]) => {
    if (!supabase || item.isDemo || !window.confirm(`Delete "${item.title}"?`)) return;
    setError(null); setSuccess(null);
    try {
      const { error: rowError } = await supabase.from("gallery").delete().eq("id", item.id);
      if (rowError) { setError(`Unable to delete image: ${rowError.message}`); return; }
      const { error: fileError } = item.filePath
        ? await supabase.storage.from("school-gallery").remove([item.filePath])
        : { error: null };
      if (fileError) setError(`Gallery record deleted, but its storage file could not be removed: ${fileError.message}`);
      else setSuccess("Image deleted.");
      await refreshGallery();
    } catch (reason: unknown) {
      setError(`Unable to delete image: ${getError(reason)}`);
    }
  };

  return <div className="module-layout">
    <form className="form-card module-form" onSubmit={(e) => void upload(e)}>
      <h2>Upload an image</h2><p>JPG, PNG, or WebP, maximum 5 MB.</p>
      <label>Title<input required maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} /></label>
      <label>Caption<input maxLength={250} value={caption} onChange={(e) => setCaption(e.target.value)} /></label>
      <label>Category<select value={category} onChange={(e) => setCategory(e.target.value as GalleryCategory)}>{galleryCategories.map((item) => <option key={item}>{item}</option>)}</select></label>
      <label>Image<input id="gallery-file" type="file" accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" required onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></label>
      <button className="button button-primary" type="submit" disabled={saving || !file}>{saving ? "Uploading…" : "Upload image"}</button>
    </form>
    <div><Feedback error={error || errors.gallery} success={success} />{isDemo.gallery && <p className="demo-explainer">Illustrative images are shown until consented school photographs are uploaded.</p>}
      {loading.gallery && <p role="status">Loading gallery…</p>}<div className="admin-gallery-grid">{gallery.map((item) => <article className="admin-gallery-card" key={item.id}><img src={item.url} alt={item.title} /><div><div className="notice-meta"><span className="badge">{item.category}</span>{item.isDemo && <span className="badge badge-demo">Demo</span>}</div><h4>{item.title}</h4><p>{item.caption}</p><button className="icon-action danger" type="button" disabled={item.isDemo} aria-label={`Delete ${item.title}`} onClick={() => void remove(item)}><Trash2 size={17} /> Delete</button></div></article>)}</div>
    </div>
  </div>;
}

export function InquiriesPanel() {
  const [items, setItems] = useState<Inquiry[]>([]);
  const [filter, setFilter] = useState<InquiryStatus | "All">("Pending");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    try {
      const { data, error: loadError } = await supabase.from("inquiries")
        .select("id, name, contact, learner_name, stage, subject, message, source, status, created_at")
        .order("created_at", { ascending: false });
      if (loadError) setError(`Unable to load inquiries: ${loadError.message}`);
      else {
        setItems((data ?? []).map((item) => ({
          id: item.id, name: item.name, contact: item.contact, learnerName: item.learner_name,
          stage: item.stage, subject: item.subject, message: item.message, source: item.source,
          status: item.status, createdAt: item.created_at,
        })));
        setError(null);
      }
    } catch (reason: unknown) {
      setError(`Unable to load inquiries: ${getError(reason)}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const updateStatus = async (item: Inquiry, status: InquiryStatus) => {
    if (!supabase) return;
    setError(null); setSuccess(null);
    try {
      const { error: updateError } = await supabase.from("inquiries").update({ status }).eq("id", item.id);
      if (updateError) { setError(`Unable to update inquiry: ${updateError.message}`); return; }
      setSuccess("Inquiry status updated.");
      await refresh();
    } catch (reason: unknown) {
      setError(`Unable to update inquiry: ${getError(reason)}`);
    }
  };

  const remove = async (item: Inquiry) => {
    if (!supabase || !window.confirm(`Delete the inquiry from ${item.name}?`)) return;
    setError(null); setSuccess(null);
    try {
      const { error: deleteError } = await supabase.from("inquiries").delete().eq("id", item.id);
      if (deleteError) { setError(`Unable to delete inquiry: ${deleteError.message}`); return; }
      setSuccess("Inquiry deleted.");
      await refresh();
    } catch (reason: unknown) {
      setError(`Unable to delete inquiry: ${getError(reason)}`);
    }
  };

  const visible = filter === "All" ? items : items.filter((item) => item.status === filter);
  return <div className="inquiries-panel">
    <Feedback error={error} success={success} />
    <label className="filter-select">Filter by status<select value={filter} onChange={(e) => setFilter(e.target.value as InquiryStatus | "All")}><option>All</option>{inquiryStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
    {loading && <p role="status">Loading inquiries…</p>}
    {!loading && visible.length === 0 && <p className="empty-state">No {filter === "All" ? "" : `${filter.toLowerCase()} `}inquiries found.</p>}
    <div className="inquiry-list">{visible.map((item) => <article className="inquiry-card" key={item.id}>
      <div className="inquiry-heading"><div><div className="notice-meta"><span className="badge">{item.source}</span><span className="badge badge-status">{item.status}</span></div><h3>{item.subject}</h3><p><strong>{item.name}</strong> · {item.contact}</p>{item.learnerName && <p>Learner: {item.learnerName}{item.stage ? ` · ${item.stage}` : ""}</p>}</div><time>{new Date(item.createdAt).toLocaleString()}</time></div>
      <p>{item.message}</p>
      <div className="inquiry-controls"><label>Update status<select value={item.status} onChange={(e) => void updateStatus(item, e.target.value as InquiryStatus)}>{inquiryStatuses.map((status) => <option key={status}>{status}</option>)}</select></label><button className="icon-action danger" type="button" aria-label={`Delete inquiry from ${item.name}`} onClick={() => void remove(item)}><Trash2 size={17} /> Delete</button></div>
    </article>)}</div>
  </div>;
}

export function SettingsPanel() {
  const { settings, isDemo, errors, refreshSettings } = useSchoolContent();
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => { setForm(settings); }, [settings]);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    setSaving(true); setError(null); setSuccess(null);
    try {
      const { error: saveError } = await supabase.from("site_settings").upsert({
        id: 1,
        announcement_enabled: form.announcementEnabled,
        announcement_message: form.announcementMessage.trim(),
        admissions_open: form.admissionsOpen,
        admissions_note: form.admissionsNote.trim(),
      });
      if (saveError) setError(`Unable to save site settings: ${saveError.message}`);
      else { setSuccess("Site settings saved."); await refreshSettings(); }
    } catch (reason: unknown) {
      setError(`Unable to save site settings: ${getError(reason)}`);
    } finally {
      setSaving(false);
    }
  };

  return <div className="settings-panel">
    <Feedback error={error || errors.settings} success={success} />
    {isDemo.settings && <p className="demo-explainer">Demo settings are active until the school saves its live site settings.</p>}
    <form className="form-card settings-form" onSubmit={(e) => void save(e)}>
      <section><h2>Urgent top announcement banner</h2><label className="toggle-row"><input type="checkbox" checked={form.announcementEnabled} onChange={(e) => setForm({ ...form, announcementEnabled: e.target.checked })} /><span>Show the announcement banner site-wide</span></label><label>Banner message<input maxLength={240} required value={form.announcementMessage} onChange={(e) => setForm({ ...form, announcementMessage: e.target.value })} /></label></section>
      <section><h2>Admissions status</h2><label className="toggle-row"><input type="checkbox" checked={form.admissionsOpen} onChange={(e) => setForm({ ...form, admissionsOpen: e.target.checked })} /><span>Admissions are open</span></label><label>Short intake note<input maxLength={240} required value={form.admissionsNote} onChange={(e) => setForm({ ...form, admissionsNote: e.target.value })} /></label></section>
      <button className="button button-primary" type="submit" disabled={saving}>{saving ? "Saving…" : "Save site settings"}</button>
    </form>
  </div>;
}
