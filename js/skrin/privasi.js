// S-03 Notis Privasi (F-13). Kandungan daripada TRD seksyen 6. Boleh dibuka tanpa log masuk.
import { keadaan, lamanUtamaUntuk } from '../db.js';
import { h } from '../ui.js';

const SEKSYEN = [
  ['Data apa yang dikumpul', [
    'Username (ID pelajar), nama penuh, nama paparan (nama pendek untuk papan markah), kelas, dan status kebenaran ibu bapa atau penjaga.',
    'Keputusan permainan dan kemajuan ulang kaji (contoh: bilangan jawapan betul, XP, lencana).',
    'Apabila jawapan salah, tokoh yang anda pilih (contoh: memilih Imam Malik bagi karya Imam as-Syafie). Ini membantu guru mengetahui bahagian yang sering dikelirukan.',
    'Jawapan dan skor Ujian Pra dan Ujian Pasca, serta kemajuan Mod Teroka.',
    'Kami TIDAK mengumpul nombor kad pengenalan, nombor telefon, alamat atau gambar.',
  ]],
  ['Tujuan', [
    'Membantu pelajar mengulang kaji tokoh dalam mata pelajaran Pendidikan Islam SPM, dan membantu guru memantau prestasi kelas.',
    'Menilai keberkesanan Jejak Tokoh sebagai bahan bantu mengajar (perbandingan Ujian Pra dan Pasca). Hasil penilaian boleh dikongsi, contohnya dalam pertandingan inovasi atau laporan sekolah, dalam bentuk purata kelas atau tanpa nama sahaja. Nama dan username pelajar tidak didedahkan.',
    'Data tidak digunakan untuk tujuan lain, tidak dijual, dan XP serta skor ujian tidak digunakan untuk gred rasmi.',
  ]],
  ['Siapa boleh lihat data', [
    'Pelajar: data sendiri sahaja.',
    'Guru: pelajar dalam kelas yang diajar sahaja.',
    'Pentadbir sistem (guru utama): semua data, untuk tujuan pengurusan.',
    'Papan markah kelas hanya memaparkan nama paparan dan XP, dalam kelas sendiri sahaja.',
  ]],
  ['Kebenaran ibu bapa atau penjaga', [
    'Pelajar bawah 18 tahun hanya boleh bermain selepas sekolah menerima borang kebenaran ibu bapa atau penjaga, dan guru menandanya dalam sistem.',
  ]],
  ['Di mana data disimpan', [
    'Data disimpan di pelayan Supabase di Singapura (di luar Malaysia). Laman web dihoskan oleh GitHub Pages.',
    'Kata laluan disimpan dalam bentuk yang disulitkan (hash) dan tidak boleh dibaca oleh guru atau pentadbir.',
  ]],
  ['Tempoh simpanan', [
    'Akaun dan data pelajar dipadam dalam tempoh yang ditetapkan oleh sekolah selepas peperiksaan SPM, atau apabila pelajar keluar sekolah.',
    'Log tindakan pentadbir (tanpa kata laluan) disimpan selama 2 tahun.',
  ]],
  ['Hak anda', [
    'Anda boleh melihat data profil sendiri dalam skrin Profil.',
    'Untuk membetulkan atau memadam data, hubungi guru kelas atau pentadbir sistem.',
  ]],
  ['Jika berlaku kebocoran data', [
    'Pentadbir akan menukar semua kata laluan, memaklumkan pengetua dan pihak berkaitan secepat mungkin, dan merekodkan kejadian.',
  ]],
];

export function paparPrivasi(bekas) {
  const kembali = keadaan.profil ? lamanUtamaUntuk(keadaan.profil) : '#/log-masuk';
  bekas.append(
    h('article', { class: 'kad prosa' },
      h('h1', {}, 'Notis Privasi'),
      h('p', {}, 'Jejak Tokoh ialah bahan bantu mengajar untuk pelajar dan guru Pendidikan Islam MRSM Terendak. Notis ini menerangkan cara data anda digunakan.'),
      SEKSYEN.map(([tajuk, perenggan]) => [h('h2', {}, tajuk), h('ul', {}, perenggan.map((p) => h('li', {}, p)))]),
      h('p', { class: 'lembut' }, 'Versi 1.1, 24/12/2026.')),
    h('p', { class: 'tengah' }, h('a', { href: kembali }, 'Kembali')));
}
