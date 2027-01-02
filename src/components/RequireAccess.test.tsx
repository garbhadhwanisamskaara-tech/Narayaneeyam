import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import RequireAccess, { canOpenPath } from "./RequireAccess";

const auth = vi.hoisted(() => ({ loading: false, isMember: false, progressAccess: false, memberOnlyPaths: [] as string[] }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => auth }));
beforeEach(() => { Object.assign(auth, { loading: false, isMember: false, progressAccess: false, memberOnlyPaths: [] }); });
afterEach(cleanup);

describe("My Groups access", () => {
  it.each([
    [false, false, false], [true, false, true], [false, true, true], [true, true, true],
  ])("isMember=%s, progressAccess=%s gives access=%s", (isMember, progressAccess, allowed) => {
    for (const memberOnlyPaths of [[], ["/groups"]]) {
      for (const path of ["/groups", "/groups/group-1"]) {
        expect(canOpenPath(path, { isMember, progressAccess, memberOnlyPaths })).toBe(allowed);
      }
    }
  });
  it.each(["/groups", "/groups/group-1"])("redirects an ineligible visitor from %s", (path) => {
    render(<MemoryRouter initialEntries={[path]}><Routes>
      <Route path="/" element={<p>Home destination</p>} />
      <Route path="/groups/*" element={<RequireAccess><p>Group content</p></RequireAccess>} />
    </Routes></MemoryRouter>);
    expect(screen.getByText("Home destination")).toBeInTheDocument();
    expect(screen.queryByText("Group content")).not.toBeInTheDocument();
  });
  it("preserves Progress and unrelated feature rules", () => {
    expect(canOpenPath("/progress", { ...auth, isMember: true })).toBe(false);
    expect(canOpenPath("/script", { ...auth, memberOnlyPaths: ["/script"] })).toBe(false);
    expect(canOpenPath("/script", { ...auth, isMember: true, memberOnlyPaths: ["/script"] })).toBe(true);
    expect(canOpenPath("/groups-other", auth)).toBe(true);
  });
});
