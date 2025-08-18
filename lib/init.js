// init.js
import fs from "fs";
import path from "path";
import inquirer from "inquirer";
import { execSync } from "child_process";
import figlet from "figlet";
import gradient from "gradient-string";
import chalk from "chalk";
import ora from "ora";

import { setupGitHooks } from "./gitHooks.js";
import { scanProject, scanExistingProject } from "./scanner.js";

export default async function initProject() {
  const cwd = process.cwd();
  const gitDir = path.join(cwd, ".git");

  // Epic Title Banner
  console.clear();
  console.log(
    gradient.pastel.multiline(
      figlet.textSync("Ghost Writer", { font: "ANSI Shadow" })
    )
  );
  console.log(chalk.gray("Your AI-powered Git & Project Assistant 🚀\n"));

  // Ask user for confirmation
  const { confirm } = await inquirer.prompt([
    {
      type: "confirm",
      name: "confirm",
      message: chalk.cyanBright("Enable Ghost Writer for this project?"),
      default: true,
    },
  ]);

  if (!confirm) {
    console.log(chalk.yellow("⚠️ Ghost Writer is not enabled.NOOOOO. Exiting...\n"));
    return;
  }

  // Step 1: Check or Initialize Git Repo
  let spinner = ora("Checking Git repository...").start();
  await new Promise((res) => setTimeout(res, 500));

  if (!fs.existsSync(gitDir)) {
    spinner.warn(chalk.yellow("No Git repo found."));
    spinner = ora("Initializing Git repository...").start();
    execSync("git init", { cwd });
    spinner.succeed(chalk.green("Git repository initialized ✅"));
  } else {
    spinner.succeed(chalk.green("Git repository found ✅"));
  }

  // Step 2: Install Git Hooks
  spinner = ora("Installing Git hooks...").start();
  await new Promise((res) => setTimeout(res, 500));
  setupGitHooks(gitDir);
  spinner.succeed(chalk.green("Git hooks installed ✅"));

  // Step 3: Scan Project & Create Hidden Log
  spinner = ora("Scanning project structure...").start();
  await new Promise((res) => setTimeout(res, 500));
  scanExistingProject(cwd);
  scanProject(cwd);
  spinner.succeed(chalk.green("Project scan complete ✅"));

  console.log(
    chalk.magentaBright(
      "\n✨ Ghost Writer is now watching over your code & commits!"
    )
  );
  console.log(
    chalk.gray(
      "Tip: All Git activity and project structure is now tracked for AI assistance.\n"
    )
  );
}
