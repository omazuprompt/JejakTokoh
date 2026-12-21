// S-11 Profil (F-01, F-13). Lencana ditambah dalam Fasa 4.
import { logKeluar } from '../db.js';
import { h, ikon, lencanaStatus } from '../ui.js';

export function paparProfil(bekas, { profil }) {
  const baris = (label, nilai) => [h('dt', {}, label), h('dd', {}, nilai)];
  const peranan = { admin: 'Pentadbir', guru: 'Guru', pelajar: 'Pelajar' }[profil.role];
  bekas.append(
    h('h1', {}, 'Profil'),
    h('section', { class: 'kad' },
      h('dl', { class: 'senarai-data' },
        baris('Username', profil.username),
        baris('Nama penuh', profil.nama_penuh),
        baris('Nama paparan', profil.nama_paparan),
        baris('Peranan', peranan),
        profil.role === 'pelajar' ? baris('Kelas', profil.kelas?.nama ?? '-') : null,
        profil.role === 'pelajar' ? baris('Status', profil.kebenaran_penjaga
          ? lencanaStatus('Aktif', 'ok') : lencanaStatus('Belum diaktifkan', 'amaran')) : null),
      h('p', { class: 'lembut' }, 'Untuk membetulkan maklumat, hubungi guru kelas atau pentadbir.')),
    h('div', { class: 'baris-butang' },
      h('a', { href: '#/tukar-kata-laluan', class: 'butang' }, ikon('key-round', 18), ' Tukar kata laluan'),
      h('button', { type: 'button', class: 'sekunder', onclick: logKeluar }, ikon('log-out', 18), ' Log keluar')),
    h('p', {}, h('a', { href: '#/privasi' }, 'Notis Privasi')));
}
