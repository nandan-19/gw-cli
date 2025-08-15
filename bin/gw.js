#!/usr/bin/env node

import { program } from "commander";
import fs from "fs";
import path from "path";
import inquirer from "inquirer";
import figlet from "figlet";
import gradient from "gradient-string";
import chalk from "chalk";

import initProject from "../lib/init.js";

// Placeholder for new project workflow
async function newProjectWorkflow() {
  console.log(chalk.green("🚀 New project workflow triggered!"));
  console.log(chalk.gray("You can update this function later for new project setup.\n"));
}

// Fancy banner
function showBanner() {
  console.clear();
  console.log(
    gradient.pastel.multiline(
      figlet.textSync("Ghost Writer", { font: "ANSI Shadow" })
    )
  );
  console.log(chalk.cyanBright("🎩 Your AI-powered Git & Project Assistant\n"));
}

// Detect if the project directory is empty or has user files
function isExistingProject(cwd) {
  const files = fs.readdirSync(cwd).filter(f => !["node_modules", ".git", ".DS_Store"].includes(f));
  return files.length > 0;
}

// Interactive workflow selection
async function selectWorkflow() {
  const cwd = process.cwd();

  if (isExistingProject(cwd)) {
    const { proceed } = await inquirer.prompt([
      {
        type: "confirm",
        name: "proceed",
        message: chalk.yellow(
          "Existing project detected. Do you want to initialize Ghost Writer here?"
        ),
        default: true,
      },
    ]);

    if (proceed) {
      await initProject();
    } else {
      console.log(chalk.red("⚠️ Aborted. No changes made."));
    }
  } else {
    const { choice } = await inquirer.prompt([
      {
        type: "list",
        name: "choice",
        message: chalk.cyan("New project detected! What would you like to do?"),
        choices: [
          { name: "Start new Ghost Writer project setup", value: "init" },
          { name: "Random workflow (placeholder)", value: "random" },
        ],
      },
    ]);

    if (choice === "init") await initProject();
    else await newProjectWorkflow();
  }
}

// CLI setup
program
  .name("gw")
  .description("Ghost Writer CLI")
  .version("1.0.0");

program
  .command("start")
  .description("Start Ghost Writer in your project")
  .action(async () => {
    showBanner();
    await selectWorkflow();
  });

program.parse(process.argv);
