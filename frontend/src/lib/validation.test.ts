import { describe, expect, it } from "vitest";
import { checkEmail, checkNewPassword, required } from "./validation";

describe("checkEmail", () => {
  it.each(["a@kuleuven.be", " student@student.kuleuven.be "])("accepts %s", (email) => {
    expect(checkEmail(email)).toBeNull();
  });

  it.each(["", "   "])("asks for an address when it's blank", (email) => {
    expect(checkEmail(email)).toBe("Enter your email address");
  });

  it.each(["a", "a@kuleuven", "a @kuleuven.be", "@kuleuven.be"])("explains the format for %s", (email) => {
    expect(checkEmail(email)).toMatch(/like name@/);
  });
});

describe("checkNewPassword", () => {
  it("asks for one when it's blank", () => {
    expect(checkNewPassword("")).toBe("Choose a password");
  });

  it("wants at least 8 characters, like the backend", () => {
    expect(checkNewPassword("1234567")).toBe("Use at least 8 characters");
    expect(checkNewPassword("12345678")).toBeNull();
  });
});

it("required only fails on an empty value", () => {
  const check = required("Enter your password");
  expect(check("")).toBe("Enter your password");
  expect(check(" ")).toBeNull();
});
