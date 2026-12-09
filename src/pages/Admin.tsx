import { type FormEvent, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { CalendarDays, FileText, Images, LogOut, Mail, Megaphone, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { isSupabaseConfigured, supabase } from "../lib/supabase";
import { PageTitle } from "../ui/PageTitle";
import NoticesPanel from "./admin/NoticesPanel";
import { DocumentsPanel, EventsPanel, GalleryPanel, InquiriesPanel, SettingsPanel } from "./admin/ContentPanels";

type AdminStatus = "loading" | "signedOut" | "checking" | "staff" | "notStaff";
type DashboardTab = "Notices" | "Events" | "Documents" | "Gallery" | "Inquiries" | "Site Settings";

function messageFromError(error: unknown): string {
  return error instanceof Error ? error.message : "An unexpected error occurred.";
}

const tabs: { name: DashboardTab; icon: typeof Megaphone }[] = [
  { name: "Notices", icon: Megaphone },
  { name: "Events", icon: CalendarDays },
  { name: "Documents", icon: FileText },
  { name: "Gallery", icon: Images },
  { name: "Inquiries", icon: Mail },
  { name: "Site Settings", icon: Settings },
];

export default function Admin() {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AdminStatus>(isSupabaseConfigured ? "loading" : "signedOut");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DashboardTab>("Notices");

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
    return () => { active = false; subscription.unsubscribe(); };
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
    return () => { active = false; };
  }, [user]);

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
    } finally { setSaving(false); }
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

  return <>
    <PageTitle eyebrow="Staff area" title="Staff dashboard" text="Manage school updates, events, resources and enquiries from one secure workspace." />
    <section className="section">
      <div className="container admin-container">
        {!isSupabaseConfigured && <div className="notice-alert" role="alert">Supabase is not configured. Copy <code>.env.example</code> to <code>.env.local</code>, add your Supabase project URL and anon key, then restart the dev server. See the README for database setup.</div>}
        {errorMessage && <div className="notice-alert" role="alert">{errorMessage}</div>}
        {(status === "loading" || status === "checking") && <p role="status">Checking staff access…</p>}
        {isSupabaseConfigured && status === "signedOut" && (
          <form className="form-card admin-login" onSubmit={(event) => void signIn(event)}>
            <h2>Staff sign in</h2>
            <p>Access is limited to accounts authorized by the school administrator.</p>
            <label>Email<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
            <label>Password<input type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /></label>
            <button className="button button-primary" disabled={saving} type="submit">{saving ? "Signing in…" : "Sign in"}</button>
          </form>
        )}
        {isSupabaseConfigured && status === "notStaff" && (
          <div className="form-card admin-login"><h2>Staff access required</h2><p>This account is not authorized to manage school content. Ask the Supabase project administrator to add it to the staff list.</p><button className="button button-primary" type="button" onClick={() => void signOut()}>Sign out</button></div>
        )}
        {isSupabaseConfigured && status === "staff" && (
          <>
            <div className="admin-toolbar"><div><p className="eyebrow">Signed in as</p><strong>{user?.email}</strong></div><button className="button button-outline" type="button" onClick={() => void signOut()}><LogOut size={17} /> Sign out</button></div>
            <div className="dashboard-tabs" role="tablist" aria-label="Staff dashboard sections">
              {tabs.map(({ name, icon: Icon }) => <button key={name} type="button" role="tab" id={`tab-${name.replace(/\s/g, "-")}`} aria-selected={activeTab === name} aria-controls={`panel-${name.replace(/\s/g, "-")}`} className={activeTab === name ? "active" : ""} onClick={() => setActiveTab(name)}><Icon size={17} />{name}</button>)}
            </div>
            <section className="dashboard-panel" role="tabpanel" id={`panel-${activeTab.replace(/\s/g, "-")}`} aria-labelledby={`tab-${activeTab.replace(/\s/g, "-")}`}>
              {activeTab === "Notices" && <NoticesPanel />}
              {activeTab === "Events" && <EventsPanel />}
              {activeTab === "Documents" && <DocumentsPanel />}
              {activeTab === "Gallery" && <GalleryPanel />}
              {activeTab === "Inquiries" && <InquiriesPanel />}
              {activeTab === "Site Settings" && <SettingsPanel />}
            </section>
          </>
        )}
        <Link className="text-link admin-back" to="/">Back to website</Link>
      </div>
    </section>
  </>;
}
