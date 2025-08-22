import fs from "fs";
import path from "path";
import inquirer from "inquirer";
import { execSync } from "child_process";
import chalk from "chalk";
import ora from "ora";

import { setupGitHooks } from "./setupGitHooks.js";
import { scanProject } from "../scanners/projectScanner.js";
import { scanExistingProject } from "../scanners/snapshot.js";
import { enableLiveTracking } from "../scan.js";
export default async function initProject() {
  const cwd = process.cwd();
  const gitDir = path.join(cwd, ".git");

  // Ask once if user wants GW enabled
  const { confirm } = await inquirer.prompt([
    {
      type: "confirm",
      name: "confirm",
      message: chalk.cyanBright("Enable Ghost Writer for this project?"),
      default: true,
    },
  ]);

  if (!confirm) {
    console.log(chalk.yellow("⚠️ Ghost Writer not enabled. Exiting...\n"));
    return;
  }

  // Step 1: Ensure Git repo
  let spinner = ora("Checking Git repository...").start();
  await new Promise((res) => setTimeout(res, 400));

  if (!fs.existsSync(gitDir)) {
    spinner.warn("No Git repo found.");
    spinner = ora("Initializing Git repository...").start();
    execSync("git init", { cwd });
    spinner.succeed(chalk.green("Git repository initialized ✅"));
  } else {
    spinner.succeed(chalk.green("Git repository found ✅"));
  }

  // Step 2: Install Git hooks
  spinner = ora("Installing Git hooks...").start();
  setupGitHooks(gitDir);
  spinner.succeed(chalk.green("Git hooks installed ✅"));

  // Step 3: Scan Project
  spinner = ora("Scanning project...").start();
  scanExistingProject(cwd);
  scanProject(cwd);
  spinner.succeed(chalk.green("Project scan complete ✅"));

  console.log(
    chalk.magentaBright("\n✨ Ghost Writer is now active in this project!")
  );
  console.log(
    chalk.gray("All Git activity and project structure are tracked for AI assistance.\n")
  );

  enableLiveTracking(process.cwd());

  console.log("✅ Project initialized and live tracking started.");

}
