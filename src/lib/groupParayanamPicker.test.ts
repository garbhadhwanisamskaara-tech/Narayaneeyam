import { describe, expect, it } from "vitest";
import type { GroupParayanam } from "@/hooks/useGroupParayanams";
import { defaultGroupParayanam, groupParayanamsByDate } from "./groupParayanamPicker";

const now = new Date("2026-12-23T07:13:00Z");
function session(id: string, start: string | null, end: string | null): GroupParayanam {
  return { session_id: id, parayanam_name: id, start_date: start, end_date: end, finalized_at: null, my_status: "confirmed" };
}
describe("group parayanam date picker", () => {
  it("classifies future starts as Starting soon, nearest start first", () => {
    const groups = groupParayanamsByDate([session("later", "2027-01-01", null), session("near", "2026-12-24", null)], now);
    expect(groups.startingSoon.map(p => p.session_id)).toEqual(["near", "later"]);
    expect(groups.inProgress).toEqual([]);
  });
  it("keeps today, missing end dates, and the exact seven-day boundary In progress", () => {
    const rows = [session("today", "2026-12-23", null), session("boundary", "2026-12-01", "2026-12-16"), session("ongoing", null, null)];
    expect(groupParayanamsByDate(rows, now).inProgress.map(p => p.session_id)).toEqual(["boundary", "today", "ongoing"]);
  });
  it("lists only ends older than seven days as Completed, newest end first", () => {
    const groups = groupParayanamsByDate([session("old", "2026-10-01", "2026-10-31"), session("new", "2026-12-01", "2026-12-15")], now);
    expect(groups.completed.map(p => p.session_id)).toEqual(["new", "old"]);
  });
  it("uses the IST day even before UTC midnight", () => {
    const groups = groupParayanamsByDate([session("today", "2026-12-24", null), session("ended", "2026-12-01", "2026-12-16")], new Date("2026-12-23T18:30:00Z"));
    expect(groups.startingSoon).toEqual([]);
    expect(groups.inProgress.map(p => p.session_id)).toEqual(["today"]);
    expect(groups.completed.map(p => p.session_id)).toEqual(["ended"]);
  });
  it("defaults to In progress, else Starting soon, else newest Completed", () => {
    const rows = [session("done", "2026-12-01", "2026-12-15"), session("soon", "2026-12-24", null), session("current", "2026-12-23", null)];
    expect(defaultGroupParayanam(groupParayanamsByDate(rows, now))?.session_id).toBe("current");
    expect(defaultGroupParayanam(groupParayanamsByDate(rows.slice(0, 2), now))?.session_id).toBe("soon");
    expect(defaultGroupParayanam(groupParayanamsByDate(rows.slice(0, 1), now))?.session_id).toBe("done");
    expect(defaultGroupParayanam(groupParayanamsByDate([], now))).toBeNull();
  });
});