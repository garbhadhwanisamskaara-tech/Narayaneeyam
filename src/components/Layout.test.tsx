import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Layout from "./Layout";
const auth = vi.hoisted(() => ({ user: { id: "member-1" }, displayName: "Member", signOut: () => {}, loading: false, isEmailVerified: true, isMember: false, progressAccess: false, memberOnlyPaths: [] as string[] }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => auth }));
vi.mock("@/hooks/useNithyaRegistration", () => ({ useNithyaRegistration: () => false }));
vi.mock("@/components/BottomNav", () => ({ default: () => null }));
vi.mock("@/components/NotificationBell", () => ({ default: () => null }));
vi.mock("@/components/SubscriptionBanner", () => ({ default: () => null }));
vi.mock("@/components/PwaInstallBanner", () => ({ default: () => null }));
vi.mock("@/components/PaidParayanamBadge", () => ({ default: () => null }));
vi.mock("@/components/ui/dropdown-menu", () => {
  const Wrapper = ({ children }: { children: React.ReactNode }) => <div>{children}</div>;
  return { DropdownMenu: Wrapper, DropdownMenuContent: Wrapper, DropdownMenuItem: Wrapper, DropdownMenuSeparator: () => null, DropdownMenuTrigger: Wrapper };
});
beforeEach(() => { Object.assign(auth, { isMember: false, progressAccess: false }); });
afterEach(cleanup);
describe("account menu My Groups visibility", () => {
  it.each([[false, false, false], [true, false, true], [false, true, true], [true, true, true]])(
    "desktop and mobile for isMember=%s, progressAccess=%s: %s", (isMember, progressAccess, visible) => {
      Object.assign(auth, { isMember, progressAccess });
      render(<MemoryRouter initialEntries={["/chant"]}><Layout><p>Chant content</p></Layout></MemoryRouter>);
      if (visible) expect(screen.getByRole("link", { name: "My Groups" })).toHaveAttribute("href", "/groups");
      else expect(screen.queryByText("My Groups")).not.toBeInTheDocument();
      fireEvent.click(screen.getAllByTitle("Account menu")[1]);
      const mobileMenu = screen.getByText(/^(Morning Mode|Night Mode)$/, { selector: "button" }).closest("nav")!;
      if (visible) expect(within(mobileMenu).getByRole("link", { name: "My Groups" })).toHaveAttribute("href", "/groups");
      else expect(within(mobileMenu).queryByText("My Groups")).not.toBeInTheDocument();
    },
  );
});
