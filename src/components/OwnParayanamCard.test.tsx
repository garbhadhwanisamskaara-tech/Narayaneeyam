import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import OwnParayanamCard from "./OwnParayanamCard";

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ user: { id: "member-1" }, canCreate: true }),
}));

describe("OwnParayanamCard", () => {
  it("closes the box without changing the create-plan link", () => {
    render(<MemoryRouter><OwnParayanamCard /></MemoryRouter>);
    expect(screen.getByRole("link", { name: "Create your sadhana plan" })).toHaveAttribute("href", "/parayanam/new");
    fireEvent.click(screen.getByRole("button", { name: "Close sadhana plan box" }));
    expect(screen.queryByText("Your sadhana plan")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Create your sadhana plan" })).not.toBeInTheDocument();
  });
});