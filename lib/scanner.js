import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import os from "os";
import crypto from "crypto";
import { startWatcher } from "./watcher.js";

// Common folders & files to ignore for all major languages
const IGNORE_DIRS = new Set([
  // JavaScript / Node.js
  "node_modules", "bower_components",

  //Self ignorance files
  ".gw",

  // Python
  "__pycache__", ".venv", "venv", "env", ".mypy_cache", ".pytest_cache",

  // Java / Kotlin / Scala
  "target", "build", ".gradle", ".idea",

  // PHP / Composer
  "vendor",

  // C / C++ / Rust / Go
  "bin", "obj", "out", "debug", "release",

  // Frontend
  "dist", ".next", ".nuxt", ".parcel-cache", ".vite", ".angular",

  // General
  ".git", ".svn", ".hg", ".DS_Store", "Thumbs.db"
]);

const FILE_EXTENSIONS = new Set([
  ".js", ".ts", ".py", ".java", ".cpp", ".c", ".go", ".rs", ".php",
  ".html", ".css", ".json", ".md", ".yml", ".yaml", ".tsx", ".jsx"
]);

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

/**
 * Compare snapshots to detect added, removed, modified files
 */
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

function safeExec(cmd, cwd) {
  try {
    return execSync(cmd, { cwd, stdio: ["ignore", "pipe", "ignore"] }).toString();
  } catch {
    return "";
  }
}

function getProjectTree(cwd) {
  const platform = os.platform();

  if (platform === "win32") {
    let output = safeExec(`tree /F /A`, cwd);
    if (!output.trim()) output = buildTreeNode(cwd);
    return output;
  } else {
    let output = safeExec(`tree -a -I "${Array.from(IGNORE_DIRS).join("|")}"`, cwd);
    if (!output.trim()) {
      output = safeExec(
        `find . -type d \\( ${Array.from(IGNORE_DIRS)
          .map(name => `-name ${name}`)
          .join(" -o ")} \\) -prune -o -print`,
        cwd
      );
    }
    if (!output.trim()) output = buildTreeNode(cwd);
    return output;
  }
}

function buildTreeNode(dir, prefix = "") {
  let tree = "";
  const files = fs.readdirSync(dir, { withFileTypes: true });

  files.forEach((file, idx) => {
    if (IGNORE_DIRS.has(file.name)) return; // Skip ignored dirs

    const connector = idx === files.length - 1 ? "└── " : "├── ";
    tree += prefix + connector + file.name + "\n";

    if (file.isDirectory()) {
      tree += buildTreeNode(
        path.join(dir, file.name),
        prefix + (idx === files.length - 1 ? "    " : "│   ")
      );
    }
  });

  return tree;
}

export function scanProject(cwd) {
  const hiddenDir = path.join(cwd, ".gw");
  if (!fs.existsSync(hiddenDir)) fs.mkdirSync(hiddenDir);

  const logFile = path.join(hiddenDir, "project_info.json");

  const data = {
    scannedAt: new Date().toISOString(),
    gitPresent: fs.existsSync(path.join(cwd, ".git")),
    projectTree: "",
    branches: "",
    recentCommits: "",
    gitStatus: "",
    stagedDiff: "",
    dependencies: "",
    configs: {}
  };

  // Project tree
  data.projectTree = getProjectTree(cwd);

  if (data.gitPresent) {
    data.branches = safeExec(`git branch -a`, cwd);
    data.recentCommits = safeExec(`git log -n 20 --pretty=format:"%h | %an | %ar | %s" --graph --all`, cwd);
    data.gitStatus = safeExec(`git status -sb`, cwd);
    data.stagedDiff = safeExec(`git diff --cached`, cwd);
  }

  if (fs.existsSync(path.join(cwd, "package.json"))) {
    data.dependencies = safeExec(`npm list --depth=0`, cwd) || "npm list failed";
  }

  ["package.json", "README.md", ".gitignore"].forEach(file => {
    const filePath = path.join(cwd, file);
    if (fs.existsSync(filePath)) {
      data.configs[file] = fs.readFileSync(filePath, "utf8");
    }
  });

  fs.writeFileSync(logFile, JSON.stringify(data, null, 2));
  console.log("📄 Project fully scanned & info saved. Pls go and check in GUI");
}

export function enableLiveTracking(projectPath) {
  startWatcher(projectPath);
}
