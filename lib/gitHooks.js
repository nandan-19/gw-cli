import fs from "fs";
import path from "path";

export function setupGitHooks(gitDir) {
  const hooksDir = path.join(gitDir, "hooks");

  const hooks = {
    "pre-commit": `#!/bin/sh
# Capture staged diff for LLM context
echo "📄 Capturing staged diff..."
git diff --cached > .git/.last_commit_diff.txt
node lib/logUpdate.js "pre-commit"
`,

    "commit-msg": `#!/bin/sh
# Just log commit message — no validation
commit_msg_file=$1
commit_msg=$(cat "$commit_msg_file")
echo "📝 Commit message: $commit_msg"
node lib/logUpdate.js "commit-msg" "$commit_msg"
`,

    "post-commit": `#!/bin/sh
# Capture commit metadata for LLM context
commit_hash=$(git rev-parse HEAD)
author=$(git log -1 --pretty=format:'%an')
date=$(git log -1 --pretty=format:'%ad')
message=$(git log -1 --pretty=format:'%s')
branch=$(git rev-parse --abbrev-ref HEAD)

echo "{
  \\"commit\\": \\"$commit_hash\\",
  \\"author\\": \\"$author\\",
  \\"date\\": \\"$date\\",
  \\"branch\\": \\"$branch\\",
  \\"message\\": \\"$message\\"
}" > .git/.last_commit_meta.json

git log -n 20 --pretty=format:'%h %s' > .git/.recent_commits.txt
git diff HEAD~1 HEAD > .git/.last_changes.txt
node lib/logUpdate.js "post-commit"
`,

    "pre-push": `#!/bin/sh
# Optional logging only — no blocking
echo "📤 Preparing to push..."
node lib/logUpdate.js "pre-push"
`,

    "post-merge": `#!/bin/sh
# After merge, regenerate dependency & file tree context
echo "📂 Updating project file tree..."
tree -I 'node_modules|.git' > .git/.file_tree.txt || true

echo "📦 Listing dependencies..."
npm list --depth=0 > .git/.dependencies.txt || true
node lib/logUpdate.js "post-merge"
`
  };

  if (!fs.existsSync(hooksDir)) fs.mkdirSync(hooksDir);

  for (const [hookName, script] of Object.entries(hooks)) {
    fs.writeFileSync(path.join(hooksDir, hookName), script, { mode: 0o755 });
  }

  console.log("📌 Relaxed Git hooks installed — no strict checks.");
}
