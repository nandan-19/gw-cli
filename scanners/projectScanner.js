
import fs from "fs";
import path from "path";
import { getProjectTree } from "./treeBuilder.js";
import { safeExec } from "./gitUtils.js";
import { scanDependencies } from "./dependencyScanner.js";

export function scanProject(cwd) {
  const hiddenDir = path.join(cwd, ".gw");
  if (!fs.existsSync(hiddenDir)) fs.mkdirSync(hiddenDir);

  const logFile = path.join(hiddenDir, "project_info.json");

  const data = {
    scannedAt: new Date().toISOString(),
    gitPresent: fs.existsSync(path.join(cwd, ".git")),
    projectTree: getProjectTree(cwd),
    branches: "",
    recentCommits: "",
    gitStatus: "",
    stagedDiff: "",
    dependencies: "",
    configs: {}
  };

  if (data.gitPresent) {
    data.branches = safeExec(`git branch -a`, cwd);
    data.recentCommits = safeExec(`git log -n 20 --pretty=format:"%h | %an | %ar | %s" --graph --all`, cwd);
    data.gitStatus = safeExec(`git status -sb`, cwd);
    data.stagedDiff = safeExec(`git diff --cached`, cwd);
  }

  data.dependencies = scanDependencies(cwd);

  ["package.json", "README.md", ".gitignore"].forEach(file => {
    const filePath = path.join(cwd, file);
    if (fs.existsSync(filePath)) {
      data.configs[file] = fs.readFileSync(filePath, "utf8");
    }
  });

  fs.writeFileSync(logFile, JSON.stringify(data, null, 2));
  console.log("📄 Project fully scanned & info saved. Pls go and check in GUI");
}
