"use client";
import { useMemo, useState } from "react";
import { CartesianGrid, ComposedChart, Line, ResponsiveContainer, Scatter, XAxis, YAxis, Tooltip } from "recharts";
import { WARNA, xP, yP } from "@/lib/data";
import { barisentrikEval, bobotBarisentrik, fmt, lagrangeNaif, linierEval, newtonEval, newtonKoef, pilihSimpul, splineEval, splineNaturalM } from "@/lib/numerik";
import { Angka, Catatan, Kartu, Pil } from "./ui";

type Metode = "newton" | "lagrange" | "barisentrik" | "spline" | "linier";

export default function InterpolasiPanel() {
  const [metode, setMetode] = useState<Metode>("newton");
  const [n, setN] = useState(9);
  const [jenis, setJenis] = useState<"seragam" | "chebyshev">("seragam");
  const H = useMemo(() => {
    const idx = pilihSimpul(xP.length, n, jenis);
    const xs = idx.map((i) => xP[i]), ys = idx.map((i) => yP[i]);
    let g: (x: number) => number;
    if (metode === "newton") { const c = newtonKoef(xs, ys); g = (x) => newtonEval(xs, c, x); }
    else if (metode === "lagrange") g = (x) => lagrangeNaif(xs, ys, x);
    else if (metode === "barisentrik") { const w = bobotBarisentrik(xs); g = (x) => barisentrikEval(xs, ys, w, x); }
    else if (metode === "spline") { const M = splineNaturalM(xs, ys); g = (x) => splineEval(xs, ys, M, x); }
    else g = (x) => linierEval(xs, ys, x);
    let s = 0, mx = 0;
    xP.forEach((x, i) => { const e = g(x) - yP[i]; s += e * e; mx = Math.max(mx, Math.abs(e)); });
    const kurva = Array.from({ length: 631 }, (_, i) => { const x = 7 + i * 0.1; return { x, f: g(x) }; });
    return { xs, ys, rmse: Math.sqrt(s / xP.length), mx, kurva };
  }, [metode, n, jenis]);
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
      <Kartu>
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <Pil pilihan={[{ v: "newton", label: "Newton" }, { v: "lagrange", label: "Lagrange" }, { v: "barisentrik", label: "Barisentrik" }, { v: "spline", label: "Spline natural" }, { v: "linier", label: "Linier" }]} nilai={metode} ubah={setMetode} />
          <Pil pilihan={[{ v: "seragam", label: "Simpul seragam" }, { v: "chebyshev", label: "Chebyshev" }]} nilai={jenis} ubah={setJenis} />
        </div>
        <div className="mb-2 flex items-center gap-3">
          <label htmlFor="nsimpul" className="text-sm font-semibold text-plum">Jumlah simpul: {n}</label>
          <input id="nsimpul" type="range" min={3} max={21} value={n} onChange={(e) => setN(+e.target.value)} className="w-56" />
        </div>
        <div className="h-[330px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart margin={{ top: 10, right: 10, bottom: 20, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" dataKey="x" domain={[6, 71]} label={{ value: "Umur (tahun)", position: "insideBottom", offset: -10 }} />
              <YAxis type="number" domain={[1300, 2100]} width={55} allowDataOverflow />
              <Tooltip formatter={(v: any) => fmt(+v, 2)} labelFormatter={(l: any) => `umur ${fmt(+l, 1)}`} />
              <Scatter data={xP.map((x, i) => ({ x, y: yP[i] }))} dataKey="y" fill={WARNA.abu} name="data" />
              <Line data={H.kurva} dataKey="f" stroke={WARNA.putra} strokeWidth={2.5} dot={false} isAnimationActive={false} name="interpolasi" />
              <Scatter data={H.xs.map((x, i) => ({ x, y: H.ys[i] }))} dataKey="y" fill={WARNA.putri} name="simpul" shape="diamond" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </Kartu>
      <div className="grid content-start gap-3">
        <Angka label="RMSE di 64 titik" nilai={fmt(H.rmse, 2)} warna={H.rmse > 100 ? "text-red-600" : "text-plum"} />
        <Angka label="Galat maksimum" nilai={fmt(H.mx, 1)} />
        <Catatan>
          Newton, Lagrange, dan Barisentrik menghasilkan polinomial yang sama (selisih ~10⁻¹²); bedanya hanya biaya hitung. Geser simpul seragam ke 13–21: kurva berosilasi
          liar di ujung (fenomena Runge). Ganti ke Chebyshev atau spline dan osilasinya hilang.
        </Catatan>
      </div>
    </div>
  );
}
