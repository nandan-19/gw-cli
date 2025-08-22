#!/bin/sh
commit_msg_file=$1
commit_msg=$(cat "$commit_msg_file")
echo "📝 Commit message: $commit_msg"
node lib/logUpdate.js "commit-msg" "$commit_msg"
