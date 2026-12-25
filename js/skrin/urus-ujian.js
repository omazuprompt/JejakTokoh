// S-20 Urus Ujian (F-15): guru buka atau tutup Ujian Pra dan Pasca bagi kelas sendiri.
// RLS: guru nampak kelas dan pelajar sendiri sahaja; buka_ujian menyemak semula di server.
import { db, mesejRalat } from '../db.js';
import { h, ikon, sahkan, toast, sibuk } from '../ui.js';
import { LABEL_UJIAN } from '../ujian.js';

const fmt = (t) => (t ? new Date(t).toLocaleString('ms-MY', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-');

export async function paparUrusUjian(bekas) {
  bekas.append(
    h('h1', {}, 'Urus Ujian Pra dan Pasca'),
    h('section', { class: 'kad prosa' },
      h('p', {}, 'Ujian Pra dijawab SEBELUM pelajar mula menggunakan Jejak Tokoh. Ujian Pasca dijawab selepas 4 hingga 6 minggu. Soalan sama untuk kedua-dua ujian.'),
      h('ul', {},
        h('li', {}, 'Buka ujian semasa kelas dan awasi pelajar menjawab.'),
        h('li', {}, 'Semasa ujian dibuka, pelajar yang belum menjawab tidak boleh membuka Kad Tokoh atau Main.'),
        h('li', {}, 'Tutup ujian selepas semua pelajar hadir selesai. Pelajar yang tidak hadir boleh menjawab apabila ujian dibuka semula.'))));
  const kawasan = h('div');
  bekas.append(kawasan);
  await muat(kawasan);
}

async function muat(kawasan) {
  const [k, u, p, r] = await Promise.all([
    db.from('kelas').select('id, nama, tingkatan, tahun').order('tahun', { ascending: false }).order('nama'),
    db.from('ujian_kelas').select('kelas_id, jenis, dibuka, dibuka_pada, ditutup_pada'),
    db.from('profiles').select('id, kelas_id').eq('role', 'pelajar').eq('aktif', true).eq('kebenaran_penjaga', true),
    db.from('ujian_keputusan').select('user_id, jenis'),
  ]);
  const ralat = k.error || u.error || p.error || r.error;
  if (ralat) { kawasan.replaceChildren(h('p', { class: 'kotak-ralat' }, mesejRalat(ralat))); return; }
  if (!k.data.length) { kawasan.replaceChildren(h('section', { class: 'kad' }, h('p', { class: 'lembut' }, 'Belum ada kelas ditugaskan kepada anda.'))); return; }

  const kelasPelajar = new Map(p.data.map((x) => [x.id, x.kelas_id]));
  kawasan.replaceChildren(...k.data.map((kelas) => {
    const pelajar = p.data.filter((x) => x.kelas_id === kelas.id).length;
    const baris = ['pra', 'pasca'].map((jenis) => {
      const st = u.data.find((x) => x.kelas_id === kelas.id && x.jenis === jenis);
      const siap = r.data.filter((x) => x.jenis === jenis && kelasPelajar.get(x.user_id) === kelas.id).length;
      const dibuka = !!st?.dibuka;
      const butang = h('button', { type: 'button', class: dibuka ? 'bahaya kecil' : 'kecil' }, ikon(dibuka ? 'lock' : 'key-round', 16), dibuka ? 'Tutup' : 'Buka');
      butang.addEventListener('click', async () => {
        let mesej = dibuka
          ? `Tutup ${LABEL_UJIAN[jenis]} untuk ${kelas.nama}? ${siap} daripada ${pelajar} pelajar sudah menjawab.`
          : `Buka ${LABEL_UJIAN[jenis]} untuk ${kelas.nama}? Pelajar yang belum menjawab akan disekat daripada Kad Tokoh dan Main sehingga selesai.`;
        if (!dibuka && jenis === 'pasca') {
          const pra = u.data.find((x) => x.kelas_id === kelas.id && x.jenis === 'pra');
          if (!pra?.dibuka_pada) mesej += ' AMARAN: Ujian Pra belum pernah dibuka untuk kelas ini.';
          else if (pra.dibuka) mesej += ' AMARAN: Ujian Pra masih dibuka.';
        }
        if (!await sahkan(dibuka ? 'Tutup ujian?' : 'Buka ujian?', mesej, { label: dibuka ? 'Tutup' : 'Buka', bahaya: dibuka })) return;
        await sibuk(butang, async () => {
          const { error } = await db.rpc('buka_ujian', { p_kelas: kelas.id, p_jenis: jenis, p_buka: !dibuka });
          if (error) { toast(mesejRalat(error), 'ralat'); return; }
          toast(`${LABEL_UJIAN[jenis]} ${dibuka ? 'ditutup' : 'dibuka'} untuk ${kelas.nama}.`);
          await muat(kawasan);
        }, dibuka ? 'Menutup...' : 'Membuka...');
      });
      return h('li', { class: 'baris-ujian' },
        h('div', {},
          h('strong', {}, LABEL_UJIAN[jenis]), ' ',
          h('span', { class: `badge ${dibuka ? 'badge-ok' : 'badge-info'}` }, dibuka ? 'Dibuka' : (st?.dibuka_pada ? 'Ditutup' : 'Belum dibuka')),
          h('div', { class: 'lembut masa-ujian' }, `Sudah jawab: ${siap} / ${pelajar}`,
            st?.dibuka_pada ? ` · ${dibuka ? 'Dibuka' : 'Ditutup'} ${dibuka ? fmt(st.dibuka_pada) : fmt(st.ditutup_pada)}` : '')),
        butang);
    });
    return h('section', { class: 'kad' },
      h('h2', {}, `${kelas.nama} (T${kelas.tingkatan}, ${kelas.tahun})`),
      h('ul', { class: 'senarai-ujian' }, baris),
      h('p', { class: 'lembut' }, `Pelajar diaktifkan: ${pelajar}. Hanya pelajar dengan kebenaran penjaga boleh menjawab.`));
  }));
}
