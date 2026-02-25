import { execaNode, type ResultPromise } from "execa";
import { resolve } from "node:path";

const REGISTRY_DIR = resolve(import.meta.dirname, "../../../../registry");

let proc: ResultPromise | undefined;

export async function startRegistry(port = 8799): Promise<void> {
  proc = execaNode("node_modules/.pnpm/wrangler@3.100.0/node_modules/wrangler/bin/wrangler.js", [
    "dev",
    "--local",
    "--port",
    String(port),
  ], {
    cwd: REGISTRY_DIR,
    env: { ...process.env, SKIP_AUTH: "true" },
    stdout: "pipe",
    stderr: "pipe",
  });

  // Wait for the server to be ready
  await new Promise<void>((resolve, reject) => {
    const timeout = setTimeout(() => reject(new Error("Registry startup timeout")), 15_000);

    const onData = (data: Buffer) => {
      if (data.toString().includes("Ready on")) {
        clearTimeout(timeout);
        resolve();
      }
    };

    proc!.stdout?.on("data", onData);
    proc!.stderr?.on("data", onData);
    proc!.on("error", (err) => {
      clearTimeout(timeout);
      reject(err);
    });
  });
}

export async function stopRegistry(): Promise<void> {
  if (proc) {
    proc.kill("SIGTERM");
    await proc.catch(() => {});
    proc = undefined;
  }
}
