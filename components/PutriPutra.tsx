"use client";
import { CartesianGrid, ComposedChart, Legend, Line, ReferenceDot, ResponsiveContainer, Scatter, Tooltip, XAxis, YAxis } from "recharts";
import { REF, WARNA, xM, xP, yM, yP } from "@/lib/data";
import { MODEL_PUTRA, MODEL_PUTRI } from "@/lib/model";
import { acuanPuncak, fmt } from "@/lib/numerik";
import { Angka, Catatan, Kartu } from "./ui";

export default function PutriPutra() {
  const pw = acuanPuncak(MODEL_PUTRI, 7, 70), pm = acuanPuncak(MODEL_PUTRA, 7, 88);
  const kw = Array.from({ length: 127 }, (_, i) => { const x = 7 + i * 0.5; return { x, f: MODEL_PUTRI.f(x) }; });
  const km = Array.from({ length: 163 }, (_, i) => { const x = 7 + i * 0.5; return { x, f: MODEL_PUTRA.f(x) }; });
  const B = REF.bootstrap, S = REF.sens_orde_rentang as number[][];
  const ci = (v: number[]) => `[${fmt(v[0], 1)}; ${fmt(v[1], 1)}]`;
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <Kartu>
          <div className="h-[360px]">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart margin={{ top: 10, right: 10, bottom: 20, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis type="number" dataKey="x" domain={[5, 90]} label={{ value: "Umur (tahun)", position: "insideBottom", offset: -10 }} />
                <YAxis type="number" domain={[1450, 1880]} width={55} allowDataOverflow />
                <Tooltip formatter={(v: any) => fmt(+v, 1)} labelFormatter={(l: any) => `umur ${fmt(+l, 1)}`} />
                <Legend verticalAlign="top" height={28} />
                <Scatter name="putri (data)" data={xP.map((x, i) => ({ x, y: yP[i] }))} dataKey="y" fill={WARNA.putri} fillOpacity={0.55} />
                <Scatter name="putra (data)" data={xM.map((x, i) => ({ x, y: yM[i] }))} dataKey="y" fill={WARNA.putra} fillOpacity={0.45} />
                <Line name="putri orde 5" data={kw} dataKey="f" stroke={WARNA.putri} strokeWidth={3} dot={false} isAnimationActive={false} />
                <Line name="putra orde 5" data={km} dataKey="f" stroke={WARNA.putra} strokeWidth={3} dot={false} isAnimationActive={false} />
                <ReferenceDot x={pw.x} y={pw.f} r={7} fill={WARNA.putri} stroke="#111" />
                <ReferenceDot x={pm.x} y={pm.f} r={7} fill={WARNA.putra} stroke="#111" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Kartu>
        <div className="grid content-start gap-3">
          <Angka label="Puncak putri (orde 5)" nilai={`${fmt(pw.x, 2)} th`} ket={`IK95% bootstrap ${ci(B.putri_ci)}`} warna="text-putri" />
          <Angka label="Puncak putra (orde 5, umur 7–88)" nilai={`${fmt(pm.x, 2)} th`} ket={`IK95% bootstrap ${ci(B.putra_ci)}`} warna="text-putra" />
          <Angka label="Selisih putra − putri" nilai={`${fmt(B.dif[0], 1)} th`} ket={`IK95% ${ci(B.dif.slice(1, 3))}; pada rentang sama 7–70: ${ci(B.dif70.slice(1, 3))}`} />
        </div>
      </div>
      <Kartu className="overflow-x-auto">
        <h3 className="mb-2 font-semibold text-plum">Uji robustnes: apakah selisihnya bergantung pada pilihan model?</h3>
        <table className="angka w-full min-w-[560px] text-[13px]">
          <thead className="text-xs text-slate-500"><tr>{["Orde", "Putri (7–70)", "Putra (7–88)", "Putra (7–70)", "Selisih (rentang penuh)", "Selisih (rentang sama)"].map((h) => <th key={h} className="px-2 py-1 text-left">{h}</th>)}</tr></thead>
          <tbody>{S.map((r) => (
            <tr key={r[0]} className={r[0] === 5 ? "bg-amber-50 font-semibold" : "odd:bg-slate-50/60"}>
              {r.map((v, j) => <td key={j} className="px-2 py-1">{j === 0 ? v : fmt(v, 2)}</td>)}
            </tr>
          ))}</tbody>
        </table>
        <Catatan>
          Dengan pipeline yang sama (orde 5), putri tampak memuncak ±6 tahun lebih awal dan IK95% bootstrap-nya tidak memuat nol. Namun kurva putra berupa plateau lebar (±1.820–1.840
          dari umur 30 sampai 62), sehingga lokasi “puncaknya” bergeser 30–41 tahun bergantung pada orde. Jika rentang putra disamakan 7–70, selisih orde 5 tinggal ±0,2 tahun.
          Kesimpulan yang lebih jujur: usia puncak putri ±32–35 tahun cukup stabil, tetapi bukti bahwa putri memuncak lebih awal daripada putra tidak robust. Yang konsisten justru
          penurunan setelah usia 40 yang lebih tajam pada data putri. Bootstrap orde-tetap tidak menangkap ketidakpastian pemilihan model.
        </Catatan>
      </Kartu>
    </div>
  );
}
