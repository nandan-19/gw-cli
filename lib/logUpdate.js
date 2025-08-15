
// .gw/logUpdate.js
import fs from "fs";
import path from "path";

const event = process.argv[2];
const cwd = process.cwd();
const logFile = path.join(cwd, ".gw", "activity.log");

fs.appendFileSync(logFile, `\n[${new Date().toISOString()}] Event: ${event}`);
