// S-18 Urus Guru & Kelas (F-02), admin sahaja.
import { db, panggilFunction, mesejRalat } from '../db.js';
import { h, toast, sahkan, paparKataLaluan, sibuk, medan, setRalat } from '../ui.js';

export async function paparUrusGuruKelas(bekas) {
  bekas.append(h('h1', {}, 'Urus Guru & Kelas'));
  const kawasanKelas = h('section', { class: 'kad' });
  const kawasanGuru = h('section', { class: 'kad' });
  bekas.append(kawasanKelas, kawasanGuru);

  async function muat() {
    const [rKelas, rGuru, rPelajar] = await Promise.all([
      db.from('kelas').select('id, nama, tingkatan, tahun, guru_id').order('tahun', { ascending: false }).order('nama'),
      db.from('profiles').select('id, username, nama_penuh, wajib_tukar_kata_laluan').eq('role', 'guru').order('username'),
      db.from('profiles').select('kelas_id').eq('role', 'pelajar'),
    ]);
    const ralat = rKelas.error || rGuru.error || rPelajar.error;
    if (ralat) { kawasanKelas.replaceChildren(h('p', {}, mesejRalat(ralat))); return; }
    paparKelas(kawasanKelas, rKelas.data, rGuru.data, rPelajar.data, muat);
    paparGuru(kawasanGuru, rGuru.data, rKelas.data, muat);
  }
  await muat();
}

function paparKelas(kawasan, kelas, guru, pelajar, muat) {
  const tahunIni = Number(new Date().toLocaleDateString('en-GB', { timeZone: 'Asia/Kuala_Lumpur', year: 'numeric' }));
  const nama = h('input', { id: 'kelas-nama', maxlength: 40, placeholder: 'contoh: 4 Amanah', required: true });
  const tingkatan = h('select', { id: 'kelas-tingkatan' }, h('option', { value: '4' }, 'Tingkatan 4'), h('option', { value: '5' }, 'Tingkatan 5'));
  const tahun = h('input', { id: 'kelas-tahun', type: 'number', min: 2024, max: 2100, value: tahunIni, required: true });
  const btn = h('button', { type: 'submit' }, 'Cipta kelas');

  const borang = h('form', { class: 'borang-sebaris', novalidate: true, onsubmit: async (e) => {
    e.preventDefault();
    const n = nama.value.trim().replace(/\s+/g, ' ');
    setRalat(nama, '');
    if (!n || n.length > 40) { setRalat(nama, 'Nama kelas 1 hingga 40 aksara.'); return; }
    await sibuk(btn, async () => {
      const { error } = await db.from('kelas').insert({ nama: n, tingkatan: Number(tingkatan.value), tahun: Number(tahun.value) });
      if (error) { setRalat(nama, error.code === '23505' ? 'Kelas dengan nama dan tahun ini sudah wujud.' : mesejRalat(error)); return; }
      toast(`Kelas ${n} dicipta.`);
      await muat();
    }, 'Menyimpan...');
  } }, medan('Nama kelas', nama), medan('Tingkatan', tingkatan), medan('Tahun', tahun), btn);

  const kira = (id) => pelajar.filter((p) => p.kelas_id === id).length;
  const baris = kelas.map((k) => {
    const pilihGuru = h('select', { 'aria-label': `Guru untuk ${k.nama}`, onchange: async () => {
      const { error } = await db.from('kelas').update({ guru_id: pilihGuru.value || null }).eq('id', k.id);
      if (error) { toast(mesejRalat(error), 'ralat'); await muat(); return; }
      toast(`Guru ${k.nama} dikemas kini.`);
    } },
      h('option', { value: '' }, '- tiada guru -'),
      guru.map((g) => h('option', { value: g.id, selected: g.id === k.guru_id }, `${g.nama_penuh} (${g.username})`)));
    return h('tr', {},
      h('td', {}, h('a', { href: `#/guru/pelajar?kelas=${k.id}` }, k.nama)),
      h('td', {}, `T${k.tingkatan}`), h('td', {}, k.tahun), h('td', {}, kira(k.id)),
      h('td', {}, pilihGuru),
      h('td', {}, h('button', { type: 'button', class: 'bahaya kecil', onclick: async (e) => {
        const n = kira(k.id);
        const ok = await sahkan('Padam kelas', n
          ? `Kelas ${k.nama} ada ${n} pelajar. Akaun mereka TIDAK dipadam, tetapi mereka tidak lagi berada dalam mana-mana kelas. Teruskan?`
          : `Padam kelas ${k.nama} (${k.tahun})?`, { label: 'Padam', bahaya: true });
        if (!ok) return;
        await sibuk(e.currentTarget, async () => {
          const { error } = await db.from('kelas').delete().eq('id', k.id);
          if (error) toast(mesejRalat(error), 'ralat'); else toast(`Kelas ${k.nama} dipadam.`);
          await muat();
        }, '...');
      } }, 'Padam')));
  });

  kawasan.replaceChildren(
    h('h2', {}, 'Kelas'), borang,
    kelas.length ? h('div', { class: 'skrol-jadual' }, h('table', { class: 'jadual' },
      h('thead', {}, h('tr', {}, ...['Kelas', 'Tingkatan', 'Tahun', 'Pelajar', 'Guru', ''].map((t) => h('th', {}, t)))),
      h('tbody', {}, baris))) : h('p', { class: 'lembut' }, 'Belum ada kelas.'));
}

function paparGuru(kawasan, guru, kelas, muat) {
  const username = h('input', { id: 'guru-username', autocapitalize: 'none', maxlength: 30, placeholder: 'contoh: cikgu.aminah', required: true });
  const nama = h('input', { id: 'guru-nama', maxlength: 100, required: true });
  const btn = h('button', { type: 'submit' }, 'Cipta akaun guru');

  const borang = h('form', { class: 'borang-sebaris', novalidate: true, onsubmit: async (e) => {
    e.preventDefault();
    setRalat(username, ''); setRalat(nama, '');
    const u = username.value.trim().toLowerCase();
    const n = nama.value.trim().replace(/\s+/g, ' ');
    if (!/^[a-z0-9._-]{3,30}$/.test(u)) { setRalat(username, '3 hingga 30 aksara: huruf kecil, nombor, titik, sengkang.'); return; }
    if (!n) { setRalat(nama, 'Wajib diisi.'); return; }
    try {
      const r = await sibuk(btn, () => panggilFunction('admin-import-pengguna', { role: 'guru', baris: [{ username: u, nama_penuh: n, kelas: '' }] }), 'Mencipta...');
      if (r.sedia_ada.length) { setRalat(username, 'Username ini sudah digunakan.'); return; }
      if (r.gagal.length) { toast(r.gagal[0].sebab, 'ralat'); return; }
      username.value = ''; nama.value = '';
      paparKataLaluan(r.dicipta[0].username, r.dicipta[0].kata_laluan);
      await muat();
    } catch (err) {
      setRalat(username, err.butiran?.baris_ralat?.[0]?.sebab ?? mesejRalat(err));
    }
  } }, medan('Username guru', username), medan('Nama penuh', nama), btn);

  const kelasGuru = (id) => kelas.filter((k) => k.guru_id === id).map((k) => k.nama).join(', ') || '-';
  const baris = guru.map((g) => h('tr', {},
    h('td', {}, h('strong', {}, g.username)), h('td', {}, g.nama_penuh), h('td', {}, kelasGuru(g.id)),
    h('td', {}, g.wajib_tukar_kata_laluan ? 'Belum log masuk' : 'Aktif'),
    h('td', { class: 'tindakan' },
      h('button', { type: 'button', class: 'sekunder kecil', onclick: async (e) => {
        if (!await sahkan('Reset kata laluan', `Jana kata laluan sementara baharu untuk ${g.username}?`, { label: 'Reset' })) return;
        try {
          const r = await sibuk(e.currentTarget, () => panggilFunction('admin-reset-kata-laluan', { username: g.username }), '...');
          paparKataLaluan(r.username, r.kata_laluan);
          await muat();
        } catch (err) { toast(mesejRalat(err), 'ralat'); }
      } }, 'Reset kata laluan'),
      h('button', { type: 'button', class: 'bahaya kecil', onclick: async (e) => {
        if (!await sahkan('Padam akaun guru', `Padam akaun ${g.username}? Kelas yang dijaga akan tiada guru sehingga anda tugaskan guru lain.`, { label: 'Padam', bahaya: true })) return;
        try {
          await sibuk(e.currentTarget, () => panggilFunction('admin-padam-akaun', { username: g.username }), '...');
          toast(`Akaun ${g.username} dipadam.`);
          await muat();
        } catch (err) { toast(mesejRalat(err), 'ralat'); }
      } }, 'Padam'))));

  kawasan.replaceChildren(
    h('h2', {}, 'Guru'), borang,
    guru.length ? h('div', { class: 'skrol-jadual' }, h('table', { class: 'jadual' },
      h('thead', {}, h('tr', {}, ...['Username', 'Nama', 'Kelas', 'Status', 'Tindakan'].map((t) => h('th', {}, t)))),
      h('tbody', {}, baris))) : h('p', { class: 'lembut' }, 'Belum ada guru.'));
}
