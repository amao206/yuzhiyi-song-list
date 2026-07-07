const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'out');
const docsDir = path.join(root, 'docs');

if (!fs.existsSync(outDir)) {
  throw new Error(`Missing static export directory: ${outDir}`);
}

fs.rmSync(docsDir, { recursive: true, force: true });

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const entry of fs.readdirSync(src)) {
      copyRecursive(path.join(src, entry), path.join(dest, entry));
    }
    return;
  }
  fs.copyFileSync(src, dest);
}

copyRecursive(outDir, docsDir);
fs.writeFileSync(path.join(docsDir, '.nojekyll'), '');
console.log('Synced static export to docs');
