// Edge Function: admin-import-pengguna (BSD seksyen 4)
// Cipta akaun pelajar (admin atau guru kelas) atau guru (admin sahaja).
// Input:  { role: 'pelajar' | 'guru', baris: [{ username, nama_penuh, kelas }] }  maksimum 50 baris
// Output: { dicipta: [{ username, nama_penuh, kelas, kata_laluan }], sedia_ada: [username], gagal: [{ username, sebab }] }
// Kata laluan sementara hanya dipulangkan SEKALI dan tidak disimpan di mana-mana.

import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2.120.1';

// ---------- Tetapan (mesti sama dengan config.js) ----------
const EMAIL_DOMAIN = 'pelajar.jejaktokoh.invalid';
const ASAL_DIBENARKAN = ['https://omazuprompt.github.io', 'http://localhost:8000', 'http://127.0.0.1:8000'];
const MAKS_BARIS = 50;

// ---------- Bantuan bersama (salinan sama dalam ketiga-tiga function) ----------
function corsHeaders(req: Request): Record<string, string> {
  const asal = req.headers.get('Origin') ?? '';
  return {
    'Access-Control-Allow-Origin': ASAL_DIBENARKAN.includes(asal) ? asal : ASAL_DIBENARKAN[0],
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
  };
}
function balas(req: Request, status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(req), 'Content-Type': 'application/json; charset=utf-8' },
  });
}
type Pemanggil = { id: string; role: 'admin' | 'guru' | 'pelajar'; username: string };
async function sahkanPemanggil(req: Request, db: SupabaseClient): Promise<Pemanggil | null> {
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '');
  if (!token) { console.warn('sahkanPemanggil: tiada token Authorization'); return null; }
  const { data, error } = await db.auth.getUser(token);
  if (error || !data?.user) {
    console.warn('sahkanPemanggil: token ditolak oleh Auth', error?.status, error?.message);
    return null;
  }
  // Role dibaca daripada table profiles, bukan metadata JWT
  const { data: p, error: eProfil } = await db.from('profiles').select('id, role, username, aktif').eq('id', data.user.id).maybeSingle();
  if (eProfil) { console.error('sahkanPemanggil: gagal baca profiles', eProfil.code, eProfil.message); return null; }
  if (!p || !p.aktif || (p.role !== 'admin' && p.role !== 'guru')) {
    console.warn('sahkanPemanggil: bukan admin/guru aktif', data.user.id, p?.role ?? 'tiada profil');
    return null;
  }
  return { id: p.id, role: p.role, username: p.username };
}
// Kunci rahsia: utamakan kunci jenis baharu (sb_secret_...), kemudian kunci lama service_role.
function kunciRahsia(): string | undefined {
  const baru = Deno.env.get('SUPABASE_SECRET_KEYS');
  if (baru) {
    if (baru.startsWith('sb_secret_')) return baru;
    try {
      const obj = JSON.parse(baru);
      if (typeof obj === 'string') return obj;
      const nilai = obj?.default ?? Object.values(obj ?? {}).find((v) => typeof v === 'string');
      if (typeof nilai === 'string' && nilai) return nilai;
    } catch { /* format tidak dikenali, cuba kunci lama */ }
  }
  return Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || undefined;
}
function klienAdmin(): SupabaseClient {
  const url = Deno.env.get('SUPABASE_URL');
  const kunci = kunciRahsia();
  if (!url || !kunci) throw new Error('SUPABASE_URL atau kunci rahsia (SUPABASE_SECRET_KEYS / SUPABASE_SERVICE_ROLE_KEY) tiada dalam env function');
  return createClient(url, kunci, { auth: { persistSession: false, autoRefreshToken: false } });
}
async function audit(db: SupabaseClient, actor: string, tindakan: string, sasaran: string) {
  const { error } = await db.from('log_audit').insert({ actor_id: actor, tindakan, sasaran: sasaran.slice(0, 500) });
  if (error) console.error('audit gagal', error);
}
function janaKataLaluan(panjang = 12): string {
  // Tiada huruf yang mengelirukan (0/O, 1/l/I)
  const aksara = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  const rawak = new Uint32Array(panjang);
  crypto.getRandomValues(rawak);
  return Array.from(rawak, (n) => aksara[n % aksara.length]).join('');
}
// ---------- Tamat bantuan bersama ----------

const REGEX_USERNAME = /^[a-z0-9._-]{3,30}$/;
const REGEX_IC = /\d{6}-?\d{2}-?\d{4}/; // jangan benarkan nombor IC masuk sistem (PDPA)

type Baris = { username: string; nama_penuh: string; kelas: string };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders(req) });
  if (req.method !== 'POST') return balas(req, 405, { ralat: 'Kaedah tidak dibenarkan.' });

  try {
    const db = klienAdmin();
    const pemanggil = await sahkanPemanggil(req, db);
    if (!pemanggil) return balas(req, 403, { ralat: 'Tiada kebenaran.' });

    let input: { role?: unknown; baris?: unknown };
    try { input = await req.json(); } catch { return balas(req, 400, { ralat: 'Input tidak sah.' }); }

    const role = input.role === 'guru' ? 'guru' : input.role === 'pelajar' ? 'pelajar' : null;
    if (!role) return balas(req, 400, { ralat: 'Input tidak sah.' });
    if (role === 'guru' && pemanggil.role !== 'admin') return balas(req, 403, { ralat: 'Tiada kebenaran.' });
    if (!Array.isArray(input.baris) || input.baris.length === 0 || input.baris.length > MAKS_BARIS) {
      return balas(req, 400, { ralat: `Hantar 1 hingga ${MAKS_BARIS} baris setiap kali.` });
    }

    // 1. Validasi semua baris. Jika ada satu ralat, tiada akaun dicipta.
    const baris: Baris[] = [];
    const ralatBaris: { baris: number; sebab: string }[] = [];
    const dilihat = new Set<string>();
    (input.baris as Record<string, unknown>[]).forEach((b, i) => {
      const username = String(b?.username ?? '').trim().toLowerCase();
      const nama_penuh = String(b?.nama_penuh ?? '').trim().replace(/\s+/g, ' ');
      const kelas = String(b?.kelas ?? '').trim().replace(/\s+/g, ' ');
      const sebab: string[] = [];
      if (!REGEX_USERNAME.test(username)) sebab.push('username mesti 3 hingga 30 aksara: huruf kecil, nombor, titik, sengkang');
      if (nama_penuh.length < 1 || nama_penuh.length > 100) sebab.push('nama_penuh mesti 1 hingga 100 aksara');
      if (REGEX_IC.test(username) || REGEX_IC.test(nama_penuh)) sebab.push('nampak seperti nombor IC, tidak dibenarkan');
      if (role === 'pelajar' && !kelas) sebab.push('kelas kosong');
      if (dilihat.has(username)) sebab.push('username berulang dalam fail');
      dilihat.add(username);
      if (sebab.length) ralatBaris.push({ baris: i + 1, sebab: sebab.join('; ') });
      baris.push({ username, nama_penuh, kelas });
    });

    // 2. Padankan nama kelas kepada id (tahun terkini jika nama sama)
    const petaKelas = new Map<string, string>();
    if (role === 'pelajar') {
      const namaKelas = [...new Set(baris.map((b) => b.kelas).filter(Boolean))];
      if (namaKelas.length === 0) return balas(req, 400, { ralat: 'Ada baris tidak sah. Tiada akaun dicipta.', baris_ralat: ralatBaris });
      let q = db.from('kelas').select('id, nama, tahun, guru_id').in('nama', namaKelas).order('tahun', { ascending: true });
      if (pemanggil.role === 'guru') q = q.eq('guru_id', pemanggil.id);
      const { data: kelas, error } = await q;
      if (error) throw error;
      for (const k of kelas ?? []) petaKelas.set(k.nama, k.id); // tahun terkini menang
      baris.forEach((b, i) => {
        if (b.kelas && !petaKelas.has(b.kelas)) {
          ralatBaris.push({ baris: i + 1, sebab: pemanggil.role === 'guru' ? `kelas "${b.kelas}" bukan kelas anda` : `kelas "${b.kelas}" tiada` });
        }
      });
    }
    if (ralatBaris.length) {
      ralatBaris.sort((a, b) => a.baris - b.baris);
      return balas(req, 400, { ralat: 'Ada baris tidak sah. Tiada akaun dicipta.', baris_ralat: ralatBaris });
    }

    // 3. Username sedia ada dilapor, bukan dicipta semula (idempotent)
    const { data: wujud, error: eWujud } = await db.from('profiles').select('username').in('username', baris.map((b) => b.username));
    if (eWujud) throw eWujud;
    const sedia_ada = new Set((wujud ?? []).map((w) => w.username));

    // 4. Cipta akaun satu demi satu
    const dicipta: (Baris & { kata_laluan: string })[] = [];
    const gagal: { username: string; sebab: string }[] = [];
    for (const b of baris) {
      if (sedia_ada.has(b.username)) continue;
      const kata_laluan = janaKataLaluan();
      const { data: baru, error: eAuth } = await db.auth.admin.createUser({
        email: `${b.username}@${EMAIL_DOMAIN}`,
        password: kata_laluan,
        email_confirm: true,
      });
      if (eAuth || !baru?.user) {
        console.error('createUser gagal', b.username, eAuth);
        gagal.push({ username: b.username, sebab: 'Akaun log masuk tidak dapat dicipta (mungkin sudah wujud tanpa profil).' });
        continue;
      }
      const nama_paparan = b.nama_penuh.split(' ')[0].slice(0, 20);
      const { error: eProfil } = await db.from('profiles').insert({
        id: baru.user.id,
        username: b.username,
        nama_penuh: b.nama_penuh,
        nama_paparan,
        role,
        kelas_id: role === 'pelajar' ? petaKelas.get(b.kelas) : null,
        wajib_tukar_kata_laluan: true,
        kebenaran_penjaga: false,
      });
      if (eProfil) {
        console.error('insert profiles gagal', b.username, eProfil);
        await db.auth.admin.deleteUser(baru.user.id); // undur supaya tiada akaun separuh
        gagal.push({ username: b.username, sebab: 'Profil tidak dapat disimpan.' });
        continue;
      }
      await db.from('statistik_pelajar').insert({ user_id: baru.user.id });
      dicipta.push({ ...b, kelas: role === 'pelajar' ? b.kelas : '', kata_laluan });
    }

    const kelasDisentuh = [...new Set(dicipta.map((d) => d.kelas).filter(Boolean))].join(', ');
    await audit(db, pemanggil.id, 'import',
      `${role}: ${dicipta.length} dicipta, ${sedia_ada.size} sedia ada, ${gagal.length} gagal${kelasDisentuh ? ` (${kelasDisentuh})` : ''}`);

    return balas(req, 200, { dicipta, sedia_ada: [...sedia_ada], gagal });
  } catch (e) {
    console.error('admin-import-pengguna', e);
    return balas(req, 500, { ralat: 'Ralat pelayan. Cuba lagi sebentar.' });
  }
});
