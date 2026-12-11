import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useClan } from "./useClan";

const auth = vi.hoisted(() => ({ user: null as { facultyShortCode?: string } | null }));
vi.mock("../context/auth", () => ({ useAuth: () => auth }));

describe("useClan", () => {
  beforeEach(() => {
    localStorage.clear();
    auth.user = null;
  });

  it("remembers a visitor's pick", () => {
    const { result } = renderHook(useClan);
    expect(result.current.clan).toBeUndefined();

    act(() => result.current.pick("VTK"));

    expect(result.current).toMatchObject({ clan: "VTK", isYours: true });
    expect(renderHook(useClan).result.current.clan).toBe("VTK");
  });

  it("starts from the account's clan, whatever was picked before logging in", () => {
    const { result } = renderHook(useClan);
    act(() => result.current.pick("VTK"));
    auth.user = { facultyShortCode: "EKO" };
    expect(renderHook(useClan).result.current).toMatchObject({ clan: "EKO", isYours: true });
  });

  it("lets someone look at another clan for a moment", () => {
    auth.user = { facultyShortCode: "EKO" };
    const { result } = renderHook(useClan);

    act(() => result.current.pick("VTK"));

    expect(result.current).toMatchObject({ clan: "VTK", isYours: false });
    expect(renderHook(useClan).result.current.clan).toBe("EKO");
  });
});
