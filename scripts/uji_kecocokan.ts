// Uji kecocokan angka TypeScript (lib/numerik.ts) vs acuan GNU Octave (data/octave_ref.json)
// Jalankan: npm run uji
import { readFileSync, writeFileSync } from "node:fs";
import * as N from "../lib/numerik.ts";

const ref = JSON.parse(readFileSync(new URL("../data/octave_ref.json", import.meta.url), "utf8"));
const putri = JSON.parse(readFileSync(new URL("../data/putri.json", import.meta.url), "utf8"));
const x: number[] = putri.map((d: any) => d.age), y: number[] = putri.map((d: any) => d.mean);
const baris: { besaran: string; octave: number; web: number; selisih: number }[] = [];
const cek = (besaran: string, octave: number, web: number) => baris.push({ besaran, octave, web, selisih: Math.abs(octave - web) });

for (let m = 1; m <= 6; m++) {
  const M = N.polyfitNormal(x, y, m);
  cek(`RMSE orde ${m}`, ref.uji.rmse_orde[m - 1], N.metrik(y, x.map(M.f)).rmse);
  cek(`Usia puncak orde ${m}`, ref.uji.xpuncak_orde[m - 1], N.acuanPuncak(M, 7, 70).x);
}
const M5 = N.polyfitNormal(x, y, 5);
ref.final.p_u.forEach((c: number, i: number) => cek(`koefisien c${5 - i} (u)`, c, M5.pu[i]));
ref.uji.x.forEach((xx: number, i: number) => cek(`f(${xx})`, ref.uji.f[i], M5.f(xx)));
const g = N.goldenSectionMax(M5.f, 25, 45, 1e-3);
cek("GSS x*", ref.gss.x, g.x); cek("GSS f(x*)", ref.gss.f, g.fx); cek("GSS iterasi", ref.gss.iter, g.tabel.length);
const T = ref.gss.tabel as number[][];
cek("GSS maks|selisih tabel a,b,c,d|", 0, Math.max(...g.tabel.map((r, i) => Math.max(Math.abs(r.a - T[i][1]), Math.abs(r.b - T[i][2]), Math.abs(r.c - T[i][3]), Math.abs(r.d - T[i][4])))));
const fb = N.fminbndOctave((t) => -M5.f(t), 25, 45, 1e-3);
const o2 = ref.metode.find((m: any) => m.kode === "B2");
cek("fminbnd x*", o2.x, fb.x); cek("fminbnd jumlah evaluasi", o2.nf, fb.nf);
const semua = N.semuaMetode(M5, 25, 45, 1e-3);
for (const r of semua) {
  const o = ref.metode.find((m: any) => m.kode === r.kode);
  cek(`${r.kode} x*`, o.x, r.h.x);
  cek(`${r.kode} evaluasi total`, o.neval, r.h.nf + r.h.nd1 + r.h.nd2);
}
const idx = N.pilihSimpul(64, 9); const xs = idx.map((i) => x[i]), ys = idx.map((i) => y[i]);
const kN = N.newtonKoef(xs, ys), Ms = N.splineNaturalM(xs, ys);
ref.uji.x.forEach((xx: number, i: number) => {
  cek(`Newton 9 simpul (${xx})`, ref.uji.newton9[i], N.newtonEval(xs, kN, xx));
  cek(`Spline natural 9 simpul (${xx})`, ref.uji.spline9[i], N.splineEval(xs, ys, Ms, xx));
});
let maks = 0;
for (const b of baris) { maks = Math.max(maks, b.selisih / Math.max(1, Math.abs(b.octave))); console.log(`${b.besaran.padEnd(34)} ${b.octave.toPrecision(12).padStart(20)} ${b.web.toPrecision(12).padStart(20)} ${b.selisih.toExponential(2)}`); }
console.log(`\n${baris.length} besaran diuji; selisih relatif maksimum = ${maks.toExponential(2)}`);
writeFileSync(new URL("../data/uji_kecocokan.json", import.meta.url), JSON.stringify(baris, null, 1));
