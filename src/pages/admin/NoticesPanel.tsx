import { FormEvent, useCallback, useEffect, useState } from "react";
import { CheckCircle2, Pencil, Plus, Trash2 } from "lucide-react";
import { type Notice, type NoticeCategory } from "../../data/notices";
import { formatNoticeDate, useNotices } from "../../hooks/useNotices";
import { supabase } from "../../lib/supabase";

interface NoticeForm {
  title: string;
  date: string;
  category: NoticeCategory;
  summary: string;
  featured: boolean;
}

const emptyForm: NoticeForm = { title: "", date: "", category: "General", summary: "", featured: false };
const categories: NoticeCategory[] = ["Admissions", "Academic", "SDC", "Sports", "General"];

function isNoticeCategory(value: string): value is NoticeCategory {
  return categories.some((category) => category === value);
}

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : "An unexpected error occurred.";
}

export default function NoticesPanel() {
  const { refreshNotices: refreshPublicNotices } = useNotices();
  const [form, setForm] = useState<NoticeForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [items, setItems] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!supabase) return;
    setLoading(true);
    try {
      const { data, error } = await supabase.from("notices")
        .select("id, title, date, category, summary, featured, is_demo")
        .order("date", { ascending: false });
      if (error) {
        setErrorMessage(`Unable to load notices: ${error.message}`);
        return;
      }
      setItems((data ?? []).map((notice) => ({
        id: notice.id, title: notice.title, date: notice.date, category: notice.category,
        summary: notice.summary, featured: notice.featured, isDemo: notice.is_demo,
      })));
    } catch (error: unknown) {
      setErrorMessage(`Unable to load notices: ${errorText(error)}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    setSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const values = {
        title: form.title.trim(), date: form.date, category: form.category,
        summary: form.summary.trim(), featured: form.featured, is_demo: false,
      };
      const result = editingId
        ? await supabase.from("notices").update(values).eq("id", editingId).select("id").single()
        : await supabase.from("notices").insert(values).select("id").single();
      if (result.error) {
        setErrorMessage(`Unable to save notice: ${result.error.message}`);
        return;
      }
      setSuccessMessage(editingId ? "Notice updated." : "Notice published.");
      setEditingId(null);
      setForm(emptyForm);
      await refresh();
      await refreshPublicNotices();
    } catch (error: unknown) {
      setErrorMessage(`Unable to save notice: ${errorText(error)}`);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (notice: Notice) => {
    if (!supabase || !window.confirm(`Delete "${notice.title}"? This cannot be undone.`)) return;
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const { error } = await supabase.from("notices").delete().eq("id", notice.id).select("id").single();
      if (error) {
        setErrorMessage(`Unable to delete notice: ${error.message}`);
        return;
      }
      setSuccessMessage("Notice deleted.");
      await refresh();
      await refreshPublicNotices();
    } catch (error: unknown) {
      setErrorMessage(`Unable to delete notice: ${errorText(error)}`);
    }
  };

  const edit = (notice: Notice) => {
    setEditingId(notice.id);
    setForm({ title: notice.title, date: notice.date, category: notice.category, summary: notice.summary, featured: Boolean(notice.featured) });
    setErrorMessage(null);
    setSuccessMessage(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="admin-layout">
      <form className="form-card" onSubmit={save}>
        <h2>{editingId ? "Edit notice" : "Write a notice"}</h2>
        {editingId && items.find((item) => item.id === editingId)?.isDemo && <p className="demo-explainer">Saving this sample will mark it as a live notice.</p>}
        <label>Title<input required maxLength={120} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
        <label>Publish date<input type="date" required value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} /></label>
        <label>Category<select value={form.category} onChange={(event) => { if (isNoticeCategory(event.target.value)) setForm({ ...form, category: event.target.value }); }}>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
        <label>Notice details<textarea required maxLength={1000} rows={5} value={form.summary} onChange={(event) => setForm({ ...form, summary: event.target.value })} /></label>
        <label className="checkbox-label"><input type="checkbox" checked={form.featured} onChange={(event) => setForm({ ...form, featured: event.target.checked })} /> Feature in the home-page announcement strip</label>
        <div className="button-row">
          <button className="button button-primary" type="submit" disabled={saving}>{saving ? "Saving…" : editingId ? "Save changes" : "Publish notice"}</button>
          {editingId && <button className="button button-outline" type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel</button>}
        </div>
      </form>
      <div className="admin-notices">
        <div className="admin-list-heading"><h2>Published notices</h2><button className="button button-outline" type="button" onClick={() => { setEditingId(null); setForm(emptyForm); }}><Plus size={17} /> New notice</button></div>
        {errorMessage && <div className="notice-alert" role="alert">{errorMessage}</div>}
        {successMessage && <div className="success-alert" role="status"><CheckCircle2 size={18} />{successMessage}</div>}
        {loading && <p role="status">Loading notices…</p>}
        {!loading && items.length === 0 && <p>No notices have been published yet.</p>}
        {items.map((notice) => (
          <article className="admin-notice" key={notice.id}>
            <div><div className="notice-meta"><span className={`badge badge-${notice.category.toLowerCase()}`}>{notice.category}</span>{notice.isDemo && <span className="badge badge-demo">Demo</span>}</div><h3>{notice.title}</h3><time>{formatNoticeDate(notice.date, notice.isDemo)}</time><p>{notice.summary}</p></div>
            <div className="admin-actions">
              <button type="button" aria-label={`Edit ${notice.title}`} onClick={() => edit(notice)}><Pencil size={17} /></button>
              <button type="button" aria-label={`Delete ${notice.title}`} onClick={() => void remove(notice)}><Trash2 size={17} /></button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
