
import fs from "fs";
import path from "path";
import { safeExec } from "./gitUtils.js";

export function scanDependencies(cwd) {
  if (fs.existsSync(path.join(cwd, "package.json"))) {
    return safeExec(`npm list --depth=0`, cwd) || "npm list failed";
  }
  return "";
}
