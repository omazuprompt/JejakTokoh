// Titik mula aplikasi: router hash (#/...) dan penjaga laluan.
// Penjaga laluan di sini untuk UX sahaja. Kawalan sebenar ialah RLS dan RPC di server.
import { db, keadaan, muatProfil, logKeluar, lamanUtamaUntuk } from './db.js';
import { h, ikon } from './ui.js';
import { paparLogMasuk } from './skrin/log-masuk.js';
import { paparTukarKataLaluan } from './skrin/tukar-kata-laluan.js';
import { paparPrivasi } from './skrin/privasi.js';
import { paparUtama } from './skrin/utama.js';
import { paparProfil } from './skrin/profil.js';
import { paparDashboardGuru } from './skrin/dashboard-guru.js';
import { paparUrusPelajar } from './skrin/urus-pelajar.js';
import { paparUrusGuruKelas } from './skrin/urus-guru-kelas.js';
import { paparAkanDatang } from './skrin/akan-datang.js';
import { paparKadTokoh, paparButiranTokoh } from './skrin/kad-tokoh.js';
import { paparPilihPermainan } from './skrin/pilih-permainan.js';
import { paparPermainan } from './skrin/permainan.js';
import { paparKeputusan } from './skrin/keputusan.js';
import { paparUjian } from './skrin/ujian.js';
import { paparUrusUjian } from './skrin/urus-ujian.js';
import { ujianTertunda } from './ujian.js';

const SEMUA = ['admin', 'guru', 'pelajar'];
const GURU = ['admin', 'guru'];

const LALUAN = {
  'log-masuk':         { awam: true, papar: paparLogMasuk, tajuk: 'Log Masuk' },
  'privasi':           { awam: true, papar: paparPrivasi, tajuk: 'Notis Privasi' },
  'tukar-kata-laluan': { peranan: SEMUA, papar: paparTukarKataLaluan, tajuk: 'Tukar Kata Laluan' },
  'utama':             { peranan: ['pelajar'], papar: paparUtama, tajuk: 'Utama' },
  'profil':            { peranan: SEMUA, papar: paparProfil, tajuk: 'Profil' },
  'akan-datang':       { peranan: SEMUA, papar: paparAkanDatang, tajuk: 'Akan Datang' },
  'tokoh':             { peranan: SEMUA, papar: paparKadTokoh, tajuk: 'Kad Tokoh' },
  'tokoh/butiran':     { peranan: SEMUA, papar: paparButiranTokoh, tajuk: 'Butiran Tokoh' },
  'main':              { peranan: ['pelajar'], papar: paparPilihPermainan, tajuk: 'Main' },
  'main/sesi':         { peranan: ['pelajar'], papar: paparPermainan, tajuk: 'Permainan', fokus: true },
  'main/keputusan':    { peranan: ['pelajar'], papar: paparKeputusan, tajuk: 'Keputusan' },
  'ujian':             { peranan: ['pelajar'], papar: paparUjian, tajuk: 'Ujian', fokus: true },
  'guru/ujian':        { peranan: GURU, papar: paparUrusUjian, tajuk: 'Urus Ujian' },
  'guru':              { peranan: GURU, papar: paparDashboardGuru, tajuk: 'Dashboard' },
  'guru/pelajar':      { peranan: GURU, papar: paparUrusPelajar, tajuk: 'Urus Pelajar' },
  'admin/guru-kelas':  { peranan: ['admin'], papar: paparUrusGuruKelas, tajuk: 'Urus Guru & Kelas' },
};

function bacaHash() {
  const [laluan, query = ''] = location.hash.replace(/^#\/?/, '').split('?');
  return { laluan: laluan || '', param: new URLSearchParams(query) };
}

let kiraanNavigasi = 0;

async function navigasi() {
  const nombor = ++kiraanNavigasi;
  const { laluan, param } = bacaHash();
  const def = LALUAN[laluan];
  const akar = document.getElementById('app');

  let profil = keadaan.profil;
  if (!def?.awam || laluan === 'log-masuk') {
    try { profil = await muatProfil(); } catch (e) { console.error(e); profil = null; }
  }
  if (nombor !== kiraanNavigasi) return; // pengguna sudah tekan pautan lain

  // Penjaga laluan
  if (!def) { location.hash = profil ? lamanUtamaUntuk(profil) : '#/log-masuk'; return; }
  if (!def.awam) {
    if (!profil || !profil.aktif) { if (profil) await logKeluar(); location.hash = '#/log-masuk'; return; }
    if (profil.wajib_tukar_kata_laluan && laluan !== 'tukar-kata-laluan') { location.hash = '#/tukar-kata-laluan'; return; }
    if (!def.peranan.includes(profil.role)) { location.hash = lamanUtamaUntuk(profil); return; }
  }
  if (laluan === 'log-masuk' && profil?.aktif) { location.hash = lamanUtamaUntuk(profil); return; }
  // F-15: semasa Ujian Pra/Pasca dibuka dan belum dijawab, Kad Tokoh dan Main disekat (integriti kajian, UX sahaja)
  if (profil?.role === 'pelajar' && /^(main|tokoh)/.test(laluan) && await ujianTertunda(profil)) {
    if (nombor === kiraanNavigasi) location.hash = '#/utama';
    return;
  }
  if (nombor !== kiraanNavigasi) return;

  document.title = `${def.tajuk} - Jejak Tokoh`;
  const kandungan = h('main', { id: 'kandungan', class: profil && !def.awam && profil.role !== 'pelajar' ? 'bekas lebar' : (def.fokus ? 'bekas fokus' : 'bekas'), tabindex: '-1' });
  akar.replaceChildren(...binaKerangka(profil, laluan, def), kandungan);
  try {
    await def.papar(kandungan, { param, profil });
  } catch (e) {
    console.error(e);
    kandungan.replaceChildren(h('div', { class: 'kad' }, h('p', {}, 'Ralat berlaku semasa memuatkan halaman. Cuba muat semula.')));
  }
  kandungan.focus({ preventScroll: true });
}

function pautan(href, label, namaIkon, aktif) {
  return h('a', { href, class: aktif ? 'aktif' : '', 'aria-current': aktif ? 'page' : null }, ikon(namaIkon, 22), h('span', {}, label));
}

function binaKerangka(profil, laluan, def) {
  // Skrin permainan: tiada menu supaya pelajar tidak tertekan keluar tanpa sengaja
  if (def.awam || !profil || laluan === 'tukar-kata-laluan' || def.fokus) {
    return [h('header', { class: 'kepala' }, h('div', { class: 'jenama' }, ikon('compass', 24), 'Jejak Tokoh'))];
  }
  if (profil.role === 'pelajar') {
    const dd = (apa) => `#/akan-datang?apa=${encodeURIComponent(apa)}`;
    return [
      h('header', { class: 'kepala' }, h('div', { class: 'jenama' }, ikon('compass', 24), 'Jejak Tokoh')),
      h('nav', { class: 'nav-bawah', 'aria-label': 'Menu utama' },
        pautan('#/utama', 'Utama', 'house', laluan === 'utama'),
        pautan('#/tokoh', 'Kad Tokoh', 'layers', laluan.startsWith('tokoh')),
        pautan('#/main', 'Main', 'zap', laluan.startsWith('main')),
        pautan(dd('Papan Markah'), 'Markah', 'trophy', false),
        pautan('#/profil', 'Profil', 'user', laluan === 'profil')),
    ];
  }
  return [h('header', { class: 'kepala kepala-guru' },
    h('div', { class: 'jenama' }, ikon('compass', 24), 'Jejak Tokoh'),
    h('nav', { class: 'nav-atas', 'aria-label': 'Menu guru' },
      pautan('#/guru', 'Dashboard', 'house', laluan === 'guru'),
      pautan('#/guru/pelajar', 'Urus Pelajar', 'users', laluan === 'guru/pelajar'),
      pautan('#/guru/ujian', 'Ujian', 'list-checks', laluan === 'guru/ujian'),
      pautan('#/tokoh', 'Kad Tokoh', 'layers', laluan.startsWith('tokoh')),
      profil.role === 'admin' ? pautan('#/admin/guru-kelas', 'Guru & Kelas', 'settings', laluan === 'admin/guru-kelas') : null,
      pautan('#/profil', 'Profil', 'user', laluan === 'profil'),
      h('button', { type: 'button', class: 'sekunder kecil', onclick: logKeluar }, ikon('log-out', 18), 'Log keluar')))];
}

window.addEventListener('hashchange', navigasi);
db.auth.onAuthStateChange((peristiwa) => {
  if (peristiwa === 'SIGNED_OUT') { keadaan.profil = null; if (!bacaHash().laluan.match(/^(log-masuk|privasi)$/)) location.hash = '#/log-masuk'; }
});
navigasi();
