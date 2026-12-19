// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { MemoryRouter } from "react-router-dom";
import { expect, it } from "vitest";
import { Empty } from "./ui";
it("provides a way out of the empty bag", () => {
  render(
    <MemoryRouter>
      <Empty />
    </MemoryRouter>,
  );
  expect(screen.getByRole("link", { name: "Shop coffee" })).toHaveAttribute(
    "href",
    "/",
  );
});
