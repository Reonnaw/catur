import DataChart from "@/components/DataChart";
import ModelPanel from "@/components/ModelPanel";
import InterpolasiPanel from "@/components/InterpolasiPanel";
import GoldenSectionStepper from "@/components/GoldenSectionStepper";
import ComparisonTable from "@/components/ComparisonTable";
import KompleksitasSection from "@/components/KompleksitasSection";
import PutriPutra from "@/components/PutriPutra";
import UjiKecocokan from "@/components/UjiKecocokan";
import { Angka, Bagian } from "@/components/ui";
import { REF } from "@/lib/data";
import { IDENTITAS } from "@/lib/identitas";
import { fmt } from "@/lib/numerik";

const NAV = [
  ["data", "Data"], ["model", "Regresi"], ["interpolasi", "Interpolasi"], ["golden", "Golden Section"],
  ["metode", "11 Metode"], ["kompleksitas", "Kompleksitas"], ["putra", "Putri vs Putra"], ["uji", "Uji Kecocokan"],
];

export default function Halaman() {
  const ci = REF.bootstrap.putri_ci as number[];
  return (
    <main>
      <nav className="sticky top-0 z-20 border-b border-slate-200 bg-kertas/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 py-2 text-sm sm:px-6">
          {NAV.map(([id, l]) => (
            <a key={id} href={`#${id}`} className="whitespace-nowrap rounded-lg px-2.5 py-1 font-medium text-slate-600 hover:bg-white hover:text-plum">{l}</a>
          ))}
        </div>
      </nav>

      <header className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 opacity-[0.06]" style={{ backgroundImage: "repeating-conic-gradient(#3f1a4d 0 25%, transparent 0 50%)", backgroundSize: "56px 56px" }} />
        <div className="relative mx-auto max-w-6xl px-4 pb-10 pt-14 sm:px-6 sm:pt-20">
          <p className="font-mono text-sm font-semibold uppercase tracking-widest text-putri">Projek Akhir Sains Komputasi · Data FIDE September 2025</p>
          <h1 className="mt-3 max-w-4xl text-4xl font-extrabold leading-[1.05] tracking-tight text-plum sm:text-6xl">
            Umur Emas Pecatur Putri
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-700">
            Kapan rating pecatur putri dunia mencapai puncaknya? Dari 20.825 pemain putri berperingkat FIDE, rata-rata rating per umur dimodelkan dengan
            regresi polinomial dan interpolasi, lalu puncaknya dicari dengan Golden Section Search dan sepuluh metode pembanding.
          </p>
          <div className="mt-8 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
            <Angka label="Usia puncak putri" nilai={`${fmt(REF.final.xref, 1)} th`} ket={`IK95% [${fmt(ci[0], 1)}; ${fmt(ci[1], 1)}]`} warna="text-putri" />
            <Angka label="Rating di puncak" nilai={fmt(REF.final.fref, 0)} ket="rata-rata Elo standar" />
            <Angka label="Fungsi final" nilai="Orde 5" ket={`RMSE ${fmt(REF.final.rmse, 2)} · R² ${fmt(REF.final.r2, 3)}`} />
            <Angka label="Golden Section" nilai={`${REF.gss.iter} iterasi`} ket="tol 0,001 pada [25, 45]" />
          </div>
        </div>
      </header>

      <Bagian id="data" nomor="01" judul="Data: umur vs rata-rata rating" sub="Tiap titik adalah satu kelompok umur (umur = 2025 − tahun lahir), bukan deret waktu. Putri: 64 umur (7–70, minimal 30 pemain per umur). Putra sebagai pembanding: 82 umur (minimal 100 pemain).">
        <DataChart />
      </Bagian>

      <Bagian id="model" nomor="02" judul="Regresi polinomial: geser ordenya" sub="Kurva, RMSE, LOOCV, dan usia puncak dihitung ulang di browser dengan least square (persamaan normal) setiap kali slider digeser.">
        <ModelPanel />
      </Bagian>

      <Bagian id="interpolasi" nomor="03" judul="Interpolasi Newton, Lagrange, Spline" sub="Interpolasi wajib melewati simpul. Dengan simpul seragam yang banyak, polinomial interpolasi berosilasi di ujung (fenomena Runge).">
        <InterpolasiPanel />
      </Bagian>

      <Bagian id="golden" nomor="04" judul="Golden Section Search, langkah demi langkah" sub="Mencari maksimum fungsi final f(x). Tiap iterasi membuang bagian selang yang pasti tidak memuat puncak dan memakai ulang satu titik lama, jadi hanya perlu satu evaluasi f baru.">
        <GoldenSectionStepper />
      </Bagian>

      <Bagian id="metode" nomor="05" judul="Duel 11 metode optimasi" sub="Pencarian langsung (hanya butuh f), pencarian akar f′(x) = 0 (materi SK-3), dan grid search sebagai acuan. Metrik yang adil adalah jumlah evaluasi fungsi, bukan sekadar jumlah iterasi.">
        <ComparisonTable />
      </Bagian>

      <Bagian id="kompleksitas" nomor="06" judul="Kompleksitas waktu: teori vs ukuran" sub="Kemiringan garis pada grafik log-log = eksponen Big-O empiris (≈1 untuk O(n), ≈2 untuk O(n²)). Data grafik atas diekspor dari eksperimen GNU Octave.">
        <KompleksitasSection />
      </Bagian>

      <Bagian id="putra" nomor="07" judul="Putri vs putra: beda atau tidak?" sub="Pipeline yang sama dijalankan pada data putra, lalu ketidakpastiannya diuji dengan bootstrap 1.000× dan analisis sensitivitas orde.">
        <PutriPutra />
      </Bagian>

      <Bagian id="uji" nomor="08" judul="Uji kecocokan Web vs GNU Octave" sub="Angka di halaman ini harus sama dengan Octave minimal 4 desimal.">
        <UjiKecocokan />
      </Bagian>

      <footer className="mt-8 border-t border-slate-200 bg-plum text-[13px] text-white/85">
        <div className="mx-auto grid max-w-6xl gap-4 px-4 py-8 sm:grid-cols-3 sm:px-6">
          <div>
            <div className="font-semibold text-white">{IDENTITAS.nama} · {IDENTITAS.nim}</div>
            <div>{IDENTITAS.kelas}</div>
            <div>{IDENTITAS.kampus}</div>
          </div>
          <div>
            <div className="font-semibold text-white">Mata kuliah {IDENTITAS.matkul}</div>
            <div>Dosen: {IDENTITAS.dosen}</div>
            <div>Perhitungan acuan: GNU Octave {REF.versi_octave}</div>
          </div>
          <div>
            <div className="font-semibold text-white">Sumber data</div>
            <div>FIDE rating list, September 2025 (ratings.fide.com)</div>
            <div>via TidyTuesday 2025-09-23 (rfordatascience/tidytuesday)</div>
          </div>
        </div>
      </footer>
    </main>
  );
}
