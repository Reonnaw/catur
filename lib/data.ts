import putriJson from "@/data/putri.json";
import putraJson from "@/data/putra.json";
import refJson from "@/data/octave_ref.json";
import ujiJson from "@/data/uji_kecocokan.json";

export interface Baris { age: number; mean: number; median: number; n: number }
export const PUTRI = putriJson as Baris[];
export const PUTRA = putraJson as Baris[];
export const REF = refJson as any;
export const UJI = ujiJson as { besaran: string; octave: number; web: number; selisih: number }[];
export const xP = PUTRI.map((d) => d.age), yP = PUTRI.map((d) => d.mean);
export const xM = PUTRA.map((d) => d.age), yM = PUTRA.map((d) => d.mean);
export const WARNA = { putri: "#c7306b", putra: "#2961b3", aksen: "#ee8c21", plum: "#3f1a4d", abu: "#94a3b8", hijau: "#2e8b57" };
