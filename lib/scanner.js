import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import os from "os";

// Common folders & files to ignore for all major languages
const IGNORE_DIRS = new Set([
  // JavaScript / Node.js
  "node_modules", "bower_components",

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
  console.log("📄 Project fully scanned & info saved.");
}
