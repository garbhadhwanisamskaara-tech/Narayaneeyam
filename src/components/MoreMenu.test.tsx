import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import MoreMenu from "./MoreMenu";

const auth = vi.hoisted(() => ({ isMember: false, progressAccess: false, memberOnlyPaths: [] as string[] }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => auth }));
beforeEach(() => { Object.assign(auth, { isMember: false, progressAccess: false, memberOnlyPaths: [] }); });
afterEach(cleanup);

describe("More menu visibility", () => {
  it.each([[false, false, false], [true, false, true], [false, true, true], [true, true, true]])(
    "shows My Groups for isMember=%s, progressAccess=%s: %s", (isMember, progressAccess, visible) => {
      Object.assign(auth, { isMember, progressAccess });
      render(<MemoryRouter><MoreMenu open onClose={() => {}} /></MemoryRouter>);
      if (visible) expect(screen.getByRole("link", { name: "My Groups" })).toHaveAttribute("href", "/groups");
      else expect(screen.queryByText("My Groups")).not.toBeInTheDocument();
    },
  );
  it("omits unavailable members-only entries instead of rendering disabled copies", () => {
    auth.memberOnlyPaths = ["/script", "/journeys"];
    const { container } = render(<MemoryRouter><MoreMenu open onClose={() => {}} /></MemoryRouter>);
    expect(screen.queryByText("Script Library")).not.toBeInTheDocument();
    expect(screen.queryByText("Parayanam Guide")).not.toBeInTheDocument();
    expect(screen.queryByText("Guided Journeys")).not.toBeInTheDocument();
    expect(container.querySelector('[aria-disabled="true"]')).toBeNull();
    expect(screen.getByRole("link", { name: "FAQ" })).toBeInTheDocument();
  });
});
