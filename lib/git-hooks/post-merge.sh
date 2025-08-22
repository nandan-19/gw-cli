#!/bin/sh
echo "📂 Updating project file tree..."
tree -I 'node_modules|.git' >.git/.file_tree.txt || true

echo "📦 Listing dependencies..."
npm list --depth=0 >.git/.dependencies.txt || true
node lib/logUpdate.js "post-merge"
