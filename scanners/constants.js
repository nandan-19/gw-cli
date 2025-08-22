
export const IGNORE_DIRS = new Set([
  "node_modules", "bower_components", ".gw",
  "__pycache__", ".venv", "venv", "env", ".mypy_cache", ".pytest_cache",
  "target", "build", ".gradle", ".idea",
  "vendor",
  "bin", "obj", "out", "debug", "release",
  "dist", ".next", ".nuxt", ".parcel-cache", ".vite", ".angular",
  ".git", ".svn", ".hg", ".DS_Store", "Thumbs.db"
]);

export const FILE_EXTENSIONS = new Set([
  ".js", ".ts", ".py", ".java", ".cpp", ".c", ".go", ".rs", ".php",
  ".html", ".css", ".json", ".md", ".yml", ".yaml", ".tsx", ".jsx"
]);
