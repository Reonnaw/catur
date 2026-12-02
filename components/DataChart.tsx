"use client";
import { useState } from "react";
import { CartesianGrid, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis, ZAxis, Legend } from "recharts";
import { PUTRA, PUTRI, WARNA } from "@/lib/data";
import { Kartu, Pil } from "./ui";
import { fmt } from "@/lib/numerik";

function Tip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow">
      <div className="font-semibold">Umur {d.age} tahun ({d.grup})</div>
      <div>Rata-rata rating: <b className="angka">{fmt(d.mean, 2)}</b></div>
      <div>Median: <span className="angka">{fmt(d.median, 1)}</span></div>
      <div>Jumlah pemain: <span className="angka">{d.n.toLocaleString("id-ID")}</span></div>
    </div>
  );
}

export default function DataChart() {
  const [pilih, setPilih] = useState<"putri" | "putra" | "keduanya">("keduanya");
  const p = PUTRI.map((d) => ({ ...d, grup: "putri" }));
  const m = PUTRA.map((d) => ({ ...d, grup: "putra" }));
  return (
    <Kartu>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <Pil pilihan={[{ v: "putri", label: "Putri" }, { v: "putra", label: "Putra" }, { v: "keduanya", label: "Keduanya" }]} nilai={pilih} ubah={setPilih} />
        <span className="text-xs text-slate-500">Ukuran titik ∝ jumlah pemain. Arahkan kursor ke titik.</span>
      </div>
      <div className="h-[340px] sm:h-[420px]">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 10, right: 10, bottom: 20, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis type="number" dataKey="age" domain={[5, 90]} name="Umur" label={{ value: "Umur (tahun)", position: "insideBottom", offset: -10 }} />
            <YAxis type="number" dataKey="mean" domain={[1450, 1880]} name="Rating" width={55} />
            <ZAxis type="number" dataKey="n" range={[18, 380]} />
            <Tooltip content={<Tip />} />
            <Legend verticalAlign="top" height={28} />
            {pilih !== "putra" && <Scatter name="Putri (rata-rata)" data={p} fill={WARNA.putri} fillOpacity={0.85} />}
            {pilih !== "putri" && <Scatter name="Putra (rata-rata)" data={m} fill={WARNA.putra} fillOpacity={0.7} />}
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </Kartu>
  );
}
