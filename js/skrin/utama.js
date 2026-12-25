// S-04 Laman Utama Pelajar (F-09 asas): XP, level, streak, butang Main.
// Misi harian Ulang Kaji (F-08) ditambah dalam Fasa 4.
import { db, logKeluar } from '../db.js';
import { h, ikon, sibuk } from '../ui.js';
import { bacaTertunda, cubaHantarSemula } from '../sesi.js';
import { statusUjian, LABEL_UJIAN } from '../ujian.js';

export const XP_SETIAP_LEVEL = 200; // BSD 7.1: level = 1 + floor(jumlah_xp / 200)

/** Kotak sekatan untuk pelajar tanpa kebenaran penjaga (AFD Journey log masuk pertama). */
export function blokBelumAktif() {
  return h('section', { class: 'kad amaran', role: 'alert' },
    h('h2', {}, ikon('lock', 22), ' Akaun belum diaktifkan'),
    h('p', {}, 'Sila jumpa guru. Akaun anda akan diaktifkan selepas sekolah menerima borang kebenaran ibu bapa atau penjaga.'),
    h('div', { class: 'baris-butang' },
      h('a', { href: '#/privasi', class: 'butang sekunder' }, 'Notis Privasi'),
      h('button', { type: 'button', class: 'sekunder', onclick: logKeluar }, 'Log keluar')));
}

/** Kad statistik XP, level (dengan bar ke level seterusnya) dan streak. */
export function kadStatistik(stat) {
  const xp = stat?.jumlah_xp ?? 0;
  const level = stat?.level ?? 1;
  const dalamLevel = xp % XP_SETIAP_LEVEL;
  return h('section', { class: 'kad' },
    h('div', { class: 'statistik' },
      h('div', {}, h('span', { class: 'nombor' }, xp), h('span', {}, 'XP')),
      h('div', {}, h('span', { class: 'nombor' }, level), h('span', {}, 'Level')),
      h('div', {}, h('span', { class: 'streak' }, ikon('flame', 26, 'Streak'), h('span', { class: 'nombor emas' }, stat?.streak_semasa ?? 0)), h('span', {}, 'hari berturut'))),
    h('div', { class: 'bar-level', role: 'progressbar', 'aria-label': 'XP ke level seterusnya',
      'aria-valuemin': '0', 'aria-valuemax': String(XP_SETIAP_LEVEL), 'aria-valuenow': String(dalamLevel) },
    h('span', { style: `width:${(dalamLevel / XP_SETIAP_LEVEL) * 100}%` })),
    h('p', { class: 'lembut tengah' }, `${XP_SETIAP_LEVEL - dalamLevel} XP lagi ke Level ${level + 1}`));
}

export async function paparUtama(bekas, { profil }) {
  bekas.append(h('h1', {}, `Assalamualaikum, ${profil.nama_paparan}`));
  if (!profil.kebenaran_penjaga) { bekas.append(blokBelumAktif()); return; }

  // Keputusan sesi yang belum sempat dihantar (rangkaian terputus sebelum ini)
  const tertunda = bacaTertunda(profil.id);
  if (tertunda) {
    const butang = h('button', { type: 'button' }, ikon('rotate-ccw', 18), 'Cuba Lagi');
    const kad = h('section', { class: 'kad amaran' },
      h('h2', {}, ikon('wifi-off', 22), ' Keputusan belum dihantar'),
      h('p', {}, `Sesi ${tertunda.ringkasan.betul} / ${tertunda.ringkasan.jumlah} betul belum disimpan kerana sambungan terputus.`),
      butang);
    butang.addEventListener('click', async () => {
      await sibuk(butang, () => cubaHantarSemula(profil.id), 'Menghantar...');
      location.hash = '#/main/keputusan';
    });
    bekas.append(kad);
  }

  // F-15: ujian dibuka dan belum dijawab: wajib dijawab dahulu
  const status = await statusUjian(profil, { segar: true });
  const tertundaUjian = status?.find((x) => x.dibuka && !x.sudah_jawab);
  if (tertundaUjian) {
    const nama = LABEL_UJIAN[tertundaUjian.jenis];
    bekas.append(h('section', { class: 'kad sorotan' },
      h('h2', {}, ikon('list-checks', 24), ` Jawab ${nama} dahulu`),
      h('p', {}, tertundaUjian.jenis === 'pra'
        ? 'Guru telah membuka Ujian Pra. Jawab sebelum mula bermain supaya guru tahu tahap permulaan kelas.'
        : 'Guru telah membuka Ujian Pasca. Jawab untuk melihat kemajuan anda.'),
      h('p', { class: 'lembut' }, 'Kad Tokoh dan Main dibuka semula selepas anda menghantar ujian.'),
      h('a', { href: `#/ujian?jenis=${tertundaUjian.jenis}`, class: 'butang penuh besar' }, ikon('chevron-right', 22), `Mula ${nama}`)));
  }

  const { data: stat } = await db.from('statistik_pelajar')
    .select('jumlah_xp, level, streak_semasa, jumlah_sesi').eq('user_id', profil.id).maybeSingle();
  bekas.append(kadStatistik(stat));

  if (tertundaUjian) return;
  const baru = !stat?.jumlah_sesi;
  bekas.append(
    h('section', { class: 'kad' },
      h('h2', {}, baru ? 'Mari mula sesi pertama' : 'Jom ulang kaji'),
      h('p', {}, baru
        ? 'Baca Kad Tokoh dahulu, atau terus cuba Siapa Aku? dan Padan Fakta. Setiap sesi hanya beberapa minit.'
        : `Anda sudah selesai ${stat.jumlah_sesi} sesi. Main sekali hari ini untuk kekalkan streak.`),
      h('a', { href: '#/main', class: 'butang penuh besar' }, ikon('zap', 22), 'Main'),
      h('a', { href: '#/tokoh', class: 'butang sekunder penuh' }, ikon('layers', 20), 'Kad Tokoh')));
}
