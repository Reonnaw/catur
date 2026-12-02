import { polyfitNormal } from "./numerik";
import { xP, yP, xM, yM } from "./data";
// fungsi final: polinomial orde 5 (dipilih lewat LOOCV di Octave)
export const MODEL_PUTRI = polyfitNormal(xP, yP, 5);
export const MODEL_PUTRA = polyfitNormal(xM, yM, 5);
