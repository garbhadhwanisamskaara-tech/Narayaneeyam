import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import OwnParayanamCard from "./OwnParayanamCard";

const auth = vi.hoisted(() => ({ user: { id: "member-1" }, canCreate: true }));
vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => auth }));
beforeEach(() => { auth.canCreate = true; });
afterEach(cleanup);

describe("OwnParayanamCard", () => {
  it("hides the whole card when creation is unavailable", () => {
    auth.canCreate = false;
    const { container } = render(<MemoryRouter><OwnParayanamCard /></MemoryRouter>);
    expect(container).toBeEmptyDOMElement();
  });
  it("closes the box without changing the create-plan link", () => {
    render(<MemoryRouter><OwnParayanamCard /></MemoryRouter>);
    expect(screen.getByRole("link", { name: "Create your sadhana plan" })).toHaveAttribute("href", "/parayanam/new");
    fireEvent.click(screen.getByRole("button", { name: "Close sadhana plan box" }));
    expect(screen.queryByText("Your sadhana plan")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Create your sadhana plan" })).not.toBeInTheDocument();
  });
});