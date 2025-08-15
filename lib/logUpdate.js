import fs from "fs";
import path from "path";

const event = process.argv[2];
const extra = process.argv.slice(3).join(" ");
const cwd = process.cwd();

const hiddenDir = path.join(cwd, ".gw");
if (!fs.existsSync(hiddenDir)) fs.mkdirSync(hiddenDir);

const logfile = path.join(hiddenDir, "activity.log");
const timestamp = new Date().toISOString();

fs.appendFileSync(
  logfile,
  `[${timestamp}] Event: ${event}${extra ? ` | ${extra}` : ""}\n`
);
