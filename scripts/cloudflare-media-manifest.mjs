// Inventário local de descritores de mídia; somente metadados, sem credenciais.
// Execute: node scripts/cloudflare-media-manifest.mjs > media-manifest.json
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const excluded = new Set([".git", "node_modules", "dist", ".wrangler"]);
const assets = new Map();
async function visit(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (excluded.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await visit(path);
    else if (entry.isFile() && entry.name.endsWith(".asset.json")) {
      const item = JSON.parse(await readFile(path, "utf8"));
      if (typeof item.url !== "string" || !item.url.startsWith("/__l5e/assets-v1/") ||
        !Number.isSafeInteger(item.size) || item.size < 0 || typeof item.content_type !== "string") {
        throw new Error(`Descritor inesperado: ${path}`);
      }
      const pathname = new URL(item.url, "https://inventory.invalid").pathname;
      const old = assets.get(pathname);
      if (old && (old.size !== item.size || old.contentType !== item.content_type)) {
        throw new Error(`Metadados conflitantes: ${pathname}`);
      }
      if (old) old.references.push(path);
      else assets.set(pathname, {
        url: pathname,
        key: pathname.slice(1),
        size: item.size,
        contentType: item.content_type,
        references: [path],
      });
    }
  }
}
await visit(".");
const objects = [...assets.values()].sort((a, b) => a.key.localeCompare(b.key));
const inventory = {
  objects: objects.length,
  references: objects.reduce((total, object) => total + object.references.length, 0),
  bytes: objects.reduce((total, object) => total + object.size, 0),
  over25MiB: objects.filter(object => object.size > 25 * 1024 * 1024).length,
  media: objects,
};
if (process.argv.includes('--worker-module')) {
  console.log('export default ' + JSON.stringify(inventory.media.map(({url,key,size,contentType})=>({url,key,size,contentType}))) + ';');
} else console.log(JSON.stringify(inventory,null,2));
