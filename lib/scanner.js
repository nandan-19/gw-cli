
import fs from "fs";
import path from "path";

export function scanProject(cwd) {
  const hiddenDir = path.join(cwd, ".gw");
  if (!fs.existsSync(hiddenDir)) fs.mkdirSync(hiddenDir);

  const logFile = path.join(hiddenDir, "activity.log");
  const files = fs.readdirSync(cwd).filter(f => f !== ".gw");

  fs.writeFileSync(logFile, JSON.stringify({
    createdAt: new Date(),
    files,
    gitPresent: fs.existsSync(path.join(cwd, ".git"))
  }, null, 2));

  console.log("📄 Project scanned & log created.");
}
