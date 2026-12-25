// F-15 Ujian Pra/Pasca: bantuan kongsi (status, set soalan, simpanan tempatan).
import { db } from './db.js';

export const LABEL_UJIAN = { pra: 'Ujian Pra', pasca: 'Ujian Pasca' };

let cache = { uid: null, masa: 0, status: null };

/** Status ujian kelas pelajar: [{jenis, dibuka, sudah_jawab}]. Cache 60 saat. null jika gagal. */
export async function statusUjian(profil, { segar = false } = {}) {
  if (!profil || profil.role !== 'pelajar' || !profil.kebenaran_penjaga) return [];
  if (!segar && cache.uid === profil.id && Date.now() - cache.masa < 60_000) return cache.status;
  const { data, error } = await db.rpc('status_ujian');
  if (error) { console.error(error); return null; }
  cache = { uid: profil.id, masa: Date.now(), status: data ?? [] };
  return cache.status;
}
export function lupakanStatusUjian() { cache = { uid: null, masa: 0, status: null }; }

/** Ujian yang dibuka tetapi belum dijawab (yang pertama), atau null. */
export async function ujianTertunda(profil) {
  const s = await statusUjian(profil);
  return s?.find((x) => x.dibuka && !x.sudah_jawab) ?? null;
}

let setCache = null;
/** Set soalan untuk tingkatan kelas pelajar ('t4' atau 't5'). */
export async function muatSetUjian(profil) {
  if (!setCache) {
    const r = await fetch('data/ujian.json', { cache: 'no-cache' });
    if (!r.ok) throw new Error('Set ujian tidak dapat dimuatkan.');
    setCache = await r.json();
  }
  const { data: kelas, error } = await db.from('kelas').select('tingkatan').eq('id', profil.kelas_id).maybeSingle();
  if (error || !kelas) throw new Error('Kelas tidak dijumpai.');
  const kod = kelas.tingkatan === 4 ? 't4' : 't5';
  return { kod, item: setCache.set[kod] ?? [] };
}

// Jawapan disimpan dalam peranti supaya tidak hilang jika halaman dimuat semula atau rangkaian terputus.
const kunci = (uid, jenis) => `jejaktokoh.ujian.${uid}.${jenis}`;
export function bacaDraf(uid, jenis) {
  try { return JSON.parse(localStorage.getItem(kunci(uid, jenis))); } catch { return null; }
}
export function simpanDraf(uid, jenis, draf) {
  try { localStorage.setItem(kunci(uid, jenis), JSON.stringify(draf)); } catch { /* storan penuh: teruskan */ }
}
export function buangDraf(uid, jenis) {
  try { localStorage.removeItem(kunci(uid, jenis)); } catch { /* abaikan */ }
}
