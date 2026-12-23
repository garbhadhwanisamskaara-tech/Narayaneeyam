import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { GroupParayanam } from "@/hooks/useGroupParayanams";

const state = vi.hoisted(() => ({ rows: [] as GroupParayanam[], groups: [] }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: { id: "member" } }) }));
vi.mock("@/hooks/useCapabilities", () => ({ useCapabilities: () => ({}) }));
vi.mock("@/hooks/useGroups", () => ({
  useGroups: () => ({ groups: state.groups }),
  useGroupMembers: () => ({ members: [], loading: false, refresh: vi.fn() }),
}));
vi.mock("@/hooks/useGroupParayanams", async (importOriginal) => ({
  ...await importOriginal<typeof import("@/hooks/useGroupParayanams")>(),
  useGroupParayanams: () => ({ parayanams: state.rows, loading: false, refresh: vi.fn() }),
}));
vi.mock("@/hooks/useSessionGarden", () => ({ useSessionGarden: () => ({ occurrences: [], tiles: [], blooms: {}, refresh: vi.fn() }) }));
vi.mock("@/hooks/useMyDashakamGarden", () => ({ useMyDashakamGarden: () => ({ occurrences: [], tiles: [], blooms: {} }) }));
vi.mock("@/hooks/useParayanamParticipants", () => ({ useSessionParticipants: () => ({ participants: [], statusFor: vi.fn(), refresh: vi.fn() }) }));
vi.mock("@/components/SEO", () => ({ default: () => null }));
vi.mock("@/components/PendingInvitesSection", () => ({ default: () => null }));
vi.mock("@/components/ParayanamDraftsList", () => ({ default: () => null }));
vi.mock("@/components/FeatherCollection", () => ({ default: () => null }));
vi.mock("@/components/ParayanamScheduleViews", () => ({ default: () => null }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {
  from: (table: string) => {
    let id: string;
    const query = {
      select: () => query,
      eq: (_key: string, value: string) => { id = value; return query; },
      in: () => Promise.resolve({ data: [] }),
      maybeSingle: () => Promise.resolve({ data: table === "groups"
        ? { id: "group", group_name: "Test group", owner_id: "owner", status: "active" }
        : { ...state.rows.find(p => p.session_id === id), participation_type: "FREE", dashakam_list: [] } }),
      then: (resolve: (value: unknown) => unknown) => Promise.resolve({ data: [] }).then(resolve),
    };
    return query;
  },
} }));

import GroupDetailPage from "./GroupDetailPage";

const row = (id: string, start: string, end: string | null): GroupParayanam => ({
  session_id: id, parayanam_name: id, start_date: start, end_date: end, finalized_at: null, my_status: "confirmed",
});
function openPage(search = "") {
  render(<MemoryRouter initialEntries={[`/groups/group${search}`]}><Routes>
    <Route path="/groups/:groupId" element={<GroupDetailPage />} />
  </Routes></MemoryRouter>);
}
beforeEach(() => {
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: vi.fn() });
  // Fix the no-argument Date used for the IST calendar day without fake async timers.
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-23T07:13:00Z"));
  state.rows = [row("Completed older", "2026-10-01", "2026-10-31"), row("Upcoming", "2026-12-24", null), row("Current", "2026-12-20", null), row("Completed newest", "2026-12-01", "2026-12-15")];
});
afterEach(() => {
  cleanup();
  delete HTMLElement.prototype.scrollIntoView;
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("group parayanam selection", () => {
  it("shows only current and upcoming options under their headings", async () => {
    openPage();
    await waitFor(() => expect(screen.getByRole("combobox")).toHaveTextContent("Current"));
    fireEvent.keyDown(screen.getByRole("combobox"), { key: "ArrowDown" });
    await waitFor(() => expect(screen.getByRole("listbox")).toBeInTheDocument());
    expect(screen.getByText("In progress", { exact: true })).toBeInTheDocument();
    expect(screen.getByText("Starting soon", { exact: true })).toBeInTheDocument();
    expect(screen.getAllByRole("option").map(option => option.textContent)).toEqual([
      "Current · 20 Dec – —", "Upcoming · 24 Dec – —",
    ]);
  });
  it("starts with current and lets completed selections open the same panel and appear in the dropdown", async () => {
    openPage();
    await waitFor(() => expect(screen.getByRole("combobox")).toHaveTextContent("Current"));
    const completed = screen.getByRole("button", { name: "Completed parayanams (2)" });
    expect(completed).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(completed);
    const buttons = screen.getAllByRole("button", { name: /Completed (newest|older) ·/ });
    expect(buttons[0]).toHaveTextContent("Completed newest");
    fireEvent.click(buttons[0]);
    await waitFor(() => expect(screen.getByRole("heading", { name: "Parayanam: Completed newest" })).toBeInTheDocument());
    expect(screen.getByRole("combobox")).toHaveTextContent("Completed newest");
    fireEvent.click(completed);
    expect(completed).toHaveAttribute("aria-expanded", "false");
  });
  it("opens completed history and defaults to newest when there are no current or upcoming sessions", async () => {
    state.rows = state.rows.filter(p => p.end_date);
    openPage();
    await waitFor(() => expect(screen.getByRole("combobox")).toHaveTextContent("Completed newest"));
    expect(screen.getByRole("button", { name: "Completed parayanams (2)" })).toHaveAttribute("aria-expanded", "true");
  });
  it("defaults to the first upcoming session when none is in progress", async () => {
    state.rows = state.rows.filter(p => p.parayanam_name !== "Current");
    openPage();
    await waitFor(() => expect(screen.getByRole("combobox")).toHaveTextContent("Upcoming"));
    expect(screen.getByRole("button", { name: "Completed parayanams (2)" })).toHaveAttribute("aria-expanded", "false");
  });
  it("preserves an explicit completed session link", async () => {
    openPage("?session=Completed%20older");
    await waitFor(() => expect(screen.getByRole("combobox")).toHaveTextContent("Completed older"));
  });
});