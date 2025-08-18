
import chokidar from "chokidar";
import fs from "fs";
import path from "path";
import { getFileDiff } from "./diffUtils.js";

// Store last snapshot of file contents in memory
const fileSnapshots = new Map();

/**
 * Start watching the project folder for changes
 * @param {string} projectPath
 */
export function startWatcher(projectPath) {
  console.log(`👀 Watching project at: ${projectPath}`);

  const watcher = chokidar.watch(projectPath, {
    ignored: /node_modules|\.git/,
    persistent: true,
  });

  watcher
    .on("add", filePath => {
      const content = fs.readFileSync(filePath, "utf-8");
      fileSnapshots.set(filePath, content);

      console.log(`🆕 File added: ${path.relative(projectPath, filePath)}`);
    })
    .on("change", filePath => {
      const newContent = fs.readFileSync(filePath, "utf-8");
      const oldContent = fileSnapshots.get(filePath) || "";

      const diff = getFileDiff(oldContent, newContent);
      fileSnapshots.set(filePath, newContent);

      if (diff.added.length > 0 || diff.removed.length > 0) {
        console.log(`✏️ File modified: ${path.relative(projectPath, filePath)}`);
        if (diff.added.length) {
          console.log("   ➕ Added:");
          console.log(diff.added.join("\n"));
        }
        if (diff.removed.length) {
          console.log("   ➖ Removed:");
          console.log(diff.removed.join("\n"));
        }
      }
    })
    .on("unlink", filePath => {
      fileSnapshots.delete(filePath);
      console.log(`🗑️ File removed: ${path.relative(projectPath, filePath)}`);
    });
}
