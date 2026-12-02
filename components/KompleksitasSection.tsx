"use client";
import { useState } from "react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { REF } from "@/lib/data";
import { MODEL_PUTRI as M } from "@/lib/model";
import { barisentrikEval, bobotBarisentrik, fmt, waktuPerPanggilan, lagrangeNaif, newtonEval, newtonKoef, splineEval, splineNaturalM } from "@/lib/numerik";
import { Catatan, Kartu, Tombol } from "./ui";

const BIGO = [
  ["Regresi linier LS (A1)", "O(n)", "satu lintasan data"],
  ["Persamaan normal (A3)", "O(n·m² + m³)", "bentuk XᵀX lalu selesaikan sistem (m+1)×(m+1)"],
  ["QR / polyfit (A2, A4)", "O(n·m²)", "Householder, tanpa XᵀX"],
  ["Newton beda terbagi (A5)", "O(n² + k·n)", "tabel sekali, Horner O(n) per titik"],
  ["Lagrange naif (A6)", "O(k·n²)", "semua L_j dihitung ulang tiap titik"],
  ["Barisentrik (A7)", "O(n² + k·n)", "bobot sekali, O(n) per titik"],
  ["Spline natural / linier (A8, A9)", "O(n + k·log n)", "Thomas O(n), cari selang biner"],
  ["Golden Section (B1)", "≈ ln(L/ε)/ln 1,618", "1 evaluasi f per iterasi"],
  ["Biseksi (B6)", "≈ log₂(L/ε)", "1 evaluasi f′ per iterasi"],
  ["Ternary (B4)", "≈ 2·ln(L/ε)/ln 1,5", "2 evaluasi f per iterasi"],
  ["Grid Search (B11)", "≈ L/ε", "evaluasi semua titik"],
];
const W = ["#888", "#c7306b", "#ee8c21", "#2961b3", "#2e8b57"];

function slope(n: number[], t: number[]) {
  const X = n.map(Math.log10), Y = t.map(Math.log10), k = X.length;
  const sx = X.reduce((a, b) => a + b), sy = Y.reduce((a, b) => a + b);
  const sxy = X.reduce((a, x, i) => a + x * Y[i], 0), sxx = X.reduce((a, x) => a + x * x, 0);
  return (k * sxy - sx * sy) / (k * sxx - sx * sx);
}

function GrafikLog({ n, t, nama, slopes }: { n: number[]; t: (number | null)[][]; nama: string[]; slopes: number[] }) {
  const data = n.map((v, i) => { const o: any = { n: v }; nama.forEach((_, j) => { const y = t[i][j]; if (y != null && y > 0) o[`s${j}`] = y; }); return o; });
  return (
    <div className="h-[360px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 10, bottom: 20, left: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
          <XAxis dataKey="n" type="number" scale="log" domain={["auto", "auto"]} tickFormatter={(v) => v.toLocaleString("id-ID")} label={{ value: "n (log)", position: "insideBottom", offset: -10 }} />
          <YAxis type="number" scale="log" domain={["auto", "auto"]} tickFormatter={(v) => (v < 1 ? v.toPrecision(1) : `${Math.round(v)}`)} width={50} label={{ value: "ms", angle: -90, position: "insideLeft" }} />
          <Tooltip formatter={(v: any) => `${fmt(+v, 3)} ms`} labelFormatter={(l: any) => `n = ${(+l).toLocaleString("id-ID")}`} />
          <Legend verticalAlign="top" wrapperStyle={{ fontSize: 11, paddingBottom: 6 }} />
          {nama.map((nm, j) => <Line key={nm} dataKey={`s${j}`} name={`${nm} (slope ${fmt(slopes[j], 2)})`} stroke={W[j % W.length]} strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} connectNulls />)}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function KompleksitasSection() {
  const K = REF.kompleksitas;
  const [bench, setBench] = useState<{ n: number[]; t: number[][]; s: number[] } | null>(null);
  const [jalan, setJalan] = useState(false);
  const jalankan = () => {
    setJalan(true);
    setTimeout(() => {
      const ns = [10, 20, 50, 100, 200, 400, 800], k = 200;
      const xq = Array.from({ length: k }, (_, i) => 7.3 + (62.4 * i) / (k - 1));
      const t: number[][] = [];
      for (const n of ns) {
        const xn = Array.from({ length: n }, (_, j) => 7 + (63 * (1 - Math.cos(((2 * (n - j) - 1) * Math.PI) / (2 * n)))) / 2);
        const yn = xn.map(M.f);
        // median dari 5 ukuran; tiap ukuran mengulang fungsi sampai >= 20 ms
        const ukur = (fn: () => void) => { fn(); const a = [0, 1, 2, 3, 4].map(() => waktuPerPanggilan(fn, 20, 500)); a.sort((p, q) => p - q); return a[2]; };
        t.push([
          ukur(() => { const c = newtonKoef(xn, yn); xq.forEach((x) => newtonEval(xn, c, x)); }),
          ukur(() => { xq.forEach((x) => lagrangeNaif(xn, yn, x)); }),
          ukur(() => { const w = bobotBarisentrik(xn); xq.forEach((x) => barisentrikEval(xn, yn, w, x)); }),
          ukur(() => { const Mm = splineNaturalM(xn, yn); xq.forEach((x) => splineEval(xn, yn, Mm, x)); }),
        ]);
      }
      const s = [0, 1, 2, 3].map((j) => slope(ns.slice(-3), t.slice(-3).map((r) => r[j])));
      setBench({ n: ns, t, s }); setJalan(false);
    }, 30);
  };
  const intT = (K.int_t_ms as (number | null)[][]);
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 lg:grid-cols-2">
        <Kartu>
          <h3 className="mb-2 font-semibold text-plum">Regresi orde 5 — hasil GNU Octave</h3>
          <GrafikLog n={K.reg_n} t={K.reg_t_ms} nama={K.reg_nama} slopes={K.reg_slope} />
          <Catatan>Subset data mentah 500–20.825 pemain (titik di atas 20.825 diperoleh dengan resampling). Slope ≈ 1 → O(n), sesuai O(n·m²) untuk m tetap.</Catatan>
        </Kartu>
        <Kartu>
          <h3 className="mb-2 font-semibold text-plum">Interpolasi (k = 200 titik) — hasil GNU Octave</h3>
          <GrafikLog n={K.int_n} t={intT} nama={K.int_nama} slopes={K.int_slope} />
          <Catatan>Lagrange naif slope ≈ 2 (O(n²) per titik). Newton & Barisentrik masih bergerak menuju 2 karena bagian O(n²)-nya bervektorisasi; spline ≈ 1.</Catatan>
        </Kartu>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Kartu className="overflow-x-auto">
          <h3 className="mb-2 font-semibold text-plum">Tabel Big-O teoretis</h3>
          <table className="w-full text-[13px]">
            <thead className="text-xs text-slate-500"><tr><th className="py-1 text-left">Metode</th><th className="text-left">Kompleksitas</th><th className="text-left">Catatan</th></tr></thead>
            <tbody>{BIGO.map((r) => <tr key={r[0]} className="border-t border-slate-100"><td className="py-1 pr-2">{r[0]}</td><td className="pr-2 font-mono text-putri">{r[1]}</td><td className="text-slate-500">{r[2]}</td></tr>)}</tbody>
          </table>
          <Catatan>n = jumlah data/simpul, m = derajat polinomial, k = jumlah titik evaluasi, L = lebar selang, ε = toleransi.</Catatan>
        </Kartu>
        <Kartu>
          <div className="mb-2 flex items-center justify-between gap-2">
            <h3 className="font-semibold text-plum">Mini-benchmark di browser kamu</h3>
            <Tombol onClick={jalankan} disabled={jalan}>{jalan ? "Mengukur..." : "Jalankan (performance.now)"}</Tombol>
          </div>
          {bench ? (
            <GrafikLog n={bench.n} t={bench.t} nama={["Newton", "Lagrange naif", "Barisentrik", "Spline natural"]} slopes={bench.s} />
          ) : (
            <p className="py-16 text-center text-sm text-slate-500">n = 10…800 simpul, 200 titik evaluasi, median 5 ukuran (tiap ukuran diulang ≥ 20 ms).</p>
          )}
          <Catatan>Waktu JavaScript berbeda dari Octave (JIT, perangkat), tetapi slope-nya seharusnya mirip: Lagrange naif jauh lebih curam.</Catatan>
        </Kartu>
      </div>
    </div>
  );
}
