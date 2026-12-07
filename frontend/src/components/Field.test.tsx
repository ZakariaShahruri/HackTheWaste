import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TextField } from "./Field";

describe("TextField", () => {
  it("labels the input and reads its hint with it", () => {
    render(<TextField label="Password" hint="At least 8 characters." />);

    const input = screen.getByLabelText("Password");
    expect(input).toHaveAccessibleDescription("At least 8 characters.");
    expect(input).not.toBeInvalid();
  });

  it("marks the input invalid and says what to fix", () => {
    render(<TextField label="Confirm password" hint="Type it again." error="This doesn't match" />);

    const input = screen.getByLabelText("Confirm password");
    expect(input).toBeInvalid();
    expect(input).toHaveAccessibleDescription("Type it again. This doesn't match");
  });
});
