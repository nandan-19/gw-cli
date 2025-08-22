
import { execSync } from "child_process";

export function safeExec(cmd, cwd) {
  try {
    return execSync(cmd, { cwd, stdio: ["ignore", "pipe", "ignore"] }).toString();
  } catch {
    return "";
  }
}
