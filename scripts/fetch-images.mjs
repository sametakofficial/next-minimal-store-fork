// Downloads product images missing from public/img (they are not kept in git).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const { products } = JSON.parse(readFileSync('data/catalog.json', 'utf8'));

const base = process.env.IMG_BASE || 'https://evsev.sametak.com/img/';
mkdirSync('public/img', { recursive: true });
let fetched = 0;
for (const p of products) {
  for (const kind of p.imgs) {
    for (const size of ['s', 'l']) {
      const name = `${p.id}-${kind}-${size}.webp`;
      if (existsSync(`public/img/${name}`)) continue;
      const res = await fetch(base + encodeURIComponent(name));
      if (!res.ok) throw new Error(`${name}: ${res.status}`);
      writeFileSync(`public/img/${name}`, Buffer.from(await res.arrayBuffer()));
      fetched++;
    }
  }
}
console.log(`images fetched: ${fetched}`);
