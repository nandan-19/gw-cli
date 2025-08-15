#!/usr/bin/env node


import { program } from "commander";
import initProject from "../lib/init.js";

program
  .name("gw")
  .description("Ghost Writer CLI")
  .version("1.0.0");

program
  .command("init")
  .description("Initialize Ghost Writer in your project")
  .action(() => {
    initProject();
  });

program.parse(process.argv);
