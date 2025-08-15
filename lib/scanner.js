import fs from "fs";
import path from "path";
import { execSync } from "child_process";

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

  try {
    // Project tree (ignore big folders)
    data.projectTree = execSync(`tree -a -I "node_modules|.git|.venv|__pycache__"`, { cwd }).toString();

    if (data.gitPresent) {
      // Git branches
      data.branches = execSync(`git branch -a`, { cwd }).toString();

      // Recent commits
      data.recentCommits = execSync(`git log -n 20 --pretty=format:"%h | %an | %ar | %s" --graph --all`, { cwd }).toString();

      // Git status
      data.gitStatus = execSync(`git status -sb`, { cwd }).toString();

      // Diff of staged files
      try {
        data.stagedDiff = execSync(`git diff --cached`, { cwd }).toString();
      } catch { }
    }

    // Dependencies
    if (fs.existsSync(path.join(cwd, "package.json"))) {
      try {
        data.dependencies = execSync(`npm list --depth=0`, { cwd }).toString();
      } catch {
        data.dependencies = "npm list failed";
      }
    }

    // Configs (optional)
    ["package.json", "README.md", ".gitignore"].forEach(file => {
      const filePath = path.join(cwd, file);
      if (fs.existsSync(filePath)) {
        data.configs[file] = fs.readFileSync(filePath, "utf8");
      }
    });

  } catch (err) {
    data.error = err.message;
  }

  fs.writeFileSync(logFile, JSON.stringify(data, null, 2));
  console.log("📄 Project fully scanned & info saved.");
}
