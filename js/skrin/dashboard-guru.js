// S-12 Dashboard Guru (pintu masuk guru dan admin)
import { db } from '../db.js';
import { h, ikon } from '../ui.js';

function kadMenu(href, namaIkon, tajuk, ket, siap = true) {
  return h(siap ? 'a' : 'div', { href: siap ? href : null, class: `kad kad-menu${siap ? '' : ' pudar'}`, 'aria-disabled': siap ? null : 'true' },
    ikon(namaIkon, 32), h('h2', {}, tajuk), h('p', {}, siap ? ket : 'Akan dibuka dalam fasa seterusnya.'));
}

export async function paparDashboardGuru(bekas, { profil }) {
  bekas.append(
    h('h1', {}, `Assalamualaikum, ${profil.nama_paparan}`),
    h('div', { class: 'grid-menu' },
      kadMenu('#/guru/pelajar', 'users', 'Urus Pelajar', 'Import senarai, tanda kebenaran, reset kata laluan.'),
      profil.role === 'admin' ? kadMenu('#/admin/guru-kelas', 'settings', 'Urus Guru & Kelas', 'Cipta kelas dan akaun guru.') : null,
      kadMenu('#/guru/ujian', 'list-checks', 'Ujian Pra dan Pasca', 'Buka atau tutup ujian untuk kelas anda.'),
      kadMenu('', 'trophy', 'Mod Kumpulan', '', false),
      kadMenu('', 'chart-column', 'Laporan Kelas', '', false),
      kadMenu('#/tokoh', 'layers', 'Kad Tokoh', 'Fakta 7 tokoh untuk diguna semasa mengajar.')));

  // Ringkasan kelas (RLS: guru nampak kelas sendiri, admin nampak semua)
  const [{ data: kelas, error }, { data: pelajar }] = await Promise.all([
    db.from('kelas').select('id, nama, tingkatan, tahun').order('tahun', { ascending: false }).order('nama'),
    db.from('profiles').select('kelas_id, kebenaran_penjaga').eq('role', 'pelajar'),
  ]);
  const seksyen = h('section', { class: 'kad' }, h('h2', {}, profil.role === 'admin' ? 'Semua kelas' : 'Kelas saya'));
  if (error) seksyen.append(h('p', {}, 'Kelas tidak dapat dimuatkan.'));
  else if (!kelas.length) seksyen.append(h('p', { class: 'lembut' }, profil.role === 'admin'
    ? 'Belum ada kelas. Cipta di Urus Guru & Kelas.' : 'Belum ada kelas ditugaskan kepada anda. Hubungi pentadbir.'));
  else {
    const kira = (id, syarat = () => true) => (pelajar ?? []).filter((p) => p.kelas_id === id && syarat(p)).length;
    seksyen.append(h('table', { class: 'jadual' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Kelas'), h('th', {}, 'Tahun'), h('th', {}, 'Pelajar'), h('th', {}, 'Diaktifkan'))),
      h('tbody', {}, kelas.map((k) => h('tr', {},
        h('td', {}, h('a', { href: `#/guru/pelajar?kelas=${k.id}` }, k.nama)),
        h('td', {}, k.tahun),
        h('td', {}, kira(k.id)),
        h('td', {}, kira(k.id, (p) => p.kebenaran_penjaga)))))));
  }
  bekas.append(seksyen);
}
