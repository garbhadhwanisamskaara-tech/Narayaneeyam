import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import GroupedParayanamList from "./GroupedParayanamList";

const rows = [
  { id: "old", start_date: "2026-10-01", end_date: "2026-10-31" },
  { id: "soon", start_date: "2026-12-26", end_date: null },
  { id: "current", start_date: "2026-12-20", end_date: null },
  { id: "recent", start_date: "2026-12-01", end_date: "2026-12-17" },
];
beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-25T14:48:00Z")); });
afterEach(() => { cleanup(); vi.useRealTimers(); });
describe("shared member parayanam lists", () => {
  it("keeps completed entries collapsed, newest first, and opens the same entry action", () => {
    const select = vi.fn();
    render(<GroupedParayanamList items={rows} renderItem={row => <button key={row.id} onClick={() => select(row.id)}>{row.id}</button>} />);
    expect(screen.getByText("In progress")).toBeInTheDocument();
    expect(screen.getByText("Starting soon")).toBeInTheDocument();
    const summary = screen.getByText("Completed (2)");
    expect(summary.parentElement).not.toHaveAttribute("open");
    fireEvent.click(summary);
    expect(Array.from(summary.parentElement!.querySelectorAll("button")).map(b => b.textContent)).toEqual(["recent", "old"]);
    fireEvent.click(screen.getByText("recent"));
    expect(select).toHaveBeenCalledWith("recent");
  });
  it("opens Completed by default when no current or upcoming entries exist", () => {
    render(<GroupedParayanamList items={rows.filter(r => r.end_date)} renderItem={row => <button key={row.id}>{row.id}</button>} />);
    expect(screen.getByText("Completed (2)").parentElement).toHaveAttribute("open");
  });
  it("opens Completed for an explicit completed selection", () => {
    render(<GroupedParayanamList items={rows} getId={r => r.id} selectedId="old" renderItem={row => <button key={row.id}>{row.id}</button>} />);
    expect(screen.getByText("Completed (2)").parentElement).toHaveAttribute("open");
  });
});