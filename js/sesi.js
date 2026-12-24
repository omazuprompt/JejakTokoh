// Hantar keputusan sesi ke RPC simpan_sesi (BSD 7.1) dan simpan sementara jika rangkaian gagal (AFD 6).
// Simpanan sementara tiada data peribadi: hanya ringkasan permainan dan fakta_id.
import { db } from './db.js';

/** Keputusan sesi terakhir untuk S-09 (dalam memori sahaja). */
export const keadaanSesi = { terakhir: null };

const kunci = (uid) => `jejaktokoh.tertunda.${uid}`;

export function bacaTertunda(uid) {
  try { return JSON.parse(localStorage.getItem(kunci(uid)) ?? 'null'); } catch { return null; }
}
function simpanTertunda(uid, rekod) {
  try { localStorage.setItem(kunci(uid), JSON.stringify(rekod)); } catch { /* storan penuh atau disekat */ }
}
export function buangTertunda(uid) {
  try { localStorage.removeItem(kunci(uid)); } catch { /* abaikan */ }
}

/** Panggil RPC. Pulang { ok, hasil } atau { ok:false, bolehCubaLagi, mesej }. */
async function panggil(payload) {
  let res;
  try { res = await db.rpc('simpan_sesi', payload); } catch (e) { res = { error: e }; }
  if (!res.error) return { ok: true, hasil: res.data };
  const e = res.error;
  console.error('simpan_sesi', e);
  if (e.code === '42501') {
    return { ok: false, bolehCubaLagi: false, mesej: /belum diaktifkan/i.test(e.message ?? '') ? 'Akaun belum diaktifkan. Sila jumpa guru.' : 'Tiada kebenaran.' };
  }
  if (e.code === '22023') {
    return { ok: false, bolehCubaLagi: false, mesej: /pantas/i.test(e.message ?? '')
      ? 'Sesi ini terlalu pantas, jadi keputusan tidak disimpan. Jawab dengan teliti dan cuba lagi.'
      : 'Keputusan sesi tidak sah dan tidak disimpan.' };
  }
  return { ok: false, bolehCubaLagi: true, mesej: 'Sambungan terputus. Cuba lagi.' };
}

/**
 * Hantar sesi yang baru tamat. Jika gagal rangkaian, simpan sementara untuk satu cubaan semula.
 * ringkasan: { permainan, skop, jumlah, betul, mata, salah:[{soalan, jawapan}] } untuk paparan S-09.
 */
export async function hantarSesi(uid, payload, ringkasan) {
  const r = await panggil(payload);
  const rekod = { payload, ringkasan, masa: Date.now() };
  if (!r.ok && r.bolehCubaLagi) simpanTertunda(uid, rekod);
  keadaanSesi.terakhir = { ...rekod, ...r };
  return keadaanSesi.terakhir;
}

/** Satu cubaan semula sahaja (AFD 6): rekod dibuang sebelum dihantar. */
export async function cubaHantarSemula(uid) {
  const rekod = bacaTertunda(uid);
  if (!rekod) return null;
  buangTertunda(uid);
  const r = await panggil(rekod.payload);
  keadaanSesi.terakhir = {
    ...rekod, ...r,
    bolehCubaLagi: false,
    mesej: r.ok ? null : (r.bolehCubaLagi ? 'Keputusan masih tidak dapat dihantar dan telah dibuang. Main semula apabila sambungan pulih.' : r.mesej),
  };
  return keadaanSesi.terakhir;
}
