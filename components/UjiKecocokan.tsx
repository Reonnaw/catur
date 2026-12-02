"use client";
import { useState } from "react";
import { UJI } from "@/lib/data";
import { Kartu, Tombol, Catatan } from "./ui";

export default function UjiKecocokan() {
  const [semua, setSemua] = useState(false);
  const maks = Math.max(...UJI.map((r) => r.selisih / Math.max(1, Math.abs(r.octave))));
  const tampil = semua ? UJI : UJI.filter((r) => /RMSE orde 5|puncak orde 5|GSS|fminbnd|B1 |B9 |f\(32/.test(r.besaran));
  return (
    <Kartu className="overflow-x-auto">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-600"><b>{UJI.length}</b> besaran dibandingkan; selisih relatif maksimum <b className="angka">{maks.toExponential(2)}</b> (syarat: cocok ≥ 4 desimal).</p>
        <Tombol varian="kedua" onClick={() => setSemua(!semua)}>{semua ? "Ringkas" : `Tampilkan semua (${UJI.length})`}</Tombol>
      </div>
      <table className="angka w-full min-w-[560px] text-[13px]">
        <thead className="text-xs text-slate-500"><tr>{["Besaran", "GNU Octave", "Web (TypeScript)", "|Selisih|"].map((h) => <th key={h} className="px-2 py-1 text-left">{h}</th>)}</tr></thead>
        <tbody>{tampil.map((r) => (
          <tr key={r.besaran} className="odd:bg-slate-50/60">
            <td className="px-2 py-1">{r.besaran}</td>
            <td className="px-2 py-1 font-mono">{r.octave.toPrecision(12)}</td>
            <td className="px-2 py-1 font-mono">{r.web.toPrecision(12)}</td>
            <td className="px-2 py-1 font-mono">{r.selisih.toExponential(2)}</td>
          </tr>
        ))}</tbody>
      </table>
      <Catatan>Dihasilkan oleh <code>npm run uji</code> (scripts/uji_kecocokan.ts) dengan kode lib/numerik.ts yang sama dengan halaman ini, terhadap data/octave_ref.json hasil main_projek.m.</Catatan>
    </Kartu>
  );
}
