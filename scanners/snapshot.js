
import fs from "fs";
import path from "path";
import { scanFiles } from "./fileScanner.js";

function compareSnapshots(oldFiles, newFiles) {
  const oldMap = new Map(oldFiles.map(f => [f.relativePath, f]));
  const newMap = new Map(newFiles.map(f => [f.relativePath, f]));

  const added = [];
  const removed = [];
  const modified = [];

  for (const [relPath, newFile] of newMap.entries()) {
    if (!oldMap.has(relPath)) {
      added.push(newFile);
    } else {
      const oldFile = oldMap.get(relPath);
      if (oldFile.hash !== newFile.hash || oldFile.size !== newFile.size) {
        modified.push(newFile);
      }
    }
  }

  for (const [relPath, oldFile] of oldMap.entries()) {
    if (!newMap.has(relPath)) {
      removed.push(oldFile);
    }
  }

  return { added, removed, modified };
}

export function scanExistingProject(cwd) {
  const hiddenDir = path.join(cwd, ".gw");
  if (!fs.existsSync(hiddenDir)) fs.mkdirSync(hiddenDir);

  const snapshotFile = path.join(hiddenDir, "project_files.json");
  let oldFiles = [];
  if (fs.existsSync(snapshotFile)) {
    oldFiles = JSON.parse(fs.readFileSync(snapshotFile, "utf8"));
  }

  const newFiles = scanFiles(cwd);
  const { added, removed, modified } = compareSnapshots(oldFiles, newFiles);

  fs.writeFileSync(snapshotFile, JSON.stringify(newFiles, null, 2));

  console.log(`📄 Scanned ${newFiles.length} files.`);
  console.log(`➕ Added: ${added.length}, ✂️ Removed: ${removed.length}, ✏️ Modified: ${modified.length}`);
}
