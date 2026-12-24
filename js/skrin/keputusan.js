// S-09 Keputusan Sesi: skor, XP, level, streak, lencana baharu, fakta yang salah (F-08, F-09 asas).
import { h, ikon, modal, sibuk } from '../ui.js';
import { keadaanSesi, cubaHantarSemula } from '../sesi.js';
import { PERMAINAN } from './pilih-permainan.js';
import { XP_SETIAP_LEVEL } from './utama.js';
import { LABEL_SKOP } from '../kandungan.js';
import { LENCANA } from '../lencana.js';

export function paparKeputusan(bekas, { profil }) {
  const s = keadaanSesi.terakhir;
  if (!s) { location.hash = '#/main'; return; }
  const { ringkasan: r } = s;
  const peratus = Math.round((r.betul / r.jumlah) * 100);

  bekas.append(
    h('h1', {}, ikon('trophy', 28), 'Sesi selesai'),
    h('section', { class: 'kad tengah' },
      h('p', { class: 'lembut' }, `${PERMAINAN[r.permainan]?.nama ?? ''} · ${LABEL_SKOP[r.skop]}`),
      h('p', { class: 'skor-besar' }, `${r.betul} / ${r.jumlah}`),
      h('p', {}, peratus === 100 ? 'Semua betul. Bagus, teruskan.' : peratus >= 60 ? 'Bagus, teruskan.' : 'Jom ulang semula fakta yang salah di bawah.'),
      r.mata !== null && r.mata !== undefined ? h('p', { class: 'lembut' }, `Mata permainan: ${r.mata}`) : null));

  const ruangStatus = h('div');
  bekas.append(ruangStatus);
  paparStatus(ruangStatus, s, profil);

  if (r.salah.length) {
    bekas.append(h('section', { class: 'kad' },
      h('h2', {}, 'Semak semula'),
      h('ul', { class: 'senarai-salah' }, r.salah.map((x) => h('li', {},
        h('span', {}, x.soalan), h('span', { class: 'jawapan-betul' }, ikon('chevron-right', 16), x.jawapan))))));
  }

  bekas.append(h('div', { class: 'senarai-butang' },
    h('a', { href: `#/main/sesi?jenis=${r.permainan}&skop=${r.skop}`, class: 'butang penuh' }, ikon('rotate-ccw', 20), 'Main lagi'),
    h('a', { href: `#/main?skop=${r.skop}`, class: 'butang sekunder penuh' }, ikon('zap', 20), 'Pilih permainan lain'),
    h('a', { href: '#/utama', class: 'butang sekunder penuh' }, ikon('house', 20), 'Laman Utama')));
}

function paparStatus(ruang, s, profil) {
  if (s.ok) {
    const x = s.hasil;
    const levelSebelum = 1 + Math.floor((x.jumlah_xp - x.xp_diperoleh) / XP_SETIAP_LEVEL);
    const jangkaan = s.payload.p_betul * 10 + 20 + (s.payload.p_betul === s.payload.p_jumlah ? 30 : 0);
    ruang.replaceChildren(h('section', { class: 'kad' },
      h('div', { class: 'statistik' },
        h('div', {}, h('span', { class: 'nombor emas' }, `+${x.xp_diperoleh}`), h('span', {}, 'XP')),
        h('div', {}, h('span', { class: 'nombor' }, x.level), h('span', {}, 'Level')),
        h('div', {}, h('span', { class: 'streak' }, ikon('flame', 26, 'Streak'), h('span', { class: 'nombor emas' }, x.streak_semasa)), h('span', {}, 'hari berturut'))),
      x.level > levelSebelum ? h('p', { class: 'naik-level tengah' }, ikon('star', 20), `Naik ke Level ${x.level}`) : null,
      x.xp_diperoleh < jangkaan ? h('p', { class: 'lembut tengah' }, 'Had XP harian (600) sudah dicapai. Sesi tetap direkod dan fakta tetap dikira untuk ulang kaji.') : null));
    if (x.lencana_baharu?.length) {
      ruang.append(kadLencana(x.lencana_baharu));
      if (!s.lencanaDipapar) { s.lencanaDipapar = true; popLencana(x.lencana_baharu); }
    }
    return;
  }

  const kotak = h('section', { class: 'kotak-ralat', role: 'alert' }, h('p', { class: 'mesej-ralat' }, s.mesej));
  if (s.bolehCubaLagi) {
    kotak.prepend(h('h2', { class: 'tajuk-kecil' }, ikon('wifi-off', 20), ' Keputusan belum disimpan'));
    const butang = h('button', { type: 'button' }, ikon('rotate-ccw', 18), 'Cuba Lagi');
    butang.addEventListener('click', async () => {
      const baru = await sibuk(butang, () => cubaHantarSemula(profil.id), 'Menghantar...');
      if (baru) paparStatus(ruang, baru, profil);
    });
    kotak.append(butang);
  }
  ruang.replaceChildren(kotak);
}

function bulatanLencana(kod) {
  const l = LENCANA[kod] ?? { nama: kod, ikon: 'award', syarat: '' };
  return h('div', { class: 'lencana' }, h('span', { class: 'bulatan-lencana' }, ikon(l.ikon, 28)),
    h('strong', {}, l.nama), h('span', { class: 'lembut' }, l.syarat));
}
function kadLencana(senarai) {
  return h('section', { class: 'kad' }, h('h2', {}, ikon('award', 22), ' Lencana baharu'),
    h('div', { class: 'grid-lencana' }, senarai.map(bulatanLencana)));
}
function popLencana(senarai) {
  const tutup = modal('Lencana baharu', h('div', { class: 'tengah' },
    h('div', { class: 'grid-lencana' }, senarai.map(bulatanLencana)),
    h('button', { type: 'button', class: 'penuh', onclick: () => tutup() }, 'Teruskan')));
}
