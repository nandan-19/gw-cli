
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { IGNORE_DIRS, FILE_EXTENSIONS } from "./constants.js";

function hashContent(content) {
  return crypto.createHash("sha256").update(content).digest("hex");
}

export function scanFiles(dir, baseDir = dir) {
  let files = [];

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    const relPath = path.relative(baseDir, fullPath);

    if (IGNORE_DIRS.has(entry.name)) continue;

    if (entry.isDirectory()) {
      files = files.concat(scanFiles(fullPath, baseDir));
    } else if (FILE_EXTENSIONS.has(path.extname(entry.name))) {
      const content = fs.readFileSync(fullPath, "utf8");
      files.push({
        relativePath: relPath,
        hash: hashContent(content),
        size: content.length,
        lastModified: fs.statSync(fullPath).mtime.toISOString(),
      });
    }
  }

  return files;
}
