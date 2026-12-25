import { cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useMyGardenSessions } from "./useMyGardenSessions";
const state = vi.hoisted(() => ({ calls: vi.fn(), user: { id: "member" } }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: state.user }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: (table: string) => {
  const query: any = {};
  for (const method of ["select", "eq", "in", "not", "is", "order"]) query[method] = (...args: unknown[]) => { state.calls(table, method, ...args); return query; };
  query.then = (resolve: any) => Promise.resolve({ data: table === "parayanam_participants" ? [{ challenge_session_id: "one" }] : [
    { id: "old", start_date: "2026-10-01", end_date: "2026-10-31" },
    { id: "soon", start_date: "2026-12-26", end_date: null },
    { id: "current", start_date: "2026-12-20", end_date: null, completed_at: "2026-12-21" },
    { id: "recent", start_date: "2026-12-01", end_date: "2026-12-17" },
    { id: "boundary", start_date: "2026-12-01", end_date: "2026-12-18" },
  ], error: null }).then(resolve);
  return query;
} } }));
beforeEach(() => { state.calls.mockClear(); vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-25T14:48:00Z")); });
afterEach(() => { cleanup(); vi.useRealTimers(); });
describe("member garden session lists", () => {
  it("loads historical gardens while preserving membership and hidden-state filters", async () => {
    const { result } = renderHook(() => useMyGardenSessions({ view: "all" }));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.sessions.map(s => s.id)).toEqual(["boundary", "current", "soon", "recent", "old"]);
    expect(state.calls).toHaveBeenCalledWith("parayanam_participants", "eq", "status", "confirmed");
    expect(state.calls).toHaveBeenCalledWith("parayanam_participants", "eq", "access_status", "active");
    expect(state.calls).toHaveBeenCalledWith("challenge_sessions", "not", "technical_state", "in", "(ARCHIVED,CANCELLED,DRAFT)");
    expect(state.calls).not.toHaveBeenCalledWith("challenge_sessions", "is", "completed_at", null);
  });
  it("uses dates rather than completed_at for the primary list", async () => {
    const { result } = renderHook(() => useMyGardenSessions());
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.sessions.map(s => s.id)).toEqual(["boundary", "current", "soon"]);
  });
  it("returns completed history newest end date first", async () => {
    const { result } = renderHook(() => useMyGardenSessions({ view: "completed" }));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.sessions.map(s => s.id)).toEqual(["recent", "old"]);
  });
});