import fs from "fs";
import path from "path";
import { scanFiles } from "./scanner.js"; // ✅ static import

const cwd = process.cwd();
const hiddenDir = path.join(cwd, ".gw");
if (!fs.existsSync(hiddenDir)) fs.mkdirSync(hiddenDir);

const event = process.argv[2];
const extra = process.argv.slice(3).join(" ");
const timestamp = new Date().toISOString();

// Log generic activity
fs.appendFileSync(
  path.join(hiddenDir, "activity.log"),
  `[${timestamp}] Event: ${event}${extra ? ` | ${extra}` : ""}\n`
);

// 🔎 Handle post-commit
if (event === "post-commit") {
  const snapshotFile = path.join(hiddenDir, "project_files.json");

  // Previous snapshot
  const prevSnapshot = fs.existsSync(snapshotFile)
    ? JSON.parse(fs.readFileSync(snapshotFile, "utf8"))
    : [];

  // Current snapshot
  const currentFiles = scanFiles(cwd);

  // ✅ Debugging (you can remove later)
  console.log(`📂 Files scanned: ${currentFiles.length}`);
  console.log(`📂 Previous snapshot ig. idk bruh: ${prevSnapshot.length}`);

  // Build comparison map
  const prevMap = new Map(prevSnapshot.map(f => [f.relativePath, f]));
  const metadataDiff = { added: [], removed: [], modified: [] };

  for (const file of currentFiles) {
    const prev = prevMap.get(file.relativePath);
    if (!prev) {
      metadataDiff.added.push(file.relativePath);
    } else if (prev.hash !== file.hash) {
      metadataDiff.modified.push(file.relativePath);
    }
    prevMap.delete(file.relativePath);
  }

  metadataDiff.removed = Array.from(prevMap.keys());

  // Save diff
  fs.writeFileSync(
    path.join(hiddenDir, "last_commit_metadata.json"),
    JSON.stringify(metadataDiff, null, 2)
  );

  // Update snapshot for next run
  fs.writeFileSync(snapshotFile, JSON.stringify(currentFiles, null, 2));

  console.log("📝 Post-commit metadata diff generated.");
  console.log(metadataDiff); // ✅ See results in console
}
