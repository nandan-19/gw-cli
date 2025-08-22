
import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function setupGitHooks(gitDir) {
  try {
    const hooksDir = path.join(gitDir, "hooks");
    const customHooksDir = path.join(__dirname, "git-hooks");
    const isWindows = process.platform === 'win32';

    console.log('\n🔧 Setting up Git hooks...');
    
    if (isWindows) {

      
      // List all hook files with their content
      const hookFiles = fs.readdirSync(customHooksDir);
      for (const file of hookFiles) {
        const hookName = file.replace('.sh', '');
        const src = path.join(customHooksDir, file);
        if (fs.statSync(src).isFile()) {
          const content = fs.readFileSync(src, 'utf-8');
        }
      }

      return true;
    } else {
      // Original non-Windows implementation
      if (!fs.existsSync(hooksDir)) {
        fs.mkdirSync(hooksDir, { recursive: true });
      }

      const hookFiles = fs.readdirSync(customHooksDir);
      let hooksInstalled = 0;

      for (const file of hookFiles) {
        const src = path.join(customHooksDir, file);
        const dest = path.join(hooksDir, file.replace(".sh", ""));
        
        if (fs.statSync(src).isFile()) {
          fs.copyFileSync(src, dest);
          fs.chmodSync(dest, 0o755);
          hooksInstalled++;
        }
      }

      if (hooksInstalled > 0) {
        console.log(`✅ Installed ${hooksInstalled} Git hooks.`);
      } else {
        console.warn('⚠️  No Git hooks were installed.');
      }
      
      return hooksInstalled > 0;
    }
  } catch (error) {
    console.error('❌ Error setting up Git hooks:', error.message);
    return false;
  }
}
