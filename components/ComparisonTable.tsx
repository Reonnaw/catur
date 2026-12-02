"use client";
import { useEffect, useMemo, useState } from "react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { MODEL_PUTRI as M } from "@/lib/model";
import { fmt, semuaMetode } from "@/lib/numerik";
import { Catatan, Kartu, Pil } from "./ui";

const WM = ["#c7306b", "#2961b3", "#ee8c21", "#2e8b57", "#7351a6", "#8c5933", "#e673b3", "#666", "#b8ad0d", "#0da6b8", "#111"];
const TOLS = [1e-1, 1e-2, 1e-3, 1e-4, 1e-5, 1e-6, 1e-7, 1e-8, 1e-9, 1e-10];

export default function ComparisonTable() {
  const [tol, setTol] = useState("1e-3");
  const [siap, setSiap] = useState(false);       // waktu hanya diukur & ditampilkan di browser (bukan saat prerender)
  useEffect(() => setSiap(true), []);
  const T = useMemo(() => semuaMetode(M, 25, 45, +tol), [tol]);
  const kurva = useMemo(() => TOLS.map((t) => {
    const r = semuaMetode(M, 25, 45, t);
    const o: any = { tol: t };
    r.forEach((m) => { const v = m.h.nf + m.h.nd1 + m.h.nd2; if (Number.isFinite(v)) o[m.kode] = v; });
    return o;
  }), []);
  return (
    <div className="grid gap-4">
      <Kartu className="overflow-x-auto">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <span className="text-sm font-semibold text-plum">Toleransi:</span>
          <Pil pilihan={["1e-1", "1e-3", "1e-5", "1e-8"].map((v) => ({ v, label: v.replace("1e-", "10⁻") }))} nilai={tol} ubah={setTol} />
          <span className="text-xs text-slate-500">Interval [25, 45], fungsi final orde 5. Dihitung langsung di browser.</span>
        </div>
        <table className="angka w-full min-w-[760px] text-[13px]">
          <thead className="border-b border-slate-200 text-xs text-slate-500">
            <tr>{["Kode", "Metode", "Butuh", "x*", "Galat |x−x*|", "Iterasi", "Evaluasi f+f′+f″", "Waktu (ms)"].map((h) => <th key={h} className="px-2 py-1.5 text-left font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody>
            {T.map((r, i) => (
              <tr key={r.kode} className="odd:bg-slate-50/60">
                <td className="px-2 py-1 font-mono font-semibold" style={{ color: WM[i] }}>{r.kode}</td>
                <td className="px-2 py-1">{r.nama}</td>
                <td className="px-2 py-1">{r.butuh}</td>
                <td className="px-2 py-1">{fmt(r.h.x, 8)}</td>
                <td className="px-2 py-1">{Number.isFinite(r.galat) ? r.galat.toExponential(2) : "dilewati (> 5 juta evaluasi)"}</td>
                <td className="px-2 py-1">{r.h.iter}</td>
                <td className="px-2 py-1 font-semibold">{Number.isFinite(r.h.nf) ? (r.h.nf + r.h.nd1 + r.h.nd2).toLocaleString("id-ID") : "—"}</td>
                <td className="px-2 py-1">{siap ? fmt(r.ms, 3) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <Catatan>B2 adalah port langsung algoritma fminbnd GNU Octave (golden section + interpolasi parabolik Brent), sehingga jumlah evaluasinya sama dengan Octave.</Catatan>
      </Kartu>
      <Kartu>
        <h3 className="mb-2 font-semibold text-plum">Jumlah evaluasi vs toleransi (skala log)</h3>
        <div className="h-[380px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={kurva} margin={{ top: 10, right: 10, bottom: 20, left: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="tol" type="number" scale="log" domain={[1e-10, 1e-1]} reversed ticks={TOLS} tickFormatter={(v) => `1e${Math.round(Math.log10(v))}`} label={{ value: "toleransi (makin ke kanan makin ketat)", position: "insideBottom", offset: -10 }} />
              <YAxis type="number" scale="log" domain={[1, 3e6]} allowDataOverflow tickFormatter={(v) => (v >= 1000 ? `${v / 1000}k` : v)} width={50} />
              <Tooltip labelFormatter={(l: any) => `tol = ${(+l).toExponential(0)}`} />
              <Legend verticalAlign="top" wrapperStyle={{ fontSize: 12, paddingBottom: 6 }} />
              {T.map((r, i) => <Line key={r.kode} dataKey={r.kode} stroke={WM[i]} strokeWidth={r.kode === "B1" ? 3 : 1.6} dot={{ r: 2.5 }} isAnimationActive={false} />)}
            </LineChart>
          </ResponsiveContainer>
        </div>
        <Catatan>Metode selang (B1, B3, B4, B6) tumbuh linier terhadap log(1/tol); Newton-Raphson dan Secant hampir datar karena konvergensinya superlinier; Grid Search tumbuh 10× tiap digit.</Catatan>
      </Kartu>
    </div>
  );
}
