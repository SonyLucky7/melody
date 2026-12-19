import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distEntry = path.join(__dirname, 'dist', 'index.js');

if (!fs.existsSync(distEntry)) {
  console.log('[Melody Bot] dist/index.js not found — compiling TypeScript...');
  execSync('npm run build', { cwd: __dirname, stdio: 'inherit' });
}

await import('./dist/index.js');
