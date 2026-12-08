import { FormEvent, useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { CheckCircle2, LogOut, Pencil, Plus, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { type Notice, type NoticeCategory } from "../data/notices";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import { formatNoticeDate } from "../hooks/useNotices";
import { PageTitle } from "../ui/PageTitle";

type AdminStatus = "loading" | "signedOut" | "checking" | "staff" | "notStaff";

interface NoticeForm {
  title: string;
  date: string;
  category: NoticeCategory;
  summary: string;
  featured: boolean;
}

const emptyForm: NoticeForm = {
  title: "",
  date: "",
  category: "General",
  summary: "",
  featured: false,
};

const categories: NoticeCategory[] = ["Admissions", "Academic", "SDC", "Sports", "General"];

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : "An unexpected error occurred.";
}

function isNoticeCategory(value: string): value is NoticeCategory {
  return categories.some((category) => category === value);
}

export default function Admin() {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AdminStatus>(isSupabaseConfigured ? "loading" : "signedOut");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [form, setForm] = useState<NoticeForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [items, setItems] = useState<Notice[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session?.user ?? null);
      setStatus(session?.user ? "checking" : "signedOut");
      setErrorMessage(null);
    });

    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) {
        setErrorMessage(`Unable to check sign-in status: ${error.message}`);
        setStatus("signedOut");
        return;
      }
      const sessionUser = data.session?.user ?? null;
      setUser(sessionUser);
      setStatus(sessionUser ? "checking" : "signedOut");
    }).catch((error: unknown) => {
      if (!active) return;
      setErrorMessage(`Unable to check sign-in status: ${messageFromError(error)}`);
      setStatus("signedOut");
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const client = supabase;
    if (!client || !user) return;
    let active = true;
    setStatus("checking");
    void (async () => {
      try {
        const { data, error } = await client.from("staff_users").select("user_id").eq("user_id", user.id).maybeSingle();
        if (!active) return;
        if (error) {
          setErrorMessage(`Unable to verify staff access: ${error.message}`);
          setStatus("notStaff");
          return;
        }
        setStatus(data ? "staff" : "notStaff");
      } catch (error: unknown) {
        if (!active) return;
        setErrorMessage(`Unable to verify staff access: ${messageFromError(error)}`);
        setStatus("notStaff");
      }
    })();

    return () => {
      active = false;
    };
  }, [user]);

  const refreshNotices = useCallback(async () => {
    const client = supabase;
    if (!client) return;
    setLoadingItems(true);
    setErrorMessage(null);
    try {
      const { data, error } = await client
        .from("notices")
        .select("id, title, date, category, summary, featured, is_demo")
        .order("date", { ascending: false });
      if (error) {
        setErrorMessage(`Unable to load notices: ${error.message}`);
        return;
      }
      setItems((data ?? []).map((notice) => ({
        id: notice.id,
        title: notice.title,
        date: notice.date,
        category: notice.category,
        summary: notice.summary,
        featured: notice.featured,
        isDemo: notice.is_demo,
      })));
    } catch (error: unknown) {
      setErrorMessage(`Unable to load notices: ${messageFromError(error)}`);
    } finally {
      setLoadingItems(false);
    }
  }, []);

  useEffect(() => {
    if (status === "staff") void refreshNotices();
  }, [status, refreshNotices]);

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    setErrorMessage(null);
    setSaving(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setErrorMessage(`Sign-in failed: ${error.message}`);
    } catch (error: unknown) {
      setErrorMessage(`Sign-in failed: ${messageFromError(error)}`);
    } finally {
      setSaving(false);
    }
  };

  const signOut = async () => {
    if (!supabase) return;
    try {
      const { error } = await supabase.auth.signOut();
      if (error) setErrorMessage(`Sign-out failed: ${error.message}`);
    } catch (error: unknown) {
      setErrorMessage(`Sign-out failed: ${messageFromError(error)}`);
    }
  };

  const saveNotice = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!supabase) return;
    setSaving(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const values = {
        title: form.title.trim(),
        date: form.date,
        category: form.category,
        summary: form.summary.trim(),
        featured: form.featured,
        is_demo: false,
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
      await refreshNotices();
    } catch (error: unknown) {
      setErrorMessage(`Unable to save notice: ${messageFromError(error)}`);
    } finally {
      setSaving(false);
    }
  };

  const editNotice = (notice: Notice) => {
    setEditingId(notice.id);
    setForm({
      title: notice.title,
      date: notice.date,
      category: notice.category,
      summary: notice.summary,
      featured: Boolean(notice.featured),
    });
    setErrorMessage(null);
    setSuccessMessage(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteNotice = async (notice: Notice) => {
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
      await refreshNotices();
    } catch (error: unknown) {
      setErrorMessage(`Unable to delete notice: ${messageFromError(error)}`);
    }
  };

  return (
    <>
      <PageTitle eyebrow="Staff area" title="Manage school notices" text="Sign in with an authorized staff account to publish and update notices." />
      <section className="section">
        <div className="container admin-container">
          {!isSupabaseConfigured && (
            <div className="notice-alert" role="alert">
              Supabase is not configured. Copy <code>.env.example</code> to <code>.env.local</code>, add your Supabase project URL and anon key, then restart the dev server. See the README for database setup.
            </div>
          )}
          {errorMessage && <div className="notice-alert" role="alert">{errorMessage}</div>}
          {successMessage && <div className="success-alert" role="status"><CheckCircle2 size={18} />{successMessage}</div>}
          {(status === "loading" || status === "checking") && <p role="status">Checking staff access…</p>}
          {isSupabaseConfigured && status === "signedOut" && (
            <form className="form-card admin-login" onSubmit={signIn}>
              <h2>Staff sign in</h2>
              <p>Access is limited to accounts authorized by the school administrator.</p>
              <label>Email<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
              <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
              <button className="button button-primary" disabled={saving} type="submit">{saving ? "Signing in…" : "Sign in"}</button>
            </form>
          )}
          {isSupabaseConfigured && status === "notStaff" && (
            <div className="form-card admin-login">
              <h2>Staff access required</h2>
              <p>This account is not authorized to manage notices. Ask the Supabase project administrator to add it to the staff list.</p>
              <button className="button button-primary" type="button" onClick={() => void signOut()}>Sign out</button>
            </div>
          )}
          {isSupabaseConfigured && status === "staff" && (
            <>
              <div className="admin-toolbar"><div><p className="eyebrow">Signed in as</p><strong>{user?.email}</strong></div><button className="button button-outline" type="button" onClick={() => void signOut()}><LogOut size={17} /> Sign out</button></div>
              <div className="admin-layout">
                <form className="form-card" onSubmit={saveNotice}>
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
                  {loadingItems && <p role="status">Loading notices…</p>}
                  {!loadingItems && items.length === 0 && <p>No notices have been published yet.</p>}
                  {items.map((notice) => (
                    <article className="admin-notice" key={notice.id}>
                      <div><div className="notice-meta"><span className={`badge badge-${notice.category.toLowerCase()}`}>{notice.category}</span>{notice.isDemo && <span className="badge badge-demo">Demo</span>}</div><h3>{notice.title}</h3><time>{formatNoticeDate(notice.date, notice.isDemo)}</time><p>{notice.summary}</p></div>
                      <div className="admin-actions"><button type="button" aria-label={`Edit ${notice.title}`} onClick={() => editNotice(notice)}><Pencil size={17} /></button><button type="button" aria-label={`Delete ${notice.title}`} onClick={() => void deleteNotice(notice)}><Trash2 size={17} /></button></div>
                    </article>
                  ))}
                </div>
              </div>
            </>
          )}
          <Link className="text-link admin-back" to="/">Back to website</Link>
        </div>
      </section>
    </>
  );
}
