import * as tar from "tar";
import { mkdirSync, existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { randomBytes } from "node:crypto";

/** Create a tarball (.tar.gz) from a directory, returns the buffer. */
export async function packDirectory(dir: string): Promise<Buffer> {
  const tmpFile = join(
    tmpdir(),
    `mcpak-${randomBytes(8).toString("hex")}.tar.gz`,
  );

  await tar.create(
    {
      gzip: true,
      file: tmpFile,
      cwd: dir,
    },
    ["."],
  );

  const { readFileSync, unlinkSync } = await import("node:fs");
  const buf = readFileSync(tmpFile);
  unlinkSync(tmpFile);
  return buf;
}

/** Extract a tarball buffer to a target directory. */
export async function extractTarball(
  tarballBuf: Buffer | ArrayBuffer,
  targetDir: string,
): Promise<void> {
  if (!existsSync(targetDir)) {
    mkdirSync(targetDir, { recursive: true });
  }

  // Write buffer to temp file, then extract
  const tmpFile = join(
    tmpdir(),
    `mcpak-${randomBytes(8).toString("hex")}.tar.gz`,
  );
  writeFileSync(tmpFile, Buffer.from(tarballBuf));

  await tar.extract({
    file: tmpFile,
    cwd: targetDir,
  });

  const { unlinkSync } = await import("node:fs");
  unlinkSync(tmpFile);
}
