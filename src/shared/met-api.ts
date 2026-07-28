import type { Artwork } from "./types";
const BASE = "https://collectionapi.metmuseum.org/public/collection/v1";
const QUERIES = ["landscape", "flowers", "portrait", "nature", "still life", "painting", "drawing"];
const timeoutFetch = async (url: string, ms = 9000) => {
  const controller = new AbortController(); const id = setTimeout(() => controller.abort(), ms);
  try { const r = await fetch(url, { signal: controller.signal }); if (!r.ok) throw new Error(String(r.status)); return await r.json() as Record<string, unknown>; }
  finally { clearTimeout(id); }
};
export const isValidMetObject = (x: Record<string, unknown>) =>
  x.isPublicDomain === true && typeof x.objectID === "number" && typeof x.title === "string" && x.title.trim().length > 0 &&
  Boolean(x.primaryImage || x.primaryImageSmall);
export function mapArtwork(x: Record<string, unknown>, seed: string): Artwork {
  const str = (k: string) => typeof x[k] === "string" ? x[k] as string : "";
  return { objectID: x.objectID as number, title: str("title"), artist: str("artistDisplayName"),
    artistNationality: str("artistNationality"), date: str("objectDate"), medium: str("medium"),
    classification: str("classification"), department: str("department"), culture: str("culture"),
    period: str("period") || str("dynasty"), primaryImage: str("primaryImage"), primaryImageSmall: str("primaryImageSmall"),
    objectURL: str("objectURL"), isPublicDomain: true, paintSeed: seed };
}
export async function fetchArtwork(excluded: number[] = []): Promise<Artwork> {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const q = QUERIES[Math.floor(Math.random() * QUERIES.length)];
      const search = await timeoutFetch(`${BASE}/search?hasImages=true&isHighlight=true&q=${encodeURIComponent(q)}`);
      const ids = Array.isArray(search.objectIDs) ? (search.objectIDs as number[]).filter(id => !excluded.includes(id)) : [];
      for (const id of ids.sort(() => Math.random() - .5).slice(0, 8)) {
        const obj = await timeoutFetch(`${BASE}/objects/${id}`);
        if (isValidMetObject(obj)) return mapArtwork(obj, `${id}-${Date.now()}-${crypto.randomUUID()}`);
      }
    } catch { /* retry */ }
  }
  throw new Error("No suitable artwork available");
}
export const fallbackArtwork = (): Artwork => ({
  objectID: -1, title: "A quiet study in colour", artist: "Live Art", artistNationality: "", date: "Offline study",
  medium: "Generative pigment on digital paper", classification: "Abstract study", department: "Live Art collection",
  culture: "", period: "", primaryImage: "", primaryImageSmall: "", objectURL: "", isPublicDomain: true,
  paintSeed: `fallback-${Date.now()}`, fallback: true
});
