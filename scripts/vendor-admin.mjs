// Copies the CMS + MathLive bundles into public/admin/vendor so the admin
// works without any third-party CDN. Runs automatically before dev/build.
import { cpSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
const out = 'public/admin/vendor';
rmSync(out, { recursive: true, force: true });
mkdirSync(`${out}/decap`, { recursive: true });
mkdirSync(`${out}/mathlive`, { recursive: true });
for (const f of readdirSync('node_modules/decap-cms/dist')) {
  if (/decap-cms\.js$/.test(f)) cpSync(`node_modules/decap-cms/dist/${f}`, `${out}/decap/${f}`);
}
cpSync('node_modules/mathlive/mathlive.min.js', `${out}/mathlive/mathlive.min.js`);
cpSync('node_modules/mathlive/fonts', `${out}/mathlive/fonts`, { recursive: true });
cpSync('node_modules/mathlive/sounds', `${out}/mathlive/sounds`, { recursive: true });
console.log('✓ admin vendor files copied');
