
import fs from "fs";
import path from "path";
import os from "os";
import { IGNORE_DIRS } from "./constants.js";
import { safeExec } from "./gitUtils.js";

export function getProjectTree(cwd) {
  const platform = os.platform();

  if (platform === "win32") {
    let output = safeExec(`tree /F /A`, cwd);
    if (!output.trim()) output = buildTreeNode(cwd);
    return output;
  } else {
    let output = safeExec(`tree -a -I "${Array.from(IGNORE_DIRS).join("|")}"`, cwd);
    if (!output.trim()) {
      output = safeExec(
        `find . -type d \\( ${Array.from(IGNORE_DIRS).map(name => `-name ${name}`).join(" -o ")} \\) -prune -o -print`,
        cwd
      );
    }
    if (!output.trim()) output = buildTreeNode(cwd);
    return output;
  }
}

function buildTreeNode(dir, prefix = "") {
  let tree = "";
  const files = fs.readdirSync(dir, { withFileTypes: true });

  files.forEach((file, idx) => {
    if (IGNORE_DIRS.has(file.name)) return;

    const connector = idx === files.length - 1 ? "└── " : "├── ";
    tree += prefix + connector + file.name + "\n";

    if (file.isDirectory()) {
      tree += buildTreeNode(
        path.join(dir, file.name),
        prefix + (idx === files.length - 1 ? "    " : "│   ")
      );
    }
  });

  return tree;
}
