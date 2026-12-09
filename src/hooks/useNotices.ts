import { createContext, createElement, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { notices as demoNotices, type Notice } from "../data/notices";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

export interface NoticesState {
  notices: Notice[];
  isLoading: boolean;
  isDemo: boolean;
  error: string | null;
  refreshNotices: () => Promise<void>;
}

const NoticesContext = createContext<NoticesState | null>(null);
type NoticesDataState = Omit<NoticesState, "refreshNotices">;

export function NoticesProvider({ children }: { children: ReactNode }) {
  const state = useLoadNotices();
  return createElement(NoticesContext.Provider, { value: state }, children);
}

export function useNotices(): NoticesState {
  const state = useContext(NoticesContext);
  if (!state) throw new Error("useNotices must be used within a NoticesProvider.");
  return state;
}

export function formatNoticeDate(date: string, isDemo = false): string {
  const parsedDate = new Date(`${date}T00:00:00`);
  const formattedDate = Number.isNaN(parsedDate.getTime())
    ? date
    : new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(parsedDate);
  return isDemo ? `${formattedDate} · Demo` : formattedDate;
}

function useLoadNotices(): NoticesState {
  const [state, setState] = useState<NoticesDataState>({
    notices: demoNotices,
    isLoading: isSupabaseConfigured,
    isDemo: true,
    error: null,
  });

  const refreshNotices = useCallback(async () => {
    const client = supabase;
    if (!client) {
      setState((current) => ({ ...current, notices: demoNotices, isLoading: false, isDemo: true, error: null }));
      return;
    }

    setState((current) => ({ ...current, isLoading: true }));
    try {
      const { data, error } = await client
        .from("notices")
        .select("id, title, date, category, summary, featured, is_demo")
        .order("date", { ascending: false });

      if (error) {
        setState((current) => ({ ...current, notices: demoNotices, isLoading: false, isDemo: true, error: `Live notices could not be loaded: ${error.message}` }));
        return;
      }

      const liveNotices = (data ?? []).map((notice) => ({
        id: notice.id,
        title: notice.title,
        date: notice.date,
        category: notice.category,
        summary: notice.summary,
        featured: notice.featured,
        isDemo: notice.is_demo,
      }));
      setState((current) => ({
        ...current,
        notices: liveNotices.length ? liveNotices : demoNotices,
        isLoading: false,
        isDemo: liveNotices.length === 0,
        error: null,
      }));
    } catch (error: unknown) {
      setState((current) => ({
        ...current,
        notices: demoNotices,
        isLoading: false,
        isDemo: true,
        error: error instanceof Error ? error.message : "An unexpected error occurred while loading notices.",
      }));
    }
  }, []);

  useEffect(() => { void refreshNotices(); }, [refreshNotices]);

  return { ...state, refreshNotices };
}
