import { describe, it, expect, vi } from "vitest";

vi.mock("ora", () => {
  const spinner = {
    start: vi.fn().mockReturnThis(),
    succeed: vi.fn().mockReturnThis(),
    fail: vi.fn().mockReturnThis(),
  };
  return { default: vi.fn(() => spinner) };
});

vi.mock("chalk", () => ({
  default: {
    green: (s: string) => `[green]${s}`,
    red: (s: string) => `[red]${s}`,
    yellow: (s: string) => `[yellow]${s}`,
    cyan: (s: string) => `[cyan]${s}`,
  },
}));

import * as ui from "../lib/ui.js";
import { CliError, handleError } from "../lib/errors.js";

describe("ui", () => {
  it("success prints green message", () => {
    const spy = vi.spyOn(console, "log").mockImplementation(() => {});
    ui.success("done");
    expect(spy).toHaveBeenCalledWith("[green]✔ done");
    spy.mockRestore();
  });

  it("error prints red message", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    ui.error("fail");
    expect(spy).toHaveBeenCalledWith("[red]✖ fail");
    spy.mockRestore();
  });

  it("warn prints yellow message", () => {
    const spy = vi.spyOn(console, "log").mockImplementation(() => {});
    ui.warn("caution");
    expect(spy).toHaveBeenCalledWith("[yellow]⚠ caution");
    spy.mockRestore();
  });

  it("info prints cyan message", () => {
    const spy = vi.spyOn(console, "log").mockImplementation(() => {});
    ui.info("note");
    expect(spy).toHaveBeenCalledWith("[cyan]ℹ note");
    spy.mockRestore();
  });

  it("withSpinner resolves on success", async () => {
    const result = await ui.withSpinner("loading", async () => 42);
    expect(result).toBe(42);
  });

  it("withSpinner re-throws on failure", async () => {
    await expect(
      ui.withSpinner("loading", async () => {
        throw new Error("boom");
      }),
    ).rejects.toThrow("boom");
  });
});

describe("errors", () => {
  it("CliError has exitCode", () => {
    const err = new CliError("bad input", 2);
    expect(err.message).toBe("bad input");
    expect(err.exitCode).toBe(2);
  });

  it("CliError defaults exitCode to 1", () => {
    const err = new CliError("oops");
    expect(err.exitCode).toBe(1);
  });

  it("handleError exits with CliError exitCode", () => {
    const exitSpy = vi
      .spyOn(process, "exit")
      .mockImplementation(() => undefined as never);
    const errorSpy = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    handleError(new CliError("fail", 2));
    expect(exitSpy).toHaveBeenCalledWith(2);

    exitSpy.mockRestore();
    errorSpy.mockRestore();
  });
});
