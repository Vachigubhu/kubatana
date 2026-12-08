import { createContext, createElement, useContext, useEffect, useState, type ReactNode } from "react";
import { notices as demoNotices, type Notice } from "../data/notices";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

export interface NoticesState {
  notices: Notice[];
  isLoading: boolean;
  isDemo: boolean;
  error: string | null;
}

const NoticesContext = createContext<NoticesState | null>(null);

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
  const [state, setState] = useState<NoticesState>({
    notices: demoNotices,
    isLoading: isSupabaseConfigured,
    isDemo: true,
    error: null,
  });

  useEffect(() => {
    const client = supabase;
    if (!client) {
      setState({ notices: demoNotices, isLoading: false, isDemo: true, error: null });
      return;
    }

    let active = true;
    const loadNotices = async () => {
      const { data, error } = await client
        .from("notices")
        .select("id, title, date, category, summary, featured, is_demo")
        .order("date", { ascending: false });

      if (!active) return;
      if (error) {
        setState({
          notices: demoNotices,
          isLoading: false,
          isDemo: true,
          error: `Live notices could not be loaded: ${error.message}`,
        });
        return;
      }

      setState({
        notices: (data ?? []).map((notice) => ({
          id: notice.id,
          title: notice.title,
          date: notice.date,
          category: notice.category,
          summary: notice.summary,
          featured: notice.featured,
          isDemo: notice.is_demo,
        })),
        isLoading: false,
        isDemo: false,
        error: null,
      });
    };

    void loadNotices().catch((error: unknown) => {
      if (!active) return;
      setState({
        notices: demoNotices,
        isLoading: false,
        isDemo: true,
        error: error instanceof Error ? error.message : "An unexpected error occurred while loading notices.",
      });
    });

    return () => {
      active = false;
    };
  }, []);

  return state;
}
