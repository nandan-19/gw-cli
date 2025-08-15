import fs from "fs";
import path from "path";
import { execSync } from "child_process";
import os from "os";

function safeExec(cmd, cwd) {
  try {
    return execSync(cmd, { cwd, stdio: ["ignore", "pipe", "ignore"] }).toString();
  } catch {
    return "";
  }
}

function getProjectTree(cwd) {
  const platform = os.platform();

  // Try native commands first
  if (platform === "win32") {
    // Windows fallback
    let output = safeExec(`tree /F /A`, cwd);
    if (!output.trim()) {
      output = buildTreeNode(cwd); // Node.js fallback
    }
    return output;
  } else {
    // Linux / macOS
    let output = safeExec(`tree -a -I "node_modules|.git|.venv|__pycache__"`, cwd);
    if (!output.trim()) {
      output = safeExec(`find . -type d \\( -name node_modules -o -name .git -o -name .venv -o -name __pycache__ \\) -prune -o -print`, cwd);
    }
    if (!output.trim()) {
      output = buildTreeNode(cwd); // Node.js fallback
    }
    return output;
  }
}

// Pure Node.js recursive tree builder (cross-platform safe)
function buildTreeNode(dir, prefix = "") {
  let tree = "";
  const files = fs.readdirSync(dir, { withFileTypes: true });

  files.forEach((file, idx) => {
    const connector = idx === files.length - 1 ? "└── " : "├── ";
    tree += prefix + connector + file.name + "\n";
    if (file.isDirectory() && !["node_modules", ".git", ".venv", "__pycache__"].includes(file.name)) {
      tree += buildTreeNode(path.join(dir, file.name), prefix + (idx === files.length - 1 ? "    " : "│   "));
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

  // 1️⃣ Project tree
  data.projectTree = getProjectTree(cwd);

  if (data.gitPresent) {
    // 2️⃣ Git branches
    data.branches = safeExec(`git branch -a`, cwd);

    // 3️⃣ Recent commits
    data.recentCommits = safeExec(`git log -n 20 --pretty=format:"%h | %an | %ar | %s" --graph --all`, cwd);

    // 4️⃣ Git status
    data.gitStatus = safeExec(`git status -sb`, cwd);

    // 5️⃣ Staged diff
    data.stagedDiff = safeExec(`git diff --cached`, cwd);
  }

  // 6️⃣ Dependencies
  if (fs.existsSync(path.join(cwd, "package.json"))) {
    data.dependencies = safeExec(`npm list --depth=0`, cwd) || "npm list failed";
  }

  // 7️⃣ Configs
  ["package.json", "README.md", ".gitignore"].forEach(file => {
    const filePath = path.join(cwd, file);
    if (fs.existsSync(filePath)) {
      data.configs[file] = fs.readFileSync(filePath, "utf8");
    }
  });

  fs.writeFileSync(logFile, JSON.stringify(data, null, 2));
  console.log("📄 Project fully scanned & info saved.");
}
