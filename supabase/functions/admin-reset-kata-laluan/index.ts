// Edge Function: admin-reset-kata-laluan (BSD seksyen 4)
// Admin: reset guru atau pelajar. Guru: reset pelajar kelas sendiri sahaja.
// Input:  { username }
// Output: { username, kata_laluan }  (sekali sahaja, tidak disimpan)

import { createClient, type SupabaseClient } from 'npm:@supabase/supabase-js@2.120.1';

// ---------- Tetapan (mesti sama dengan config.js) ----------
const EMAIL_DOMAIN = 'pelajar.jejaktokoh.invalid';
const ASAL_DIBENARKAN = ['https://omazuprompt.github.io', 'http://localhost:8000', 'http://127.0.0.1:8000'];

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

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders(req) });
  if (req.method !== 'POST') return balas(req, 405, { ralat: 'Kaedah tidak dibenarkan.' });

  try {
    const db = klienAdmin();
    const pemanggil = await sahkanPemanggil(req, db);
    if (!pemanggil) return balas(req, 403, { ralat: 'Tiada kebenaran.' });

    let input: { username?: unknown };
    try { input = await req.json(); } catch { return balas(req, 400, { ralat: 'Input tidak sah.' }); }
    const username = String(input.username ?? '').trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,30}$/.test(username)) return balas(req, 400, { ralat: 'Input tidak sah.' });

    const { data: sasaran } = await db.from('profiles').select('id, role, username, kelas_id').eq('username', username).maybeSingle();
    if (!sasaran) return balas(req, 403, { ralat: 'Tiada kebenaran.' }); // mesej sama: tidak dedahkan kewujudan akaun

    let dibenarkan = false;
    if (pemanggil.role === 'admin') {
      dibenarkan = sasaran.role !== 'admin' && sasaran.id !== pemanggil.id;
    } else if (sasaran.role === 'pelajar' && sasaran.kelas_id) {
      const { data: k } = await db.from('kelas').select('id').eq('id', sasaran.kelas_id).eq('guru_id', pemanggil.id).maybeSingle();
      dibenarkan = !!k;
    }
    if (!dibenarkan) return balas(req, 403, { ralat: 'Tiada kebenaran.' });

    const kata_laluan = janaKataLaluan();
    const { error: eAuth } = await db.auth.admin.updateUserById(sasaran.id, { password: kata_laluan });
    if (eAuth) throw eAuth;
    const { error: eProfil } = await db.from('profiles').update({ wajib_tukar_kata_laluan: true }).eq('id', sasaran.id);
    if (eProfil) throw eProfil;

    await audit(db, pemanggil.id, 'reset_kata_laluan', sasaran.username);
    return balas(req, 200, { username: sasaran.username, kata_laluan });
  } catch (e) {
    console.error('admin-reset-kata-laluan', e);
    return balas(req, 500, { ralat: 'Ralat pelayan. Cuba lagi sebentar.' });
  }
});
