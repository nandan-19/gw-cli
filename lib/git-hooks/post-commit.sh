#!/bin/sh
commit_hash=$(git rev-parse HEAD)
author=$(git log -1 --pretty=format:'%an')
date=$(git log -1 --pretty=format:'%ad')
message=$(git log -1 --pretty=format:'%s')
branch=$(git rev-parse --abbrev-ref HEAD)

echo "{
  \"commit\": \"$commit_hash\",
  \"author\": \"$author\",
  \"date\": \"$date\",
  \"branch\": \"$branch\",
  \"message\": \"$message\"
}" >.git/.last_commit_meta.json

git log -n 20 --pretty=format:'%h %s' >.git/.recent_commits.txt
git diff HEAD~1 HEAD >.git/.last_changes.txt
node lib/logUpdate.js "post-commit"
