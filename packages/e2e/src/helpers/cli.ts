import { execa, type Options } from "execa";
import { resolve } from "node:path";

const CLI_ENTRY = resolve(
  import.meta.dirname,
  "../../../cli/dist/index.js",
);

export interface CliResult {
  stdout: string;
  stderr: string;
  exitCode: number;
}

export async function runCli(
  args: string[],
  opts: {
    cwd?: string;
    env?: Record<string, string>;
  } = {},
): Promise<CliResult> {
  const result = await execa("node", [CLI_ENTRY, ...args], {
    cwd: opts.cwd,
    env: { ...process.env, ...opts.env },
    reject: false,
  });

  return {
    stdout: result.stdout,
    stderr: result.stderr,
    exitCode: result.exitCode,
  };
}
