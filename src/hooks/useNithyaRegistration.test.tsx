import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";
import { useNithyaRegistration } from "./useNithyaRegistration";

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));

function setup() {
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  return { client, wrapper };
}

beforeEach(() => {
  rpc.mockReset();
  rpc.mockResolvedValue({ data: true, error: null });
});

describe("Nithya registration visibility", () => {
  it("stays hidden while loading, then shows for a registered Home user", async () => {
    let resolve: (value: { data: boolean; error: null }) => void = () => {};
    rpc.mockReturnValue(new Promise((done) => { resolve = done; }));
    const { wrapper } = setup();
    const { result } = renderHook(() => useNithyaRegistration("member-1", "/"), { wrapper });
    expect(result.current).toBe(false);
    resolve({ data: true, error: null });
    await waitFor(() => expect(result.current).toBe(true));
    expect(rpc).toHaveBeenCalledWith("am_i_registered_nithya");
  });

  it.each([false, null])("stays hidden when the RPC returns %s", async (data) => {
    rpc.mockResolvedValue({ data, error: null });
    const { client, wrapper } = setup();
    const { result } = renderHook(() => useNithyaRegistration("member-1", "/"), { wrapper });
    await waitFor(() => expect(client.getQueryState(["nithya-registration", "member-1"])?.status).toBe("success"));
    expect(result.current).toBe(false);
  });

  it("does not query signed-out users or other pages", () => {
    const { wrapper } = setup();
    const { result, rerender } = renderHook(
      ({ id, path }) => useNithyaRegistration(id, path),
      { wrapper, initialProps: { id: undefined as string | undefined, path: "/" } },
    );
    expect(result.current).toBe(false);
    rerender({ id: "member-1", path: "/chant" });
    expect(result.current).toBe(false);
    expect(rpc).not.toHaveBeenCalled();
  });

  it("queries once per user and keeps the cached result on returning Home", async () => {
    const { wrapper } = setup();
    const { result, rerender } = renderHook(
      ({ id, path }) => useNithyaRegistration(id, path),
      { wrapper, initialProps: { id: "member-1", path: "/" } },
    );
    await waitFor(() => expect(result.current).toBe(true));
    rerender({ id: "member-1", path: "/progress" });
    expect(result.current).toBe(false);
    rerender({ id: "member-1", path: "/" });
    expect(result.current).toBe(true);
    expect(rpc).toHaveBeenCalledTimes(1);
    rerender({ id: "member-2", path: "/" });
    expect(result.current).toBe(false);
    await waitFor(() => expect(result.current).toBe(true));
    expect(rpc).toHaveBeenCalledTimes(2);
  });

  it("stays hidden on errors without retrying", async () => {
    rpc.mockResolvedValue({ data: null, error: { message: "Unavailable" } });
    const { client, wrapper } = setup();
    const { result } = renderHook(() => useNithyaRegistration("member-1", "/"), { wrapper });
    await waitFor(() => expect(client.getQueryState(["nithya-registration", "member-1"])?.status).toBe("error"));
    expect(result.current).toBe(false);
    expect(rpc).toHaveBeenCalledTimes(1);
  });
});