import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createMemoryRouter, Link, RouterProvider } from "react-router";
import { expect, it, vi } from "vitest";
import { useScrollToTop } from "./useScrollToTop";

function Page() {
  useScrollToTop();
  return <Link to="/next">Next</Link>;
}

it("goes to the top on a new page, but not when going back", async () => {
  const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  const router = createMemoryRouter([{ path: "*", element: <Page /> }]);
  render(<RouterProvider router={router} />);
  expect(scrollTo).not.toHaveBeenCalled();

  await userEvent.click(screen.getByRole("link"));
  expect(scrollTo).toHaveBeenCalledExactlyOnceWith(0, 0);

  await act(() => router.navigate(-1));
  expect(scrollTo).toHaveBeenCalledOnce();
});

it("stays put when only the query changes", async () => {
  const scrollTo = vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  scrollTo.mockClear();
  const router = createMemoryRouter([{ path: "*", element: <Page /> }]);
  render(<RouterProvider router={router} />);

  await act(() => router.navigate("?hotspot=1"));
  expect(scrollTo).not.toHaveBeenCalled();
});
