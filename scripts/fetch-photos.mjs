/**
 * Pulls openly licensed nature photography from Openverse (CC0, public
 * domain, CC-BY) and resizes it for the web. CC-BY creators are written to
 * public/photos/CREDITS.json so attribution is on record.
 *
 * Stand-ins until InvestKaro supplies its own photography.
 * Usage: node scripts/fetch-photos.mjs [slotId ...]
 */
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const OUT = join("public", "photos");
const API = "https://api.openverse.org/v1/images/";
const LICENCES = "cc0,pdm,by";

const SLOTS = [
  { id: "seedling-soil", q: ["seedling soil macro", "sprout soil", "young plant soil"] },
  { id: "forest-light", q: ["forest sunlight rays", "sunbeams forest", "misty forest morning"] },
  { id: "terraces", q: ["rice terraces", "paddy field green", "tea plantation hills"] },
  { id: "banyan", q: ["banyan tree", "big old tree roots", "ancient tree trunk"] },
  { id: "dew-leaf", q: ["green leaf water droplets", "leaf raindrops", "monstera leaf"] },
  { id: "tea-garden", q: ["tea garden india", "tea estate munnar", "tea plantation"] },
  { id: "river-stones", q: ["forest stream", "creek", "waterfall forest"] },
  { id: "mustard-field", q: ["mustard field", "yellow flower field", "sunflower field"] },
  { id: "hands-plant", q: ["hands holding seedling", "seedling in hands", "hands soil plant"] },
  { id: "canopy", q: ["tree canopy from below", "looking up trees", "green canopy sky"] },
  { id: "fern", q: ["fern forest floor", "ferns woodland", "green ferns"] },
  { id: "meadow-dawn", q: ["misty hills sunrise", "green valley fog", "hills morning fog"] },
];

async function search(query) {
  const url = `${API}?q=${encodeURIComponent(query)}&license=${LICENCES}&page_size=20&mature=false`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) return [];
  const data = await res.json();
  return (data.results ?? []).filter((r) => r.url && (r.width ?? 0) >= 1400 && /\.(jpe?g|png)$/i.test(r.url) || (r.url && (r.width ?? 0) >= 1400));
}

async function grab(c, id) {
  const res = await fetch(c.url, { headers: { "User-Agent": "placeholder-photo-fetch" } });
  if (!res.ok) throw new Error(`http ${res.status}`);
  if (/khamenei|president|minister/i.test((c.creator||"")+(c.title||"")+(c.foreign_landing_url||""))) throw new Error("skip");
  const input = Buffer.from(await res.arrayBuffer());
  if (input.length < 40_000) throw new Error("too small");
  const out = await sharp(input).rotate().resize({ width: 1800, withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
  writeFileSync(join(OUT, `${id}.webp`), out);
  // also a contact-sheet thumbnail for review
  await sharp(out).resize({ width: 480 }).jpeg({ quality: 70 }).toFile(join("scripts", ".thumbs", `${id}.jpg`));
  return out.length;
}

mkdirSync(OUT, { recursive: true });
mkdirSync(join("scripts", ".thumbs"), { recursive: true });
const credPath = join(OUT, "CREDITS.json");
const credits = existsSync(credPath) ? JSON.parse(readFileSync(credPath, "utf8")) : {};
const only = process.argv.slice(2);
const skip = Object.fromEntries(only.filter((a) => a.includes("=")).map((a) => a.split("=")));
const ids = only.map((a) => a.split("=")[0]);

for (const slot of SLOTS) {
  if (ids.length && !ids.includes(slot.id)) continue;
  let n = Number(skip[slot.id] ?? 0);
  let done = false;
  for (const q of slot.q) {
    if (done) break;
    const results = await search(q);
    for (const c of results.slice(n)) {
      try {
        const bytes = await grab(c, slot.id);
        credits[slot.id] = { title: c.title, creator: c.creator, license: c.license, source: c.foreign_landing_url };
        console.log(`ok ${slot.id} <- "${q}" ${(bytes / 1024) | 0}kB ${c.license} ${c.creator}`);
        done = true;
        break;
      } catch (e) { /* try next */ }
    }
    n = 0;
  }
  if (!done) console.log(`MISSING ${slot.id}`);
}
writeFileSync(credPath, JSON.stringify(credits, null, 2));
