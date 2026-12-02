"use client";
import { useEffect, useMemo, useState } from "react";
import { CartesianGrid, ComposedChart, Line, ReferenceArea, ReferenceDot, ReferenceLine, ResponsiveContainer, XAxis, YAxis } from "recharts";
import { MODEL_PUTRI as M } from "@/lib/model";
import { fminbndOctave, fmt, goldenSectionMax } from "@/lib/numerik";
import { WARNA } from "@/lib/data";
import { Angka, Catatan, Kartu, Tombol } from "./ui";

export default function GoldenSectionStepper() {
  const [ia, setA] = useState("25"), [ib, setB] = useState("45"), [it, setT] = useState("0,001");
  const [k, setK] = useState(0);
  const [main, setMain] = useState(false);
  const a = parseFloat(ia.replace(",", ".")), b = parseFloat(ib.replace(",", ".")), tol = parseFloat(it.replace(",", "."));
  const galat = !(a < b) ? "Syarat a < b tidak terpenuhi." : !(tol > 0) ? "Toleransi harus > 0." : tol < 1e-12 ? "Toleransi terlalu kecil." : a < 7 || b > 70 ? "Range harus di dalam data (7–70)." : "";
  const G = useMemo(() => (galat ? null : goldenSectionMax(M.f, a, b, tol)), [a, b, tol, galat]);
  const fb = useMemo(() => (galat ? null : fminbndOctave((x) => -M.f(x), a, b, tol)), [a, b, tol, galat]);
  useEffect(() => { setK(0); setMain(false); }, [ia, ib, it]);
  useEffect(() => {
    if (!main || !G) return;
    if (k >= G.tabel.length) { setMain(false); return; }
    const t = setTimeout(() => setK((v) => v + 1), 380);
    return () => clearTimeout(t);
  }, [main, k, G]);
  const K = G?.tabel.length ?? 0;
  const lo = (G ? a : 7) - 2, hi = (G ? b : 70) + 2;
  const kurva = useMemo(() => Array.from({ length: 300 }, (_, i) => { const x = lo + ((hi - lo) * i) / 299; return { x, f: M.f(x) }; }), [lo, hi]);
  let cur = { a, b, c: b - (b - a) / 1.618033988749895, d: a + (b - a) / 1.618033988749895 };
  if (G && k > 0) { const r = G.tabel[k - 1]; cur = { a: r.a, b: r.b, c: r.c, d: r.d }; }
  const fs = kurva.map((p) => p.f), ymin = Math.min(...fs), ymax = Math.max(...fs);
  return (
    <div className="grid gap-4">
      <Kartu>
        <div className="mb-3 flex flex-wrap items-end gap-3">
          {[["a", ia, setA], ["b", ib, setB], ["toleransi", it, setT]].map(([l, v, s]: any) => (
            <label key={l} className="text-sm">
              <span className="block text-xs font-semibold text-slate-500">{l}</span>
              <input value={v} onChange={(e) => s(e.target.value)} className="angka w-24 rounded-lg border border-slate-300 px-2 py-1.5" />
            </label>
          ))}
          <Tombol onClick={() => setK((v) => Math.min(v + 1, K))} disabled={!G}>Step ▶</Tombol>
          <Tombol onClick={() => { if (k >= K) setK(0); setMain(true); }} disabled={!G || main}>Play</Tombol>
          <Tombol varian="kedua" onClick={() => setMain(false)}>Stop</Tombol>
          <Tombol varian="kedua" onClick={() => { setMain(false); setK(0); }}>Reset</Tombol>
          <span className="angka text-sm text-slate-600">Iterasi {k} / {K}</span>
        </div>
        {galat && <p className="mb-2 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{galat}</p>}
        <div className="h-[300px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={kurva} margin={{ top: 15, right: 10, bottom: 20, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" dataKey="x" domain={[lo, hi]} tickFormatter={(v) => fmt(v, 0)} label={{ value: "Umur (tahun)", position: "insideBottom", offset: -10 }} />
              <YAxis type="number" domain={[Math.floor(ymin - 3), Math.ceil(ymax + 8)]} width={55} />
              {G && <ReferenceArea x1={cur.a} x2={cur.b} fill="#dbeafe" fillOpacity={0.7} />}
              <Line dataKey="f" stroke={WARNA.putri} strokeWidth={3} dot={false} isAnimationActive={false} />
              {G && (["a", "b", "c", "d"] as const).map((n) => (
                <ReferenceLine key={n} x={cur[n]} stroke={n === "c" ? WARNA.putra : n === "d" ? WARNA.aksen : "#111"} strokeDasharray="4 3" label={{ value: n, position: "top", fontWeight: 700 }} />
              ))}
              {G && k === K && <ReferenceDot x={G.x} y={G.fx} r={8} fill="#facc15" stroke="#111" />}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </Kartu>
      {G && fb && (
        <div className="grid gap-3 sm:grid-cols-4">
          <Angka label="x* Golden Section" nilai={fmt(G.x, 6)} ket={`${K} iterasi, ${G.hasil.nf} evaluasi f`} warna="text-putri" />
          <Angka label="x* fminbnd (Brent)" nilai={fmt(fb.x, 6)} ket={`${fb.iter} iterasi, ${fb.nf} evaluasi f`} warna="text-putra" />
          <Angka label="Selisih" nilai={`${(Math.abs(G.x - fb.x) * 365.25 * 24).toFixed(1).replace(".", ",")} jam`} ket={`${Math.abs(G.x - fb.x).toExponential(2)} tahun`} />
          <Angka label="Rumus jumlah iterasi" nilai={`${Math.ceil(Math.log((b - a) / tol) / Math.log(1.618033988749895))}`} ket="n ≥ ln((b−a)/tol)/ln(1,618)" />
        </div>
      )}
      {G && (
        <Kartu className="overflow-x-auto">
          <table className="angka w-full min-w-[820px] text-right text-[13px]">
            <thead className="border-b border-slate-200 text-xs text-slate-500">
              <tr>{["Iter", "a", "b", "c", "d", "f(c)", "f(d)", "Kondisi", "Keputusan", "|b−a| baru"].map((h) => <th key={h} className="px-2 py-1.5 font-semibold">{h}</th>)}</tr>
            </thead>
            <tbody>
              {G.tabel.slice(0, k).map((r) => (
                <tr key={r.k} className={r.k === k ? "bg-amber-50" : "odd:bg-slate-50/60"}>
                  <td className="px-2 py-1">{r.k}</td>
                  {[r.a, r.b, r.c, r.d].map((v, i) => <td key={i} className="px-2 py-1">{fmt(v, 6)}</td>)}
                  <td className="px-2 py-1">{fmt(r.fc, 6)}</td><td className="px-2 py-1">{fmt(r.fd, 6)}</td>
                  <td className="px-2 py-1 text-center">{r.fcLebih ? "f(c) > f(d)" : "f(c) < f(d)"}</td>
                  <td className="px-2 py-1 text-center">{r.fcLebih ? "b = d" : "a = c"}</td>
                  <td className="px-2 py-1">{fmt(r.lebar, 6)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {k === 0 && <Catatan>Tekan Step atau Play untuk mengisi tabel. Formatnya sama dengan tabel manualisasi di laporan.</Catatan>}
        </Kartu>
      )}
    </div>
  );
}
