import * as ui from "./ui.js";

export class CliError extends Error {
  constructor(
    message: string,
    public exitCode: number = 1,
  ) {
    super(message);
    this.name = "CliError";
  }
}

export function handleError(err: unknown): never {
  if (err instanceof CliError) {
    ui.error(err.message);
    process.exit(err.exitCode);
  }
  ui.error("An unexpected error occurred:");
  console.error(err);
  process.exit(1);
}
