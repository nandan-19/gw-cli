#!/usr/bin/env node

import { program } from "commander";
import chalk from "chalk";

import initProject from "../lib/init.js";
import { showBanner } from "../lib/utils.js";

// CLI setup
program
  .name("gw")
  .description("Ghost Writer CLI — Your AI-powered Git & Project Assistant")
  .version("1.0.0");

program
  .command("start")
  .description("Start Ghost Writer in your project")
  .action(async () => {
    showBanner();
    await initProject();
  });

program.parse(process.argv);
