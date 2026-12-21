// Ujian RLS Fasa 0 (IPD task 0.7). Semua paparan guna textContent.
import { SUPABASE_URL, SUPABASE_ANON_KEY, EMAIL_DOMAIN } from '../config.js';

const $ = (id) => document.getElementById(id);
const senarai = $('hasil');
const ringkasan = $('ringkasan');
let bilLulus = 0, bilGagal = 0;

function mula(tajuk) {
  senarai.replaceChildren();
  bilLulus = 0; bilGagal = 0;
  ringkasan.textContent = tajuk;
  ringkasan.className = 'lembut';
}
function catat(lulus, teks, butiran = '') {
  const li = document.createElement('li');
  const tag = document.createElement('span');
  tag.className = lulus ? 'lulus' : 'gagal';
  tag.textContent = lulus ? 'LULUS ' : 'GAGAL ';
  li.append(tag, document.createTextNode(teks));
  if (butiran) {
    const b = document.createElement('div');
    b.className = 'lembut';
    b.textContent = butiran;
    li.append(b);
  }
  senarai.append(li);
  lulus ? bilLulus++ : bilGagal++;
}
function info(teks) {
  const li = document.createElement('li');
  li.className = 'lembut';
  li.textContent = teks;
  senarai.append(li);
}
function tamat() {
  ringkasan.textContent = bilGagal === 0
    ? `Semua ${bilLulus} ujian lulus.`
    : `${bilGagal} ujian GAGAL daripada ${bilLulus + bilGagal}. Hantar tangkapan skrin kepada pembangun.`;
  ringkasan.className = bilGagal === 0 ? 'lulus' : 'gagal';
}

function sediaKlien() {
  if (!window.supabase?.createClient) {
    mula('Library Supabase gagal dimuat. Semak sambungan internet atau sekatan rangkaian sekolah ke cdn.jsdelivr.net.');
    ringkasan.className = 'gagal';
    return null;
  }
  if (SUPABASE_URL.includes('GANTI') || SUPABASE_ANON_KEY.includes('GANTI')) {
    mula('config.js belum diisi dengan URL dan anon key projek Supabase.');
    ringkasan.className = 'gagal';
    return null;
  }
  return window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

const TABLE_PELAJAR = ['sesi_main', 'kemajuan_fakta', 'statistik_pelajar', 'lencana_pelajar'];
const SEMUA_TABLE = ['profiles', 'kelas', ...TABLE_PELAJAR, 'sesi_kumpulan', 'log_audit'];

// Tolak (ralat) atau 0 baris kedua-duanya bermaksud tiada data bocor.
async function bacaTanpaBocor(db, table) {
  const { data, error } = await db.from(table).select('*').limit(50);
  return { bil: error ? 0 : data.length, ditolak: !!error };
}

async function ujiAnon() {
  const db = sediaKlien(); if (!db) return;
  mula('Menguji tanpa log masuk...');
  for (const t of SEMUA_TABLE) {
    const r = await bacaTanpaBocor(db, t);
    catat(r.bil === 0, `Tanpa log masuk, baca ${t}: ${r.ditolak ? 'ditolak server' : r.bil + ' baris'}`);
  }
  const { error } = await db.rpc('peranan_saya');
  catat(!!error, 'Tanpa log masuk, panggil fungsi peranan_saya: ' + (error ? 'ditolak' : 'dibenarkan'));
  tamat();
}

async function ujiLogMasuk(ev) {
  ev.preventDefault();
  const db = sediaKlien(); if (!db) return;
  const nama = $('username').value.trim().toLowerCase();
  const email = nama.includes('@') ? nama : `${nama}@${EMAIL_DOMAIN}`;
  mula('Log masuk...');
  const { data: log, error: eLog } = await db.auth.signInWithPassword({ email, password: $('katalaluan').value });
  $('katalaluan').value = '';
  if (eLog) { catat(false, 'Log masuk gagal. Semak username dan kata laluan.', eLog.message); tamat(); return; }
  const uid = log.user.id;
  catat(true, `Log masuk berjaya sebagai ${email}`);

  const { data: diri } = await db.from('profiles').select('role, username, kelas_id, kebenaran_penjaga').eq('id', uid).maybeSingle();
  if (!diri) { catat(false, 'Baris profiles untuk akaun ini tiada. Jalankan admin-pertama.sql atau seed-ujian.sql.'); tamat(); return; }
  info(`Role: ${diri.role}`);

  if (diri.role === 'admin') await ujiAdmin(db);
  else if (diri.role === 'guru') await ujiGuru(db, uid);
  else await ujiPelajar(db, uid, diri);

  await db.auth.signOut();
  info('Sesi ujian sudah dilog keluar.');
  tamat();
}

async function ujiPelajar(db, uid, diri) {
  const { data: prof, error } = await db.from('profiles').select('id');
  catat(!error && prof.every((p) => p.id === uid), `profiles: nampak ${prof?.length ?? 0} baris, semuanya milik sendiri`);
  for (const t of TABLE_PELAJAR) {
    const { data, error: e } = await db.from(t).select('user_id');
    if (e) { catat(false, `${t}: ralat membaca`, e.message); continue; }
    const asing = data.filter((r) => r.user_id !== uid).length;
    catat(asing === 0, `${t}: ${data.length} baris milik sendiri, ${asing} baris milik orang lain`);
  }
  for (const t of ['log_audit', 'sesi_kumpulan']) {
    const r = await bacaTanpaBocor(db, t);
    catat(r.bil === 0, `${t}: ${r.ditolak ? 'ditolak server' : r.bil + ' baris'} (sepatutnya tiada)`);
  }
  // Cubaan tulis terus: semuanya mesti ditolak
  const ins = await db.from('sesi_main').insert({ user_id: uid, permainan: 'siapa_aku', skop: 't4', jumlah_soalan: 1, betul: 1, tempoh_saat: 10, xp: 9999 });
  catat(!!ins.error, 'Cuba tambah sesi_main sendiri dengan XP palsu: ' + (ins.error ? 'ditolak' : 'BERJAYA (bahaya)'));
  await db.from('profiles').update({ role: 'admin' }).eq('id', uid);
  const { data: semula } = await db.from('profiles').select('role').eq('id', uid).single();
  catat(semula?.role === 'pelajar', `Cuba tukar role sendiri ke admin: role kini ${semula?.role}`);
  const up = await db.from('statistik_pelajar').update({ jumlah_xp: 99999 }).eq('user_id', uid).select();
  catat(!!up.error || up.data.length === 0, 'Cuba ubah XP sendiri: ' + (up.error || up.data.length === 0 ? 'ditolak' : 'BERJAYA (bahaya)'));
  const kl = await db.from('kelas').insert({ nama: 'Cubaan', tingkatan: 4, tahun: 2026 });
  catat(!!kl.error, 'Cuba cipta kelas: ' + (kl.error ? 'ditolak' : 'BERJAYA (bahaya)'));
  const fn = await db.functions.invoke('admin-import-pengguna', { body: { role: 'pelajar', baris: [] } });
  catat(!!fn.error, 'Cuba panggil function admin-import-pengguna: ' + (fn.error ? 'ditolak' : 'BERJAYA (bahaya)'));
  // Ujian 1.8: pelajar tanpa kebenaran penjaga tidak boleh simpan sesi
  if (!diri.kebenaran_penjaga) {
    const ss = await db.rpc('simpan_sesi', { p_permainan: 'siapa_aku', p_skop: 't4', p_jumlah: 5, p_betul: 5, p_tempoh: 60, p_keputusan: [] });
    catat(!!ss.error, 'Tanpa kebenaran penjaga, panggil simpan_sesi terus: ' + (ss.error ? 'ditolak server' : 'BERJAYA (bahaya)'));
  } else {
    info('Akaun ini sudah ada kebenaran penjaga, jadi ujian simpan_sesi tanpa kebenaran dilangkau.');
  }
}

async function ujiGuru(db, uid) {
  const { data: kelas } = await db.from('kelas').select('id, nama, guru_id');
  const kelasSaya = new Set((kelas ?? []).filter((k) => k.guru_id === uid).map((k) => k.id));
  catat((kelas ?? []).every((k) => kelasSaya.has(k.id)), `kelas: nampak ${kelas?.length ?? 0}, semuanya kelas sendiri`);
  const { data: prof } = await db.from('profiles').select('id, kelas_id');
  const asing = (prof ?? []).filter((p) => p.id !== uid && !kelasSaya.has(p.kelas_id)).length;
  catat(asing === 0, `profiles: nampak ${prof?.length ?? 0}, ${asing} daripada kelas lain`);
  const { data: sesi } = await db.from('sesi_main').select('user_id');
  const idKelas = new Set((prof ?? []).map((p) => p.id));
  catat((sesi ?? []).every((r) => idKelas.has(r.user_id)), `sesi_main: ${sesi?.length ?? 0} baris, semuanya pelajar kelas sendiri`);
  const r = await bacaTanpaBocor(db, 'log_audit');
  catat(r.bil === 0, `log_audit: ${r.ditolak ? 'ditolak server' : r.bil + ' baris'} (sepatutnya tiada)`);
  const kl = await db.from('kelas').insert({ nama: 'Cubaan', tingkatan: 4, tahun: 2026 });
  catat(!!kl.error, 'Cuba cipta kelas: ' + (kl.error ? 'ditolak' : 'BERJAYA (bahaya)'));
  const fn = await db.functions.invoke('admin-import-pengguna', { body: { role: 'guru', baris: [{ username: 'guru.palsu', nama_penuh: 'X', kelas: '' }] } });
  catat(!!fn.error, 'Cuba cipta akaun guru: ' + (fn.error ? 'ditolak' : 'BERJAYA (bahaya)'));
}

async function ujiAdmin(db) {
  const { count: bilProfil } = await db.from('profiles').select('*', { count: 'exact', head: true });
  const { count: bilSesi } = await db.from('sesi_main').select('*', { count: 'exact', head: true });
  const { count: bilAudit, error: eAudit } = await db.from('log_audit').select('*', { count: 'exact', head: true });
  catat((bilProfil ?? 0) >= 1, `Admin nampak ${bilProfil ?? 0} profil (semua akaun)`);
  info(`Admin nampak ${bilSesi ?? 0} sesi_main daripada semua pelajar (2 jika data ujian sudah dimasukkan).`);
  catat(!eAudit, `Admin boleh baca log_audit (${bilAudit ?? 0} baris)`);
}

$('btnAnon').addEventListener('click', ujiAnon);
$('borang').addEventListener('submit', ujiLogMasuk);
$('btnKeluar').addEventListener('click', async () => {
  const db = sediaKlien(); if (db) await db.auth.signOut();
  mula('Sudah log keluar.');
});
