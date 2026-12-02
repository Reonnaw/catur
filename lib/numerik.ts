// =====================================================================
//  lib/numerik.ts — algoritma numerik yang sama dengan kode GNU Octave
//  (folder octave/fungsi/). Semua berjalan di browser, tanpa backend.
// =====================================================================

export type Vec = number[];

// ---------------------------------------------------------------- dasar
export const mean = (v: Vec) => v.reduce((s, t) => s + t, 0) / v.length;

export function polyval(p: Vec, x: number): number {
  // Horner; p berurutan pangkat tertinggi dulu (sama dengan Octave)
  let y = 0;
  for (const c of p) y = y * x + c;
  return y;
}

export function polyder(p: Vec): Vec {
  const m = p.length - 1;
  if (m === 0) return [0];
  return p.slice(0, m).map((c, i) => c * (m - i));
}

export function metrik(y: Vec, yhat: Vec) {
  const n = y.length;
  const ybar = mean(y);
  let sse = 0, sae = 0, sst = 0;
  for (let i = 0; i < n; i++) {
    const e = y[i] - yhat[i];
    sse += e * e; sae += Math.abs(e); sst += (y[i] - ybar) ** 2;
  }
  return { rmse: Math.sqrt(sse / n), mae: sae / n, r2: 1 - sse / sst, sse };
}

// --------------------------------------------- sistem linier (eliminasi)
function selesaikan(A: number[][], b: Vec): Vec {
  // eliminasi Gauss dengan pivot parsial (A kecil: (m+1) x (m+1))
  const n = b.length;
  const M = A.map((r, i) => [...r, b[i]]);
  for (let k = 0; k < n; k++) {
    let piv = k;
    for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[piv][k])) piv = i;
    [M[k], M[piv]] = [M[piv], M[k]];
    for (let i = k + 1; i < n; i++) {
      const f = M[i][k] / M[k][k];
      for (let j = k; j <= n; j++) M[i][j] -= f * M[k][j];
    }
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    let s = M[i][n];
    for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j];
    x[i] = s / M[i][i];
  }
  return x;
}

// -------------------------------------------------- A1 regresi linier LS
export function regresiLinier(x: Vec, y: Vec) {
  const n = x.length;
  let Sx = 0, Sy = 0, Sxy = 0, Sxx = 0;
  for (let i = 0; i < n; i++) { Sx += x[i]; Sy += y[i]; Sxy += x[i] * y[i]; Sxx += x[i] * x[i]; }
  const m = (n * Sxy - Sx * Sy) / (n * Sxx - Sx * Sx);
  const c = (Sy - m * Sx) / n;
  return { m, c };
}

// ------------------------------------- A3 polinomial via persamaan normal
// x dicentering (u = x - xbar) DAN diskalakan (t = u / s) sebelum membentuk X'X.
// Tanpa itu cond(X'X) orde 5 ~ 1e20 (melebihi presisi double); dengan t di
// [-1, 1] cond turun drastis. Koefisien lalu dikonversi balik ke bentuk u.
export interface ModelPoli { orde: number; xbar: number; pu: Vec; f: (x: number) => number; }

export function polyfitNormal(x: Vec, y: Vec, m: number): ModelPoli {
  const xbar = mean(x);
  const u = x.map((v) => v - xbar);
  const s = Math.max(...u.map(Math.abs)) || 1;
  const t = u.map((v) => v / s);
  const k = m + 1;
  const A = Array.from({ length: k }, () => new Array(k).fill(0));
  const b = new Array(k).fill(0);
  for (let i = 0; i < t.length; i++) {
    const pw = [1];
    for (let j = 1; j < 2 * k; j++) pw.push(pw[j - 1] * t[i]);
    for (let r = 0; r < k; r++) {
      b[r] += pw[r] * y[i];
      for (let c = 0; c < k; c++) A[r][c] += pw[r + c];
    }
  }
  const beta = selesaikan(A, b);                    // koef. pangkat t naik: b0 + b1 t + ...
  const pu = beta.map((bj, j) => bj / s ** j).reverse(); // ke bentuk u, pangkat tertinggi dulu
  return { orde: m, xbar, pu, f: (xx: number) => polyval(pu, xx - xbar) };
}

// ------------------------------------------------- interpolasi (A5-A10)
export function newtonKoef(xn: Vec, yn: Vec): Vec {
  const n = xn.length;
  const c = [...yn];
  for (let j = 1; j < n; j++)
    for (let i = n - 1; i >= j; i--) c[i] = (c[i] - c[i - 1]) / (xn[i] - xn[i - j]);
  return c;
}
export function newtonEval(xn: Vec, c: Vec, x: number): number {
  let y = c[c.length - 1];
  for (let j = c.length - 2; j >= 0; j--) y = y * (x - xn[j]) + c[j];
  return y;
}
export function lagrangeNaif(xn: Vec, yn: Vec, x: number): number {
  let y = 0;
  for (let j = 0; j < xn.length; j++) {
    let L = 1;
    for (let m = 0; m < xn.length; m++) if (m !== j) L *= (x - xn[m]) / (xn[j] - xn[m]);
    y += yn[j] * L;
  }
  return y;
}
export function bobotBarisentrik(xn: Vec): Vec {
  const n = xn.length;
  const lw: Vec = [], sg: Vec = [];
  for (let j = 0; j < n; j++) {
    let l = 0, s = 1;
    for (let m = 0; m < n; m++) if (m !== j) { const d = xn[j] - xn[m]; l -= Math.log(Math.abs(d)); s *= Math.sign(d); }
    lw.push(l); sg.push(s);
  }
  const mx = Math.max(...lw);
  return lw.map((l, j) => sg[j] * Math.exp(l - mx));
}
export function barisentrikEval(xn: Vec, yn: Vec, w: Vec, x: number): number {
  let num = 0, den = 0;
  for (let j = 0; j < xn.length; j++) {
    const d = x - xn[j];
    if (d === 0) return yn[j];
    const t = w[j] / d; num += t * yn[j]; den += t;
  }
  return num / den;
}
export function splineNaturalM(xn: Vec, yn: Vec): Vec {
  // algoritma Thomas, sama persis dengan spline_natural_thomas.m
  const n = xn.length, h: Vec = [];
  for (let i = 0; i < n - 1; i++) h.push(xn[i + 1] - xn[i]);
  const M = new Array(n).fill(0);
  const m = n - 2;
  if (m < 1) return M;
  const dg: Vec = [], rhs: Vec = [], off: Vec = [];
  for (let k = 0; k < m; k++) {
    dg.push(2 * (h[k] + h[k + 1]));
    rhs.push(6 * ((yn[k + 2] - yn[k + 1]) / h[k + 1] - (yn[k + 1] - yn[k]) / h[k]));
    if (k < m - 1) off.push(h[k + 1]);
  }
  for (let k = 1; k < m; k++) {
    const f = off[k - 1] / dg[k - 1];
    dg[k] -= f * off[k - 1]; rhs[k] -= f * rhs[k - 1];
  }
  const Mi = new Array(m).fill(0);
  Mi[m - 1] = rhs[m - 1] / dg[m - 1];
  for (let k = m - 2; k >= 0; k--) Mi[k] = (rhs[k] - off[k] * Mi[k + 1]) / dg[k];
  for (let k = 0; k < m; k++) M[k + 1] = Mi[k];
  return M;
}
function cariSelang(xn: Vec, x: number): number {
  // pencarian biner O(log n): indeks i dengan xn[i] <= x < xn[i+1]
  let lo = 0, hi = xn.length - 1;
  if (x <= xn[0]) return 0;
  if (x >= xn[hi]) return hi - 1;
  while (hi - lo > 1) { const md = (lo + hi) >> 1; if (xn[md] <= x) lo = md; else hi = md; }
  return lo;
}
export function splineEval(xn: Vec, yn: Vec, M: Vec, x: number): number {
  const i = cariSelang(xn, x);
  const hi = xn[i + 1] - xn[i], t1 = xn[i + 1] - x, t0 = x - xn[i];
  return M[i] * t1 ** 3 / (6 * hi) + M[i + 1] * t0 ** 3 / (6 * hi)
    + (yn[i] / hi - M[i] * hi / 6) * t1 + (yn[i + 1] / hi - M[i + 1] * hi / 6) * t0;
}
export function linierEval(xn: Vec, yn: Vec, x: number): number {
  const i = cariSelang(xn, x);
  return yn[i] + (yn[i + 1] - yn[i]) * (x - xn[i]) / (xn[i + 1] - xn[i]);
}
export function pilihSimpul(n: number, k: number, jenis: "seragam" | "chebyshev" = "seragam"): number[] {
  // indeks 0-based; sama dengan pilih_simpul.m (Octave round = setengah menjauhi nol)
  const idx: number[] = [];
  for (let j = 1; j <= k; j++) {
    const v = jenis === "chebyshev"
      ? 1 + (n - 1) * (1 - Math.cos(((2 * j - 1) * Math.PI) / (2 * k))) / 2
      : 1 + ((n - 1) * (j - 1)) / Math.max(k - 1, 1);
    idx.push(Math.round(v + 1e-12) - 1);
  }
  return [...new Set(idx)].sort((a, b) => a - b);
}

// ===================================================== OPTIMASI (B1-B11)
export interface Hasil {
  x: number; iter: number; nf: number; nd1: number; nd2: number; konvergen: boolean;
  hist: Vec;           // estimasi x per iterasi
  evalHist: Vec;       // evaluasi kumulatif per iterasi
}
type F = (x: number) => number;
const PHI = (1 + Math.sqrt(5)) / 2;

export interface BarisGSS { k: number; a: number; b: number; c: number; d: number; fc: number; fd: number; fcLebih: boolean; lebar: number; }

export function goldenSectionMax(f: F, a: number, b: number, tol = 1e-3, maxit = 1000) {
  const R = PHI;
  let c = b - (b - a) / R, d = a + (b - a) / R;
  let fc = f(c), fd = f(d), nf = 2, k = 0;
  const tabel: BarisGSS[] = [], hist: Vec = [], evalHist: Vec = [];
  while (Math.abs(b - a) >= tol && k < maxit) {
    k++;
    const baris = { k, a, b, c, d, fc, fd };
    let fcLebih: boolean;
    if (fc > fd) { fcLebih = true; b = d; d = c; fd = fc; c = b - (b - a) / R; fc = f(c); }
    else { fcLebih = false; a = c; c = d; fc = fd; d = a + (b - a) / R; fd = f(d); }
    nf++;
    tabel.push({ ...baris, fcLebih, lebar: Math.abs(b - a) });
    hist.push((a + b) / 2); evalHist.push(nf);
  }
  const x = (a + b) / 2;
  return { x, fx: f(x), tabel, hasil: { x, iter: k, nf, nd1: 0, nd2: 0, konvergen: Math.abs(b - a) < tol, hist, evalHist } as Hasil };
}

export function fminbndOctave(fmin: F, a: number, b: number, tolx = 1e-3, maxiter = 500): Hasil {
  // port langsung dari fminbnd.m GNU Octave 8 (Brent: golden section + parabola)
  const c = 0.5 * (3 - Math.sqrt(5));
  const eps = 2.220446049250313e-16;
  let v = a + c * (b - a), w = v, x = v, e = 0, d = 0;
  let fval = fmin(x), fv = fval, fw = fval;
  let nfev = 1, niter = 0;
  const hist: Vec = [x], evalHist: Vec = [1];
  while (niter < maxiter && nfev < 500) {
    const xm = 0.5 * (a + b);
    const tol = 2 * eps * Math.abs(x) + tolx / 3;
    if (Math.abs(x - xm) <= 2 * tol - 0.5 * (b - a)) break;
    let dogs = true;
    if (Math.abs(e) > tol) {
      dogs = false;
      let r = (x - w) * (fval - fv);
      let q = (x - v) * (fval - fw);
      let p = (x - v) * q - (x - w) * r;
      q = 2 * (q - r);
      p *= -Math.sign(q);
      q = Math.abs(q);
      r = e; e = d;
      if (Math.abs(p) < Math.abs(0.5 * q * r) && p > q * (a - x) && p < q * (b - x)) {
        d = p / q;
        const u = x + d;
        if (Math.min(u - a, b - u) < 2 * tol) d = tol * (Math.sign(xm - x) + (xm === x ? 1 : 0));
      } else dogs = true;
    }
    if (dogs) { e = x >= xm ? a - x : b - x; d = c * e; }
    const u = x + Math.max(Math.abs(d), tol) * (Math.sign(d) + (d === 0 ? 1 : 0));
    const fu = fmin(u);
    niter++; nfev++;
    if (fu < fval) {
      if (u < x) b = x; else a = x;
      v = w; fv = fw; w = x; fw = fval; x = u; fval = fu;
    } else {
      if (u < x) a = u; else b = u;
      if (fu <= fw || w === x) { v = w; fv = fw; w = u; fw = fu; }
      else if (fu <= fv || v === x || v === w) { v = u; fv = fu; }
    }
    hist.push(x); evalHist.push(nfev);
  }
  return { x, iter: niter, nf: nfev, nd1: 0, nd2: 0, konvergen: true, hist, evalHist };
}

export function fibonacciSearch(f: F, a: number, b: number, tol: number): Hasil {
  const L = b - a, F = [1, 1];
  while (F[F.length - 1] <= (2 * L) / tol) F.push(F[F.length - 1] + F[F.length - 2]);
  const n = F.length;                                  // Fib(1..n) -> indeks 0..n-1
  const Fb = (i: number) => F[i - 1];
  let c = a + (Fb(n - 2) / Fb(n)) * L, d = a + (Fb(n - 1) / Fb(n)) * L;
  let fc = f(c), fd = f(d), nf = 2;
  const K = Math.max(n - 3, 0), hist: Vec = [], evalHist: Vec = [];
  for (let k = 1; k <= K; k++) {
    if (fc > fd) { b = d; d = c; fd = fc; if (k < K) { c = a + (Fb(n - k - 2) / Fb(n - k)) * (b - a); fc = f(c); nf++; } }
    else { a = c; c = d; fc = fd; if (k < K) { d = a + (Fb(n - k - 1) / Fb(n - k)) * (b - a); fd = f(d); nf++; } }
    hist.push((a + b) / 2); evalHist.push(nf);
  }
  return { x: (a + b) / 2, iter: K, nf, nd1: 0, nd2: 0, konvergen: b - a < tol, hist, evalHist };
}

export function ternarySearch(f: F, a: number, b: number, tol: number): Hasil {
  let nf = 0, k = 0; const hist: Vec = [], evalHist: Vec = [];
  while (b - a >= tol && k < 1000) {
    k++;
    const c = a + (b - a) / 3, d = b - (b - a) / 3;
    if (f(c) > f(d)) b = d; else a = c;
    nf += 2; hist.push((a + b) / 2); evalHist.push(nf);
  }
  return { x: (a + b) / 2, iter: k, nf, nd1: 0, nd2: 0, konvergen: b - a < tol, hist, evalHist };
}

export function parabolikBerurutan(f: F, a: number, b: number, tol: number): Hasil {
  let x1 = a, x2 = (a + b) / 2, x3 = b, f1 = f(x1), f2 = f(x2), f3 = f(x3), nf = 3, k = 0, konv = false;
  const hist: Vec = [], evalHist: Vec = [];
  while (k < 200) {
    k++;
    const pemb = (x2 - x1) * (f2 - f3) - (x2 - x3) * (f2 - f1);
    if (pemb === 0) break;
    const x4 = x2 - (0.5 * ((x2 - x1) ** 2 * (f2 - f3) - (x2 - x3) ** 2 * (f2 - f1))) / pemb;
    const f4 = f(x4); nf++;
    hist.push(x4); evalHist.push(nf);
    const sel = Math.abs(x4 - x3);
    x1 = x2; f1 = f2; x2 = x3; f2 = f3; x3 = x4; f3 = f4;
    if (!isFinite(x4)) break;
    if (sel < tol) { konv = true; break; }
  }
  return { x: x3, iter: k, nf, nd1: 0, nd2: 0, konvergen: konv, hist, evalHist };
}

export function biseksi(g: F, a: number, b: number, tol: number): Hasil {
  let ga = g(a); g(b); let nd = 2, k = 0; const hist: Vec = [], evalHist: Vec = [];
  while (b - a >= tol && k < 1000) {
    k++;
    const m = (a + b) / 2, gm = g(m); nd++;
    if (ga * gm <= 0) b = m; else { a = m; ga = gm; }
    hist.push((a + b) / 2); evalHist.push(nd);
  }
  return { x: (a + b) / 2, iter: k, nf: 0, nd1: nd, nd2: 0, konvergen: b - a < tol, hist, evalHist };
}

export function regulaFalsi(g: F, a: number, b: number, tol: number): Hasil {
  let ga = g(a), gb = g(b), nd = 2, k = 0, xl = Infinity, xr = a, konv = false;
  const hist: Vec = [], evalHist: Vec = [];
  while (k < 1000) {
    k++;
    xr = b - (gb * (a - b)) / (ga - gb);
    const gr = g(xr); nd++;
    if (ga * gr < 0) { b = xr; gb = gr; } else { a = xr; ga = gr; }
    hist.push(xr); evalHist.push(nd);
    if (Math.abs(xr - xl) < tol) { konv = true; break; }
    xl = xr;
  }
  return { x: xr, iter: k, nf: 0, nd1: nd, nd2: 0, konvergen: konv, hist, evalHist };
}

export function titikTetap(g: F, x0: number, alfa: number, tol: number, maxit = 1000): Hasil {
  let x = x0, nd = 0, k = 0, konv = false; const hist: Vec = [], evalHist: Vec = [];
  while (k < maxit) {
    k++;
    const xb = x + alfa * g(x); nd++;
    hist.push(xb); evalHist.push(nd);
    if (!isFinite(xb) || Math.abs(xb) > 1e6) { x = xb; break; }
    if (Math.abs(xb - x) < tol) { x = xb; konv = true; break; }
    x = xb;
  }
  return { x, iter: k, nf: 0, nd1: nd, nd2: 0, konvergen: konv, hist, evalHist };
}

export function newtonRaphson(g: F, dg: F, x0: number, tol: number, maxit = 100): Hasil {
  let x = x0, nd = 0, k = 0, konv = false; const hist: Vec = [], evalHist: Vec = [];
  while (k < maxit) {
    k++;
    const gx = g(x), dgx = dg(x); nd++;
    if (dgx === 0) break;
    const xb = x - gx / dgx;
    hist.push(xb); evalHist.push(2 * nd);
    if (!isFinite(xb) || Math.abs(xb) > 1e6) { x = xb; break; }
    if (Math.abs(xb - x) < tol) { x = xb; konv = true; break; }
    x = xb;
  }
  return { x, iter: k, nf: 0, nd1: nd, nd2: nd, konvergen: konv, hist, evalHist };
}

export function secant(g: F, x0: number, x1: number, tol: number, maxit = 100): Hasil {
  let g0 = g(x0), g1 = g(x1), nd = 2, k = 0, konv = false; const hist: Vec = [], evalHist: Vec = [];
  while (k < maxit) {
    k++;
    if (g1 === g0) break;
    const x2 = x1 - (g1 * (x1 - x0)) / (g1 - g0);
    hist.push(x2);
    if (!isFinite(x2) || Math.abs(x2) > 1e6) { x1 = x2; evalHist.push(nd); break; }
    const g2 = g(x2); nd++; evalHist.push(nd);
    if (Math.abs(x2 - x1) < tol) { x1 = x2; konv = true; break; }
    x0 = x1; g0 = g1; x1 = x2; g1 = g2;
  }
  return { x: x1, iter: k, nf: 0, nd1: nd, nd2: 0, konvergen: konv, hist, evalHist };
}

export function gridSearch(f: F, a: number, b: number, tol: number): Hasil {
  // titik a, a+tol, ... dibentuk dengan perkalian indeks (bukan penjumlahan berulang)
  const n = Math.floor((b - a) / tol + 1e-9) + 1;
  let best = -Infinity, xb = a, cnt = 0;
  for (let i = 0; i < n; i++) { const x = a + i * tol; const v = f(x); cnt++; if (v > best) { best = v; xb = x; } }
  if (a + (n - 1) * tol < b) { const v = f(b); cnt++; if (v > best) { best = v; xb = b; } }
  return { x: xb, iter: 1, nf: cnt, nd1: 0, nd2: 0, konvergen: true, hist: [xb], evalHist: [cnt] };
}

export interface BarisMetode { kode: string; nama: string; butuh: string; h: Hasil; galat: number; ms: number; }

export function semuaMetode(M: ModelPoli, a: number, b: number, tol: number): BarisMetode[] {
  const dp = polyder(M.pu), d2p = polyder(dp);
  const f = M.f, g = (x: number) => polyval(dp, x - M.xbar), dg = (x: number) => polyval(d2p, x - M.xbar);
  const xref = acuanPuncak(M, a, b).x;
  const x0 = (a + b) / 2, alfa = 1 / Math.abs(dg(x0));
  const daftar: [string, string, string, () => Hasil][] = [
    ["B1", "Golden Section", "f", () => goldenSectionMax(f, a, b, tol).hasil],
    ["B2", "fminbnd (Brent, port Octave)", "f", () => fminbndOctave((x) => -f(x), a, b, tol)],
    ["B3", "Fibonacci Search", "f", () => fibonacciSearch(f, a, b, tol)],
    ["B4", "Ternary Search", "f", () => ternarySearch(f, a, b, tol)],
    ["B5", "Parabolik Berurutan", "f", () => parabolikBerurutan(f, a, b, tol)],
    ["B6", "Biseksi f'=0", "f'", () => biseksi(g, a, b, tol)],
    ["B7", "Regula Falsi f'=0", "f'", () => regulaFalsi(g, a, b, tol)],
    ["B8", "Titik Tetap x+αf'", "f'", () => titikTetap(g, x0, alfa, tol)],
    ["B9", "Newton-Raphson f'=0", "f', f''", () => newtonRaphson(g, dg, x0, tol)],
    ["B10", "Secant f'=0", "f'", () => secant(g, a, b, tol)],
    ["B11", "Grid Search", "f", () => gridSearch(f, a, b, tol)],
  ];
  return daftar.map(([kode, nama, butuh, run]) => {
    if (kode === "B11" && (b - a) / tol > 5e6) {
      // lebih dari 5 juta evaluasi: tidak dijalankan agar browser tidak macet
      const h: Hasil = { x: NaN, iter: 0, nf: NaN, nd1: 0, nd2: 0, konvergen: false, hist: [], evalHist: [] };
      return { kode, nama, butuh, h, galat: NaN, ms: NaN };
    }
    const h = run();
    const ms = waktuPerPanggilan(run, 5);
    return { kode, nama, butuh, h, galat: Math.abs(h.x - xref), ms };
  });
}

export function waktuPerPanggilan(fn: () => unknown, minMs = 20, maksUlang = 2000): number {
  // resolusi performance.now() di browser dibulatkan (~0,1 ms), jadi fungsi cepat
  // diulang sampai total >= minMs lalu dibagi jumlah ulangan
  let n = 0;
  const t0 = performance.now();
  let t = t0;
  do { fn(); n++; t = performance.now(); } while (t - t0 < minMs && n < maksUlang);
  return (t - t0) / n;
}

export function acuanPuncak(M: ModelPoli, a: number, b: number) {
  // akar f'(x)=0 di [a,b] dengan f''<0 dicari teliti (biseksi pada tiap
  // perubahan tanda f' di grid halus), dibandingkan dengan nilai ujung
  const dp = polyder(M.pu), d2p = polyder(dp);
  const g = (x: number) => polyval(dp, x - M.xbar);
  const kand = [a, b];
  const N = 2000;
  for (let i = 0; i < N; i++) {
    let lo = a + ((b - a) * i) / N, hi = a + ((b - a) * (i + 1)) / N;
    if (g(lo) === 0) kand.push(lo);
    if (g(lo) * g(hi) < 0) {
      for (let j = 0; j < 200 && hi - lo > 1e-13; j++) { const m = (lo + hi) / 2; if (g(lo) * g(m) <= 0) hi = m; else lo = m; }
      const r = (lo + hi) / 2;
      if (polyval(d2p, r - M.xbar) < 0) kand.push(r);
    }
  }
  let best = kand[0];
  for (const k of kand) if (M.f(k) > M.f(best)) best = k;
  return { x: best, f: M.f(best) };
}

// -------------------------------------------------- format Indonesia
export const fmt = (v: number, d = 4) =>
  Number.isFinite(v) ? v.toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d }) : "—";
