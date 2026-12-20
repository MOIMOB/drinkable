// Runs @moimob/store-kit (private repo MOIMOB/store-kit, not published) from a clone next to this repo, or from
// STORE_KIT. It uses this app's own Playwright, sharp and supabase-js, so the kit needs no install.
//   npm run store:screenshots   → node scripts/store-kit.mjs screenshots
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const kit = process.env.STORE_KIT ?? join(root, '..', 'store-kit');
const cli = join(kit, 'cli.mjs');
if (!existsSync(cli)) {
  console.error(`store-kit not found at ${kit}: clone MOIMOB/store-kit next to this repo, or set STORE_KIT.`);
  process.exit(1);
}
const { status } = spawnSync(process.execPath, [cli, ...process.argv.slice(2)], { cwd: root, stdio: 'inherit' });
process.exit(status ?? 1);
