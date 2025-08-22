#!/bin/sh
echo "📄 Capturing staged diff..."
git diff --cached >.git/.last_commit_diff.txt
node lib/logUpdate.js "pre-commit"
