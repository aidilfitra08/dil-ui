import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ThemeProvider } from "../../../theme";
import { Alert } from "./Alert";

describe("Alert", () => {
  it("uses role='status' for info/success and role='alert' for warning/danger by default", () => {
    const { rerender } = render(
      <ThemeProvider theme="retroterminal" mode="light">
        <Alert variant="info">Informational notice</Alert>
      </ThemeProvider>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Informational notice");

    rerender(
      <ThemeProvider theme="retroterminal" mode="light">
        <Alert variant="success">Saved successfully</Alert>
      </ThemeProvider>,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Saved successfully");

    rerender(
      <ThemeProvider theme="retroterminal" mode="light">
        <Alert variant="warning">Pending approval</Alert>
      </ThemeProvider>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Pending approval");

    rerender(
      <ThemeProvider theme="retroterminal" mode="light">
        <Alert variant="danger">Invalid credentials</Alert>
      </ThemeProvider>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Invalid credentials");
  });

  it("renders optional title, icon, and custom role override", () => {
    render(
      <ThemeProvider theme="neobrutalism" mode="dark">
        <Alert
          variant="danger"
          role="status"
          title="Validation error"
          icon={<span data-testid="alert-icon">!</span>}
        >
          Unsafe URL blocked.
        </Alert>
      </ThemeProvider>,
    );

    const banner = screen.getByRole("status");
    expect(banner).toHaveTextContent("Validation error");
    expect(banner).toHaveTextContent("Unsafe URL blocked.");
    expect(screen.getByTestId("alert-icon")).toBeInTheDocument();
  });
});
