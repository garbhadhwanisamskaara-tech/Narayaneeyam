import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ParayanamGuidePage from "./ParayanamGuidePage";
import { GUIDE_POSTS, PARAYANAM_CHECKLISTS } from "@/data/parayanamChecklists";

const mocks = vi.hoisted(() => ({
  user: { id: "member-1" } as { id: string } | null,
  rows: [] as Array<{ user_id: string; checklist_id: string; item_id: string }>,
  operations: [] as Array<{ action: string; values?: unknown; filters: Record<string, unknown> }>,
}));

vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: mocks.user, loading: false }) }));
vi.mock("@/components/SEO", () => ({ default: () => null }));
vi.mock("@/hooks/use-toast", () => ({ toast: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: () => {
      let action = "select";
      let values: unknown;
      const filters: Record<string, unknown> = {};
      const query: any = {
        select: () => query,
        insert: (nextValues: unknown) => {
          action = "insert";
          values = nextValues;
          return query;
        },
        delete: () => {
          action = "delete";
          return query;
        },
        eq: (field: string, value: unknown) => {
          filters[field] = value;
          return query;
        },
        then: (resolve: (value: unknown) => unknown, reject?: (reason: unknown) => unknown) => {
          mocks.operations.push({ action, values, filters: { ...filters } });
          let data: unknown = null;
          if (action === "select") {
            data = mocks.rows.filter((row) => row.user_id === filters.user_id);
          } else if (action === "insert") {
            mocks.rows.push(values as { user_id: string; checklist_id: string; item_id: string });
          } else {
            mocks.rows = mocks.rows.filter((row) =>
              !(Object.entries(filters) as Array<[keyof typeof row, unknown]>).every(([field, value]) => row[field] === value),
            );
          }
          return Promise.resolve({ data, error: null }).then(resolve, reject);
        },
      };
      return query;
    },
  },
}));

const planning = PARAYANAM_CHECKLISTS.find((checklist) => checklist.id === "planning");
const planningItemCount = planning?.groups.reduce((count, group) => count + group.items.length, 0) ?? 0;
const planningIndex = PARAYANAM_CHECKLISTS.findIndex((checklist) => checklist.id === "planning");

beforeEach(() => {
  mocks.user = { id: "member-1" };
  mocks.rows = [{ user_id: "member-1", checklist_id: "planning", item_id: "plan-10-14-1" }];
  mocks.operations = [];
});

afterEach(cleanup);

describe("Parayanam Guide", () => {
  it("shows each supplied guide post with its image and blog link", () => {
    render(<MemoryRouter><ParayanamGuidePage /></MemoryRouter>);

    for (const post of GUIDE_POSTS) {
      const link = screen.getByRole("link", { name: new RegExp(post.title) });
      expect(link.getAttribute("href")).toBe(`/blog/${post.slug}`);
      const image = link.querySelector("img");
      expect(image?.getAttribute("src")).toBe(post.image);
      expect(image?.getAttribute("alt")).toBe(post.imageAlt);
      expect(image?.getAttribute("loading")).toBe("lazy");
    }
  });

  it("loads ticks, saves changes immediately, and clears a checklist", async () => {
    render(<MemoryRouter><ParayanamGuidePage /></MemoryRouter>);
    await screen.findByText(`1 / ${planningItemCount} done`);

    fireEvent.click(screen.getByRole("button", { name: "Expand Planning Countdown" }));
    const newItem = await screen.findByLabelText("Finalise the venue.");
    fireEvent.click(newItem);

    await waitFor(() => {
      expect(screen.getByText(`2 / ${planningItemCount} done`)).toBeTruthy();
      expect(mocks.operations).toContainEqual({
        action: "insert",
        values: { user_id: "member-1", checklist_id: "planning", item_id: "plan-10-14-2" },
        filters: {},
      });
    });

    const savedItem = screen.getByLabelText("Decide between Sampoorna and Mini Narayaneeyam.");
    fireEvent.click(savedItem);
    await waitFor(() => expect(mocks.rows.some((row) => row.item_id === "plan-10-14-1")).toBe(false));

    // Every checklist card renders its own "Clear all"; pick the Planning one by position.
    fireEvent.click(screen.getAllByRole("button", { name: "Clear all" })[planningIndex]);
    await waitFor(() => {
      expect(screen.getByText(`0 / ${planningItemCount} done`)).toBeTruthy();
      expect(mocks.rows.filter((row) => row.checklist_id === "planning")).toHaveLength(0);
    });
  });
});