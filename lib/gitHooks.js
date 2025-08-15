
import fs from "fs";
import path from "path";

export function setupGitHooks(gitDir) {
  const hooksDir = path.join(gitDir, "hooks");

  const preCommitHook = `#!/bin/sh
node lib/logUpdate.js "pre-commit"
`;

  if (!fs.existsSync(hooksDir)) fs.mkdirSync(hooksDir);

  fs.writeFileSync(path.join(hooksDir, "pre-commit"), preCommitHook, { mode: 0o755 });
  console.log("📌 Git hooks installed.");
}
