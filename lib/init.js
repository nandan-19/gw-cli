
import fs from "fs";
import path from "path";
import inquirer from "inquirer";
import { setupGitHooks } from "./gitHooks.js";
import { scanProject } from "./scanner.js";

export default function initProject() {
  const cwd = process.cwd();
  const gitDir = path.join(cwd, ".git");

  inquirer.prompt([
    { type: "confirm", name: "confirm", message: "Enable Ghost Writer for this project?", default: true }
  ]).then(answers => {
    if (!answers.confirm) return console.log("Ghost Writer not enabled.");

    // Step 1: Check for Git
    if (!fs.existsSync(gitDir)) {
      console.log("No Git repo found. Initializing...");
      require("child_process").execSync("git init", { cwd });
    }

    // Step 2: Install Git Hooks
    setupGitHooks(gitDir);

    // Step 3: Scan project and create hidden log
    scanProject(cwd);

    console.log("✅ Ghost Writer initialized!");
  });
}
