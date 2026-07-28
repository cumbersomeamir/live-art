import type { Artwork } from "./types";
export interface ArtSection { label: string; value: string; copy: string }
export function educationalSections(a: Artwork): ArtSection[] {
  const candidates: Array<ArtSection | null> = [
    a.department ? { label: "Collection", value: a.department, copy: `The Met groups this work within ${a.department}.` } : null,
    a.medium ? { label: "Medium", value: a.medium, copy: `Its materials are recorded as ${a.medium}, shaping its surface and detail.` } : null,
    a.classification ? { label: "Origins", value: a.classification, copy: `The museum classifies this object as ${a.classification}.` } : null,
    a.culture ? { label: "Culture", value: a.culture, copy: `The collection associates this work with ${a.culture}.` } : null,
    a.date ? { label: "Date", value: a.date, copy: `The museum dates this work to ${a.date}.` } : null,
    a.artist ? { label: "Artist", value: a.artist, copy: `The maker is recorded by The Met as ${a.artist}.` } : null
  ];
  return candidates.filter((x): x is ArtSection => Boolean(x)).slice(0, 3);
}
