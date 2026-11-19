import { watch } from "node:fs";
import { lstat } from "node:fs/promises";
import { resolve } from "node:path";

export async function watchUploads(dir = process.env.UPLOADS_DIR ?? "./uploads") {
  const uploadRoot = resolve(dir);
  const rootInfo = await lstat(uploadRoot);
  if (!rootInfo.isDirectory() || rootInfo.isSymbolicLink()) {
    throw new Error("Upload watch root must be a real directory");
  }

  // Watch only direct children. Recursive watches can cross nested permission
  // boundaries and expose descendant names to the process.
  const watcher = watch(uploadRoot, { recursive: false }, () => {
    // Do not log paths or names from the watched filesystem.
  });

  watcher.on("error", (error) => {
    console.error("Upload directory watcher failed:", error.message);
  });

  return watcher;
}

