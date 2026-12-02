import type { ReactNode } from "react";

export function Bagian({ id, nomor, judul, sub, children }: { id: string; nomor: string; judul: string; sub?: string; children: ReactNode }) {
  return (
    <section id={id} className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6">
      <div className="mb-6 flex items-baseline gap-3">
        <span className="font-mono text-sm font-semibold text-putri">{nomor}</span>
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-plum sm:text-3xl">{judul}</h2>
          {sub && <p className="mt-1 max-w-3xl text-[15px] leading-relaxed text-slate-600">{sub}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

export function Kartu({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5 ${className}`}>{children}</div>;
}

export function Angka({ label, nilai, ket, warna = "text-plum" }: { label: string; nilai: string; ket?: string; warna?: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-4 py-3">
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
      <div className={`angka mt-0.5 text-2xl font-bold ${warna}`}>{nilai}</div>
      {ket && <div className="mt-0.5 text-xs text-slate-500">{ket}</div>}
    </div>
  );
}

export function Pil<T extends string>({ pilihan, nilai, ubah }: { pilihan: { v: T; label: string }[]; nilai: T; ubah: (v: T) => void }) {
  return (
    <div className="inline-flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
      {pilihan.map((p) => (
        <button
          key={p.v}
          onClick={() => ubah(p.v)}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${nilai === p.v ? "bg-plum text-white shadow" : "text-slate-600 hover:bg-white"}`}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
}

export function Tombol({ children, onClick, varian = "utama", disabled }: { children: ReactNode; onClick: () => void; varian?: "utama" | "kedua"; disabled?: boolean }) {
  const gaya = varian === "utama" ? "bg-plum text-white hover:bg-plum/90" : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-50";
  return (
    <button onClick={onClick} disabled={disabled} className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition disabled:opacity-40 ${gaya}`}>
      {children}
    </button>
  );
}

export function Catatan({ children }: { children: ReactNode }) {
  return <p className="mt-3 text-[13px] leading-relaxed text-slate-500">{children}</p>;
}
