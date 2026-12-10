/**
 * Candidate people/lifestyle photos for the Learn cards, from Openverse
 * (CC0, public domain, CC-BY). Saves several candidates per slot for review.
 * Usage: node scripts/fetch-people.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const OUT = join("scripts", ".cand");
const API = "https://api.openverse.org/v1/images/";
const Q = ["family india", "indian woman phone", "indian elderly couple", "calculator bills", "mother child reading", "family dinner india", "indian students", "man reading newspaper india", "bank india", "piggy bank coins", "planning notebook desk"];
mkdirSync(OUT, { recursive: true });
const meta = {};
for (const q of Q) {
  const res = await fetch(`${API}?q=${encodeURIComponent(q)}&license=cc0,pdm,by&page_size=12&mature=false`);
  if (!res.ok) continue;
  const data = await res.json();
  let n = 0;
  for (const r of data.results ?? []) {
    if ((r.width ?? 0) < 900 || n >= 3) continue;
    if (/khamenei|president|minister|politic|modi|rally/i.test(`${r.title} ${r.creator} ${r.foreign_landing_url}`)) continue;
    try {
      const img = await fetch(r.url, { headers: { "User-Agent": "placeholder-photo-fetch" } });
      if (!img.ok) continue;
      const buf = Buffer.from(await img.arrayBuffer());
      const id = `${q.replace(/\W+/g, "-")}-${n}`;
      await sharp(buf).rotate().resize({ width: 1400, withoutEnlargement: true }).webp({ quality: 80 }).toFile(join(OUT, `${id}.webp`));
      meta[id] = { title: r.title, creator: r.creator, license: r.license, source: r.foreign_landing_url };
      n++;
    } catch {}
  }
  console.log(q, n);
}
writeFileSync(join(OUT, "meta.json"), JSON.stringify(meta, null, 2));
