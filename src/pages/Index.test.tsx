import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Index from "./Index";
const auth = vi.hoisted(() => ({ user: { id: "member-1" }, isMember: false, progressAccess: false, canCreate: false, memberOnlyPaths: [] as string[] }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => auth }));
vi.mock("@/lib/progress", () => ({ getProgress: () => ({}) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: () => { const chain: any = { then: (resolve: any) => Promise.resolve({ data: null }).then(resolve) }; for (const method of ["select", "eq", "gte", "lte", "order", "limit", "maybeSingle"]) chain[method] = () => chain; return chain; } } }));
vi.mock("@/components/SEO", () => ({ default: () => null }));
vi.mock("@/components/TrialStatusLine", () => ({ default: () => null }));
vi.mock("@/components/TodaysDashakamCard", () => ({ default: () => null }));
vi.mock("@/components/ContinueJourneyCard", () => ({ default: () => null }));
vi.mock("@/components/HomeGardenRollerCard", () => ({ default: () => null }));
vi.mock("@/components/FestivalReminder", () => ({ default: () => null }));
vi.mock("@/components/FestivalBanner", () => ({ default: () => null }));
vi.mock("@/components/SelfJoinParayanamPrompt", () => ({ default: () => null }));
vi.mock("@/components/JourneyHomeFloatingPrompt", () => ({ default: () => null }));
vi.mock("@/components/UpcomingLiveSessionCard", () => ({ default: () => null }));
vi.mock("@/components/PastLiveSessionsCard", () => ({ default: () => null }));
beforeEach(() => { Object.assign(auth, { isMember: false, progressAccess: false, canCreate: false, memberOnlyPaths: [] }); });
afterEach(cleanup);
describe("Home feature visibility", () => {
  it.each([[false, false, false], [true, false, true], [false, true, true], [true, true, true]])(
    "shows My Groups for isMember=%s, progressAccess=%s: %s", async (isMember, progressAccess, visible) => {
      Object.assign(auth, { isMember, progressAccess });
      await act(async () => { render(<MemoryRouter><Index /></MemoryRouter>); });
      fireEvent.click(screen.getByRole("button", { name: /More Explore more features/ }));
      if (visible) expect(screen.getByRole("link", { name: /My Groups/ })).toHaveAttribute("href", "/groups");
      else expect(screen.queryByText("My Groups")).not.toBeInTheDocument();
    },
  );
  it("hides unavailable tiles and the sadhana card without a disabled placeholder", async () => {
    auth.memberOnlyPaths = ["/script", "/journeys"];
    let container: HTMLElement;
    await act(async () => { ({ container } = render(<MemoryRouter><Index /></MemoryRouter>)); });
    fireEvent.click(screen.getByRole("button", { name: /More Explore more features/ }));
    expect(screen.queryByText("Script Library")).not.toBeInTheDocument();
    expect(screen.queryByText("Guided Journeys")).not.toBeInTheDocument();
    expect(screen.queryByText("Your sadhana plan")).not.toBeInTheDocument();
    expect(container.querySelector('[aria-disabled="true"]')).toBeNull();
    expect(screen.getByRole("link", { name: /Festival Parayanams/ })).toBeInTheDocument();
  });
});
