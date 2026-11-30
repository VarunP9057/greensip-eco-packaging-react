import { execSync } from 'child_process';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');
const distDir = path.resolve(projectRoot, 'dist');

console.log('🚀 Starting GreenSip GitHub Pages Deployment...');

// Step 1: Ensure dist exists and is built
if (!fs.existsSync(distDir) || !fs.existsSync(path.join(distDir, 'index.html'))) {
  console.log('📦 Building production bundle...');
  execSync('npm run build', { cwd: projectRoot, stdio: 'inherit' });
}

// Step 2: Ensure .nojekyll exists in dist
const nojekyllPath = path.join(distDir, '.nojekyll');
if (!fs.existsSync(nojekyllPath)) {
  fs.writeFileSync(nojekyllPath, '');
}

// Step 3: Get origin remote URL from git
const remoteUrl = execSync('git config --get remote.origin.url', { cwd: projectRoot }).toString().trim();
console.log(`🔗 Target remote: ${remoteUrl}`);

// Step 4: Initialize git in dist and push to gh-pages branch
try {
  console.log('🌿 Staging distribution bundle in dist/...');
  const distGit = path.join(distDir, '.git');
  if (fs.existsSync(distGit)) {
    fs.rmSync(distGit, { recursive: true, force: true });
  }

  execSync('git init -b gh-pages', { cwd: distDir, stdio: 'inherit' });
  execSync('git add -A', { cwd: distDir, stdio: 'inherit' });
  execSync('git commit -m "deploy: publish production build to gh-pages [skip ci]"', { cwd: distDir, stdio: 'inherit' });
  execSync(`git remote add origin "${remoteUrl}"`, { cwd: distDir, stdio: 'inherit' });

  console.log('⬆️  Pushing to gh-pages branch on GitHub...');
  execSync('git push -f origin gh-pages', { cwd: distDir, stdio: 'inherit' });

  // Clean up .git inside dist
  fs.rmSync(distGit, { recursive: true, force: true });

  console.log('✅ Successfully deployed GreenSip to gh-pages branch!');
  console.log(`🌐 Live URL: https://varunp9057.github.io/greensip-eco-packaging-react/`);
} catch (err) {
  console.error('❌ Deployment failed:', err.message);
  process.exit(1);
}
