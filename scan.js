
import { scanExistingProject } from "./scanners/snapshot.js";
import { scanProject } from "./scanners/projectScanner.js";
import { startWatcher } from "./lib/watcher.js";

export { scanExistingProject, scanProject };

export function enableLiveTracking(projectPath) {
  startWatcher(projectPath);
}
