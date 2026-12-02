"use client";
import { useMemo, useState } from "react";
import { CartesianGrid, ComposedChart, Line, ReferenceDot, ResponsiveContainer, Scatter, Tooltip, XAxis, YAxis } from "recharts";
import { WARNA, xP, yP, REF } from "@/lib/data";
import { acuanPuncak, fmt, metrik, polyfitNormal } from "@/lib/numerik";
import { Angka, Kartu, Catatan } from "./ui";

function persamaan(pu: number[], xbar: number) {
  const m = pu.length - 1;
  const suku = pu.map((c, i) => {
    const p = m - i;
    const a = Math.abs(c).toPrecision(6).replace(".", ",");
    const v = p === 0 ? "" : p === 1 ? "u" : `u${"⁰¹²³⁴⁵⁶"[p]}`;
    return { tanda: c < 0 ? "−" : "+", teks: `${a}${v}` };
  });
  return `f(x) = ${suku.map((s, i) => (i === 0 ? (s.tanda === "−" ? "−" : "") : ` ${s.tanda} `) + s.teks).join("")},  u = x − ${String(xbar).replace(".", ",")}`;
}

export default function ModelPanel() {
  const [orde, setOrde] = useState(5);
  const H = useMemo(() => {
    const M = polyfitNormal(xP, yP, orde);
    const yh = xP.map(M.f);
    const met = metrik(yP, yh);
    const pk = acuanPuncak(M, 7, 70);
    // LOOCV langsung di browser: 64 kali fit ulang tanpa satu titik
    let s = 0;
    for (let i = 0; i < xP.length; i++) {
      const xs = xP.filter((_, j) => j !== i), ys = yP.filter((_, j) => j !== i);
      const Mi = polyfitNormal(xs, ys, orde);
      s += (Mi.f(xP[i]) - yP[i]) ** 2;
    }
    const kurva = Array.from({ length: 253 }, (_, i) => { const x = 7 + (63 * i) / 252; return { x, f: M.f(x) }; });
    return { M, met, pk, loo: Math.sqrt(s / xP.length), kurva };
  }, [orde]);
  const titik = xP.map((x, i) => ({ x, y: yP[i] }));
  const refBaris = (REF.fungsi as any[]).find((r) => (orde === 1 ? r.kode === "A1" : r.nama.startsWith(`Polinomial orde ${orde}`)));
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <Kartu>
        <div className="mb-2 flex items-center gap-4">
          <label className="text-sm font-semibold text-plum" htmlFor="orde">Orde polinomial: {orde}</label>
          <input id="orde" type="range" min={1} max={6} value={orde} onChange={(e) => setOrde(+e.target.value)} className="w-48" />
        </div>
        <div className="h-[340px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart margin={{ top: 10, right: 10, bottom: 20, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" dataKey="x" domain={[6, 71]} label={{ value: "Umur (tahun)", position: "insideBottom", offset: -10 }} />
              <YAxis type="number" domain={[1420, 1880]} width={55} allowDataOverflow />
              <Tooltip formatter={(v: any) => fmt(+v, 2)} labelFormatter={(l: any) => `umur ${fmt(+l, 2)}`} />
              <Scatter data={titik} dataKey="y" fill={WARNA.abu} name="data putri" />
              <Line data={H.kurva} dataKey="f" stroke={WARNA.putri} strokeWidth={3} dot={false} name={`orde ${orde}`} isAnimationActive={false} />
              <ReferenceDot x={H.pk.x} y={H.pk.f} r={7} fill="#facc15" stroke="#111" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 overflow-x-auto whitespace-nowrap font-mono text-[12px] text-slate-600">{persamaan(H.M.pu, H.M.xbar)}</p>
        <Catatan>Least square diselesaikan lewat persamaan normal (XᵀX)β = Xᵀy dengan x dicentering dan diskalakan ke [−1, 1] agar XᵀX tidak hampir singular (tanpa itu cond(XᵀX) orde 5 ≈ 2×10²⁰).</Catatan>
      </Kartu>
      <div className="grid content-start gap-3">
        <Angka label="Usia puncak x*" nilai={`${fmt(H.pk.x, 2)} th`} ket={orde === 1 ? "garis lurus: maksimum di ujung data" : `f(x*) = ${fmt(H.pk.f, 1)}`} warna="text-putri" />
        <Angka label="RMSE seluruh data" nilai={fmt(H.met.rmse, 4)} ket={`Octave: ${fmt(refBaris?.rmse ?? NaN, 4)}`} />
        <Angka label="RMSE LOOCV (dihitung di browser)" nilai={fmt(H.loo, 4)} ket={`Octave: ${fmt(refBaris?.rmse_loocv ?? NaN, 4)}`} />
        <Angka label="R² / MAE" nilai={`${fmt(H.met.r2, 4)} / ${fmt(H.met.mae, 2)}`} />
        <Catatan>Perhatikan: RMSE latih terus turun saat orde naik, tetapi LOOCV paling kecil di orde 5 lalu naik lagi di orde 6. Itulah alasan orde 5 dipilih.</Catatan>
      </div>
    </div>
  );
}
