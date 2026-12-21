// Sambungan Supabase dan keadaan sesi pengguna.
import { SUPABASE_URL, SUPABASE_ANON_KEY, EMAIL_DOMAIN } from '../config.js';

if (!window.supabase?.createClient) {
  throw new Error('Library Supabase gagal dimuat.');
}
export const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
});

export const keadaan = { profil: null };

export function emailDaripadaUsername(username) {
  const u = username.trim().toLowerCase();
  return u.includes('@') ? u : `${u}@${EMAIL_DOMAIN}`;
}

/** Muat profil pengguna semasa (termasuk nama kelas). null jika tiada sesi. */
export async function muatProfil() {
  const { data: { session } } = await db.auth.getSession();
  if (!session) { keadaan.profil = null; return null; }
  const { data, error } = await db.from('profiles')
    .select('id, username, nama_penuh, nama_paparan, role, kelas_id, kebenaran_penjaga, wajib_tukar_kata_laluan, aktif, kelas:kelas!profiles_kelas_id_fkey(nama, tahun)')
    .eq('id', session.user.id)
    .maybeSingle();
  if (error) throw error;
  keadaan.profil = data;
  return data;
}

export function lamanUtamaUntuk(profil) {
  return profil?.role === 'pelajar' ? '#/utama' : '#/guru';
}

export async function logKeluar() {
  try { await db.auth.signOut(); } catch { /* sesi mungkin sudah tamat */ }
  keadaan.profil = null;
  location.hash = '#/log-masuk';
}

/** Panggil Edge Function. Pulang data, atau lempar Error dengan mesej mesra + butiran. */
export async function panggilFunction(nama, body) {
  const { data, error } = await db.functions.invoke(nama, { body });
  if (!error) return data;
  let butiran = null;
  try { butiran = await error.context?.json(); } catch { /* bukan JSON */ }
  const e = new Error(butiran?.ralat ?? (error.name === 'FunctionsFetchError' ? 'Sambungan terputus. Cuba lagi.' : 'Ralat pelayan. Cuba lagi sebentar.'));
  e.butiran = butiran;
  throw e;
}

/** Mesej ralat generik untuk paparan (butiran teknikal ke console sahaja). */
export function mesejRalat(error) {
  console.error(error);
  if (!navigator.onLine || /fetch|network/i.test(error?.message ?? '')) return 'Sambungan terputus. Cuba lagi.';
  if (error?.code === '42501' || error?.status === 403) return 'Tiada kebenaran.';
  return error?.message && error.butiran !== undefined ? error.message : 'Ralat berlaku. Cuba lagi.';
}
