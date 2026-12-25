import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import MyGardenDialog from "./MyGardenDialog";

const state = vi.hoisted(() => ({ sessions: [] as any[], selected: vi.fn() }));
vi.mock("@/hooks/useMyGardenSessions", () => ({ useMyGardenSessions: () => ({ sessions: state.sessions, loading: false }) }));
vi.mock("@/hooks/useSessionGarden", () => ({ useSessionGarden: (id: string) => {
  state.selected(id);
  return { tiles: new Map([["one", { mineDone: 1, canTap: true }]]), occurrences: [{ key: "one", dashakamNo: 1 }], loading: false, toggleDashakam: vi.fn() };
} }));
vi.mock("@/components/DashakamGarden", () => ({ default: ({ title, blooms }: any) => <div data-testid="garden">{title}: {blooms.get("one")}</div> }));
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-25T14:48:00Z"));
  state.sessions = [
    { id: "done", label: "Finished", start_date: "2026-12-01", end_date: "2026-12-17" },
    { id: "soon", label: "Upcoming", start_date: "2026-12-26", end_date: null },
    { id: "current", label: "Current", start_date: "2026-12-20", end_date: null },
  ];
});
afterEach(() => { cleanup(); vi.useRealTimers(); });
describe("member garden selection", () => {
  it("defaults to current and shows the personal Bloom Garden for a completed selection", async () => {
    render(<MyGardenDialog open onOpenChange={vi.fn()} />);
    await waitFor(() => expect(screen.getByTestId("garden")).toHaveTextContent("Current: 100"));
    expect(screen.getByText("Completed (1)").parentElement).not.toHaveAttribute("open");
    fireEvent.click(screen.getByText("Completed (1)"));
    fireEvent.click(screen.getByRole("button", { name: "Finished" }));
    expect(screen.getByTestId("garden")).toHaveTextContent("Finished: 100");
    expect(state.selected).toHaveBeenLastCalledWith("done");
  });
  it("defaults to upcoming when no current session exists", async () => {
    state.sessions = state.sessions.filter(s => s.id !== "current");
    render(<MyGardenDialog open onOpenChange={vi.fn()} />);
    await waitFor(() => expect(screen.getByTestId("garden")).toHaveTextContent("Upcoming: 100"));
  });
  it("opens Completed and selects its newest entry when only history exists", async () => {
    state.sessions = state.sessions.filter(s => s.id === "done");
    render(<MyGardenDialog open onOpenChange={vi.fn()} />);
    await waitFor(() => expect(screen.getByTestId("garden")).toHaveTextContent("Finished: 100"));
    expect(screen.getByText("Completed (1)").parentElement).toHaveAttribute("open");
  });
  it("preserves a completed garden opened directly from another screen", async () => {
    render(<MyGardenDialog open initialSessionId="done" onOpenChange={vi.fn()} />);
    await waitFor(() => expect(screen.getByTestId("garden")).toHaveTextContent("Finished: 100"));
    expect(screen.getByText("Completed (1)").parentElement).toHaveAttribute("open");
  });
});