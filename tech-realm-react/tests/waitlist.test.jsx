import { afterEach, expect, it, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import Waitlist from "../src/components/Waitlist.jsx";

afterEach(() => vi.unstubAllGlobals());
function completeForm() {
  fireEvent.change(screen.getByLabelText("Full name"), {
    target: { value: "Asha Perera" },
  });
  fireEvent.change(screen.getByLabelText("Email address"), {
    target: { value: "asha@example.com" },
  });
  fireEvent.click(screen.getByRole("checkbox"));
}
it("confirms signup only after saving and prevents concurrent submissions", async () => {
  let finish;
  const fetch = vi.fn(
    () =>
      new Promise((resolve) => {
        finish = resolve;
      }),
  );
  vi.stubGlobal("fetch", fetch);
  render(<Waitlist onPrivacy={() => {}} />);
  completeForm();
  fireEvent.click(screen.getByRole("button", { name: "Join the Waitlist" }));
  expect(screen.getByRole("button", { name: "Joining…" }).disabled).toBe(true);
  expect(screen.getByRole("status").textContent).not.toContain(
    "You’re on the list",
  );
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toMatchObject({
    name: "Asha Perera",
    email: "asha@example.com",
    consent: true,
  });
  fireEvent.submit(document.querySelector("#waitlist-form"));
  expect(fetch).toHaveBeenCalledTimes(1);
  finish({ ok: true, json: async () => ({ ok: true }) });
  await waitFor(() =>
    expect(screen.getByRole("status").textContent).toContain(
      "You’re on the list",
    ),
  );
  expect(screen.getByLabelText("Email address").value).toBe("");
});
it("preserves entered details and allows retry after a database error", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue({
        ok: false,
        json: async () => ({
          error: "We could not save your signup. Please try again shortly.",
        }),
      }),
  );
  render(<Waitlist onPrivacy={() => {}} />);
  completeForm();
  fireEvent.click(screen.getByRole("button", { name: "Join the Waitlist" }));
  await waitFor(() =>
    expect(screen.getByRole("status").textContent).toContain("could not save"),
  );
  expect(screen.getByLabelText("Email address").value).toBe("asha@example.com");
  expect(
    screen.getByRole("button", { name: "Join the Waitlist" }).disabled,
  ).toBe(false);
});
it("requires consent before submitting", () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  render(<Waitlist onPrivacy={() => {}} />);
  fireEvent.change(screen.getByLabelText("Full name"), {
    target: { value: "Asha" },
  });
  fireEvent.change(screen.getByLabelText("Email address"), {
    target: { value: "asha@example.com" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Join the Waitlist" }));
  expect(fetch).not.toHaveBeenCalled();
});
