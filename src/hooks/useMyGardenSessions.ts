import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { HIDDEN_SESSION_STATES_FILTER } from "@/lib/parayanamFilters";
import { groupParayanamsByDate } from "@/lib/groupParayanamPicker";

export interface MyGardenSession {
  id: string;
  label: string;
  start_date: string | null;
  end_date: string | null;
}

interface UseMyGardenSessionsOptions {
  /**
   * "active" (default): In progress and Starting soon by IST calendar dates.
   * "completed": date-completed parayanams for read-only look-back.
   * "all": every visible parayanam for the shared grouped picker.
   */
  view?: "active" | "completed" | "all";
}

interface UseMyGardenSessionsResult {
  sessions: MyGardenSession[];
  loading: boolean;
}

/**
 * Group parayanams the signed-in user is confirmed in and has active access
 * to (locked paid contributions are excluded). Used by the floating
 * "My Dashakam Garden" dialog. Date grouping matches the group-page picker;
 * completed_at never removes a garden from historical access.
 */
export function useMyGardenSessions(options?: UseMyGardenSessionsOptions): UseMyGardenSessionsResult {
  const view = options?.view ?? "active";
  const { user } = useAuth();
  const [sessions, setSessions] = useState<MyGardenSession[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) {
      setSessions([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      // Group parayanams the user is confirmed in and has active access to.
      const { data: participantRows, error: participantError } = await (supabase as any)
        .from("parayanam_participants")
        .select("challenge_session_id")
        .eq("user_id", user.id)
        .eq("status", "confirmed")
        .eq("access_status", "active");

      if (participantError) throw participantError;
      const groupSessionIds = Array.from(
        new Set(((participantRows ?? []) as { challenge_session_id: string }[]).map((r) => r.challenge_session_id)),
      );

      const query = (supabase as any)
        .from("challenge_sessions")
        .select("id, parayanam_name, groups(group_name), created_at, start_date, end_date")
        .in("id", groupSessionIds)
        .not("technical_state", "in", HIDDEN_SESSION_STATES_FILTER);

      const groupRes = groupSessionIds.length ? await query : { data: [], error: null };
      if (groupRes.error) throw groupRes.error;

      const group: (MyGardenSession & { createdAt: string })[] = ((groupRes.data ?? []) as any[]).map((s) => ({
        id: s.id as string,
        createdAt: (s.created_at ?? "") as string,
        label: s.parayanam_name ?? s.groups?.group_name ?? "Group parayanam",
        start_date: s.start_date ?? null,
        end_date: s.end_date ?? null,
      }));

      group.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      const grouped = groupParayanamsByDate(group);
      const visible = view === "all" ? [...grouped.inProgress, ...grouped.startingSoon, ...grouped.completed]
        : view === "completed" ? grouped.completed : [...grouped.inProgress, ...grouped.startingSoon];
      setSessions(visible.map(({ id, label, start_date, end_date }) => ({ id, label, start_date, end_date })));
    } catch {
      setSessions([]);
    }
    setLoading(false);
  }, [user, view]);

  useEffect(() => {
    void load();
  }, [load]);

  return { sessions, loading };
}
