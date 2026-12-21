// S-14 Urus Pelajar (F-02, F-13): import CSV, tanda kebenaran, reset kata laluan, padam akaun.
import { db, panggilFunction, mesejRalat } from '../db.js';
import { h, ikon, toast, sahkan, modal, paparKataLaluan, sibuk, lencanaStatus } from '../ui.js';
import { bacaCsv, muatTurunCsv } from '../csv.js';

const REGEX_USERNAME = /^[a-z0-9._-]{3,30}$/;
const REGEX_IC = /\d{6}-?\d{2}-?\d{4}/;
const SAIZ_HALAMAN = 25;
const SAIZ_KELOMPOK = 50;
const MAKS_BARIS_CSV = 400;

export async function paparUrusPelajar(bekas, { param, profil }) {
  bekas.append(h('h1', {}, 'Urus Pelajar'));

  const { data: senaraiKelas, error } = await db.from('kelas').select('id, nama, tingkatan, tahun')
    .order('tahun', { ascending: false }).order('nama');
  if (error) { bekas.append(h('p', { class: 'kad' }, mesejRalat(error))); return; }
  if (!senaraiKelas.length) {
    bekas.append(h('p', { class: 'kad' }, profil.role === 'admin'
      ? 'Belum ada kelas. Cipta kelas dahulu di Urus Guru & Kelas.'
      : 'Belum ada kelas ditugaskan kepada anda. Hubungi pentadbir.'));
    return;
  }

  let kelasId = senaraiKelas.some((k) => k.id === param.get('kelas')) ? param.get('kelas') : senaraiKelas[0].id;
  const pilihKelas = h('select', { id: 'pilih-kelas', onchange: () => { location.hash = `#/guru/pelajar?kelas=${pilihKelas.value}`; } },
    senaraiKelas.map((k) => h('option', { value: k.id, selected: k.id === kelasId }, `${k.nama} (${k.tahun})`)));
  bekas.append(h('div', { class: 'medan medan-sebaris' }, h('label', { for: 'pilih-kelas' }, 'Kelas'), pilihKelas));

  const kawasanSenarai = h('section', { class: 'kad' });
  const kawasanImport = h('section', { class: 'kad' });
  bekas.append(kawasanSenarai, kawasanImport);

  const kelasSemasa = () => senaraiKelas.find((k) => k.id === kelasId);
  await paparSenarai(kawasanSenarai, kelasSemasa(), profil);
  paparImport(kawasanImport, senaraiKelas, async () => paparSenarai(kawasanSenarai, kelasSemasa(), profil));
}

// ===================== Senarai pelajar =====================
async function paparSenarai(kawasan, kelas, profil) {
  kawasan.replaceChildren(h('h2', {}, `Pelajar ${kelas.nama}`), h('p', { class: 'lembut' }, 'Memuatkan...'));
  const { data: pelajar, error } = await db.from('profiles')
    .select('id, username, nama_penuh, nama_paparan, kebenaran_penjaga, kebenaran_tarikh, wajib_tukar_kata_laluan, aktif')
    .eq('kelas_id', kelas.id).eq('role', 'pelajar').order('username');
  if (error) { kawasan.replaceChildren(h('h2', {}, `Pelajar ${kelas.nama}`), h('p', {}, mesejRalat(error))); return; }

  const muatSemula = () => paparSenarai(kawasan, kelas, profil);
  const dipilih = new Set();
  let carian = '', halaman = 0;

  const badanJadual = h('tbody');
  const navHalaman = h('div', { class: 'nav-halaman' });
  const kiraDipilih = h('span', { class: 'lembut' });
  const semakSemua = h('input', { type: 'checkbox', 'aria-label': 'Pilih semua dalam halaman ini' });

  const ditapis = () => pelajar.filter((p) => !carian
    || p.username.includes(carian) || p.nama_penuh.toLowerCase().includes(carian));

  function lukis() {
    const senarai = ditapis();
    const jumlahHalaman = Math.max(1, Math.ceil(senarai.length / SAIZ_HALAMAN));
    halaman = Math.min(halaman, jumlahHalaman - 1);
    const kini = senarai.slice(halaman * SAIZ_HALAMAN, (halaman + 1) * SAIZ_HALAMAN);
    badanJadual.replaceChildren(...(kini.length ? kini.map(barisPelajar)
      : [h('tr', {}, h('td', { colspan: 5, class: 'tengah lembut' }, pelajar.length ? 'Tiada padanan.' : 'Belum ada pelajar. Import senarai di bawah.'))]));
    semakSemua.checked = kini.length > 0 && kini.every((p) => dipilih.has(p.id));
    kiraDipilih.textContent = dipilih.size ? `${dipilih.size} dipilih` : '';
    navHalaman.replaceChildren(
      h('button', { type: 'button', class: 'sekunder kecil', disabled: halaman === 0, onclick: () => { halaman--; lukis(); } }, 'Sebelum'),
      h('span', {}, `Halaman ${halaman + 1} / ${jumlahHalaman}`),
      h('button', { type: 'button', class: 'sekunder kecil', disabled: halaman >= jumlahHalaman - 1, onclick: () => { halaman++; lukis(); } }, 'Seterusnya'));
    semakSemua.onchange = () => { for (const p of kini) semakSemua.checked ? dipilih.add(p.id) : dipilih.delete(p.id); lukis(); };
  }

  function barisPelajar(p) {
    const status = [
      p.kebenaran_penjaga ? lencanaStatus('Aktif', 'ok') : lencanaStatus('Belum diaktifkan', 'amaran'),
      p.wajib_tukar_kata_laluan ? lencanaStatus('Belum log masuk', 'info') : null,
    ];
    return h('tr', {},
      h('td', {}, h('input', { type: 'checkbox', checked: dipilih.has(p.id), 'aria-label': `Pilih ${p.username}`,
        onchange: (e) => { e.target.checked ? dipilih.add(p.id) : dipilih.delete(p.id); lukis(); } })),
      h('td', {}, h('strong', {}, p.username)),
      h('td', {}, p.nama_penuh),
      h('td', {}, status),
      h('td', { class: 'tindakan' },
        h('button', { type: 'button', class: 'sekunder kecil', onclick: (e) => tukarKebenaran([p], !p.kebenaran_penjaga, e.currentTarget) },
          p.kebenaran_penjaga ? 'Batal kebenaran' : 'Tanda kebenaran'),
        h('button', { type: 'button', class: 'sekunder kecil', onclick: (e) => resetKataLaluan(p, e.currentTarget) }, 'Reset kata laluan'),
        h('button', { type: 'button', class: 'bahaya kecil', onclick: (e) => padamPelajar(p, e.currentTarget) }, 'Padam')));
  }

  async function tukarKebenaran(senarai, status, butang) {
    const label = status ? 'Tanda kebenaran' : 'Batal kebenaran';
    const ok = await sahkan(label, status
      ? `Sahkan borang kebenaran penjaga sudah diterima untuk ${senarai.length} pelajar? Mereka akan boleh mula bermain.`
      : `Batalkan kebenaran untuk ${senarai.length} pelajar? Mereka tidak boleh bermain sehingga ditanda semula.`, { label });
    if (!ok) return;
    let berjaya = 0;
    await sibuk(butang, async () => {
      for (const p of senarai) {
        const { error: e } = await db.rpc('tanda_kebenaran', { p_user: p.id, p_status: status });
        if (e) { toast(`${p.username}: ${mesejRalat(e)}`, 'ralat'); break; }
        berjaya++;
      }
    }, 'Menyimpan...');
    if (berjaya) toast(`${berjaya} pelajar dikemas kini.`);
    await muatSemula();
  }

  async function resetKataLaluan(p, butang) {
    if (!await sahkan('Reset kata laluan', `Jana kata laluan sementara baharu untuk ${p.username}? Kata laluan lama tidak lagi berfungsi.`, { label: 'Reset' })) return;
    try {
      const hasil = await sibuk(butang, () => panggilFunction('admin-reset-kata-laluan', { username: p.username }), '...');
      paparKataLaluan(hasil.username, hasil.kata_laluan);
      await muatSemula();
    } catch (e) { toast(mesejRalat(e), 'ralat'); }
  }

  async function padamPelajar(p, butang) {
    if (!await sahkan('Padam akaun', `Padam akaun ${p.username} (${p.nama_penuh}) dan SEMUA data permainannya? Tindakan ini tidak boleh dibatalkan.`, { label: 'Padam', bahaya: true })) return;
    try {
      await sibuk(butang, () => panggilFunction('admin-padam-akaun', { username: p.username }), '...');
      toast(`Akaun ${p.username} dipadam.`);
      await muatSemula();
    } catch (e) { toast(mesejRalat(e), 'ralat'); }
  }

  const pilihan = () => pelajar.filter((p) => dipilih.has(p.id));
  const btnTandaPilih = h('button', { type: 'button', class: 'kecil', onclick: (e) => pilihan().length ? tukarKebenaran(pilihan(), true, e.currentTarget) : toast('Pilih pelajar dahulu.', 'ralat') }, 'Tanda kebenaran (dipilih)');
  const btnBatalPilih = h('button', { type: 'button', class: 'sekunder kecil', onclick: (e) => pilihan().length ? tukarKebenaran(pilihan(), false, e.currentTarget) : toast('Pilih pelajar dahulu.', 'ralat') }, 'Batal kebenaran (dipilih)');
  const btnPadamKelas = profil.role === 'admin' && pelajar.length ? h('button', { type: 'button', class: 'bahaya kecil', onclick: (e) => padamSeluruhKelas(kelas, pelajar.length, e.currentTarget, muatSemula) }, `Padam semua pelajar ${kelas.nama}`) : null;

  const inputCari = h('input', { type: 'search', id: 'cari-pelajar', placeholder: 'Cari username atau nama', oninput: () => { carian = inputCari.value.trim().toLowerCase(); halaman = 0; lukis(); } });

  kawasan.replaceChildren(
    h('h2', {}, `Pelajar ${kelas.nama} (${pelajar.length})`),
    h('div', { class: 'medan' }, h('label', { for: 'cari-pelajar', class: 'sr-only' }, 'Cari pelajar'), inputCari),
    h('div', { class: 'baris-butang' }, btnTandaPilih, btnBatalPilih, kiraDipilih),
    h('div', { class: 'skrol-jadual' }, h('table', { class: 'jadual' },
      h('thead', {}, h('tr', {}, h('th', {}, semakSemua), h('th', {}, 'Username'), h('th', {}, 'Nama penuh'), h('th', {}, 'Status'), h('th', {}, 'Tindakan'))),
      badanJadual)),
    navHalaman,
    btnPadamKelas ? h('div', { class: 'zon-bahaya' }, btnPadamKelas) : null);
  lukis();
}

async function padamSeluruhKelas(kelas, bilangan, butang, selepas) {
  const input = h('input', { id: 'sahkan-kelas', autocomplete: 'off' });
  const ok = await new Promise((selesai) => {
    let jawapan = false;
    const tutup = modal('Padam semua pelajar', h('form', { onsubmit: (e) => { e.preventDefault(); if (input.value.trim() === kelas.nama) { jawapan = true; tutup(); } else input.setAttribute('aria-invalid', 'true'); } },
      h('p', {}, `${bilangan} akaun pelajar ${kelas.nama} dan semua data mereka akan dipadam. Tindakan ini tidak boleh dibatalkan.`),
      h('label', { for: 'sahkan-kelas' }, `Taip "${kelas.nama}" untuk sahkan`), input,
      h('div', { class: 'baris-butang' }, h('button', { type: 'submit', class: 'bahaya' }, 'Padam semua'), h('button', { type: 'button', class: 'sekunder', onclick: () => tutup() }, 'Batal'))),
    { onTutup: () => selesai(jawapan) });
  });
  if (!ok) return;
  try {
    const hasil = await sibuk(butang, () => panggilFunction('admin-padam-akaun', { kelas_id: kelas.id, semua_pelajar: true }), 'Memadam...');
    toast(`${hasil.dipadam.length} akaun dipadam${hasil.gagal.length ? `, ${hasil.gagal.length} gagal` : ''}.`, hasil.gagal.length ? 'ralat' : 'ok');
  } catch (e) { toast(mesejRalat(e), 'ralat'); }
  await selepas();
}

// ===================== Import CSV =====================
function paparImport(kawasan, senaraiKelas, selepasImport) {
  const namaKelas = new Set(senaraiKelas.map((k) => k.nama));
  const inputFail = h('input', { type: 'file', id: 'fail-csv', accept: '.csv,text/csv' });
  const hasil = h('div', { 'aria-live': 'polite' });

  inputFail.addEventListener('change', async () => {
    hasil.replaceChildren();
    const fail = inputFail.files?.[0];
    if (!fail) return;
    if (fail.size > 200_000) { hasil.append(h('p', { class: 'mesej-ralat' }, 'Fail terlalu besar.')); return; }
    const { baris, ralat } = sahkanCsv(await fail.text(), namaKelas);
    if (ralat.length) {
      hasil.append(h('div', { class: 'kotak-ralat' },
        h('p', {}, h('strong', {}, `${ralat.length} masalah ditemui. Tiada akaun dicipta.`), ' Betulkan fail dan muat naik semula.'),
        h('ul', {}, ralat.slice(0, 50).map((r) => h('li', {}, r))),
        ralat.length > 50 ? h('p', {}, `... dan ${ralat.length - 50} lagi.`) : null));
      return;
    }
    const ikutKelas = {};
    for (const b of baris) ikutKelas[b.kelas] = (ikutKelas[b.kelas] ?? 0) + 1;
    const btnCipta = h('button', { type: 'button' }, `Cipta ${baris.length} akaun`);
    btnCipta.addEventListener('click', () => jalankanImport(baris, btnCipta, hasil, selepasImport));
    hasil.append(h('div', { class: 'kotak-ok' },
      h('p', {}, h('strong', {}, `${baris.length} baris sah.`)),
      h('ul', {}, Object.entries(ikutKelas).map(([k, n]) => h('li', {}, `${k}: ${n} pelajar`))),
      btnCipta));
  });

  kawasan.append(
    h('h2', {}, 'Import pelajar (CSV)'),
    h('ol', { class: 'langkah' },
      h('li', {}, 'Muat turun templat, isi dalam Excel atau Google Sheets, simpan sebagai CSV.'),
      h('li', {}, 'Lajur: username (huruf kecil, contoh ID pelajar), nama_penuh, kelas (sama tepat dengan nama kelas dalam sistem).'),
      h('li', {}, 'JANGAN masukkan nombor IC, telefon atau alamat.'),
      h('li', {}, 'Selepas akaun dicipta, muat turun fail kata laluan sementara. Fail itu hanya boleh dimuat turun sekali.')),
    h('div', { class: 'baris-butang' },
      h('button', { type: 'button', class: 'sekunder', onclick: () => muatTurunCsv('templat-pelajar.csv',
        [['username', 'nama_penuh', 'kelas'], ['contoh.pelajar1', 'Ahmad bin Ali', senaraiKelas[0].nama]]) }, ikon('download', 18), ' Templat CSV')),
    h('div', { class: 'medan' }, h('label', { for: 'fail-csv' }, 'Pilih fail CSV'), inputFail),
    hasil);
}

/** Sahkan seluruh fail sebelum hantar. Pulang { baris, ralat[] }. */
export function sahkanCsv(teks, namaKelas) {
  const data = bacaCsv(teks);
  const ralat = [];
  if (!data.length) return { baris: [], ralat: ['Fail kosong.'] };
  const kepala = data[0].map((s) => s.trim().toLowerCase());
  if (kepala.join(',') !== 'username,nama_penuh,kelas') {
    return { baris: [], ralat: ['Baris pertama mesti tepat: username,nama_penuh,kelas'] };
  }
  const isi = data.slice(1);
  if (!isi.length) return { baris: [], ralat: ['Tiada pelajar dalam fail.'] };
  if (isi.length > MAKS_BARIS_CSV) return { baris: [], ralat: [`Maksimum ${MAKS_BARIS_CSV} pelajar setiap fail. Fail ini ada ${isi.length}.`] };

  const dilihat = new Map();
  const baris = isi.map((sel, i) => {
    const no = i + 2; // nombor baris dalam fail (baris 1 ialah tajuk)
    const username = (sel[0] ?? '').trim().toLowerCase();
    const nama_penuh = (sel[1] ?? '').trim().replace(/\s+/g, ' ');
    const kelas = (sel[2] ?? '').trim().replace(/\s+/g, ' ');
    if (sel.length > 3 && sel.slice(3).some((s) => s.trim())) ralat.push(`Baris ${no}: ada lajur tambahan. Buang lajur selain username, nama_penuh, kelas.`);
    if (!REGEX_USERNAME.test(username)) ralat.push(`Baris ${no}: username "${username}" tidak sah (3 hingga 30 aksara: huruf kecil, nombor, titik, sengkang).`);
    if (!nama_penuh || nama_penuh.length > 100) ralat.push(`Baris ${no}: nama_penuh mesti 1 hingga 100 aksara.`);
    if (REGEX_IC.test(username) || REGEX_IC.test(nama_penuh)) ralat.push(`Baris ${no}: nampak seperti nombor IC. Jangan masukkan IC.`);
    if (!namaKelas.has(kelas)) ralat.push(`Baris ${no}: kelas "${kelas}" tiada atau bukan kelas anda.`);
    if (dilihat.has(username)) ralat.push(`Baris ${no}: username "${username}" berulang (juga di baris ${dilihat.get(username)}).`);
    dilihat.set(username, no);
    return { username, nama_penuh, kelas };
  });
  return { baris, ralat };
}

async function jalankanImport(baris, butang, hasil, selepasImport) {
  const dicipta = [], sedia_ada = [], gagal = [];
  const kemajuan = h('p', { class: 'lembut' });
  hasil.append(kemajuan);
  butang.disabled = true;
  try {
    for (let i = 0; i < baris.length; i += SAIZ_KELOMPOK) {
      kemajuan.textContent = `Mencipta akaun ${i + 1} hingga ${Math.min(i + SAIZ_KELOMPOK, baris.length)} daripada ${baris.length}...`;
      const r = await panggilFunction('admin-import-pengguna', { role: 'pelajar', baris: baris.slice(i, i + SAIZ_KELOMPOK) });
      dicipta.push(...r.dicipta); sedia_ada.push(...r.sedia_ada); gagal.push(...r.gagal);
    }
  } catch (e) {
    hasil.append(h('div', { class: 'kotak-ralat' }, h('p', {}, mesejRalat(e)),
      e.butiran?.baris_ralat ? h('ul', {}, e.butiran.baris_ralat.map((r) => h('li', {}, `Baris ${r.baris} dalam kelompok: ${r.sebab}`))) : null));
  }
  kemajuan.textContent = '';

  const ringkasan = h('div', { class: gagal.length || (!dicipta.length && !sedia_ada.length) ? 'kotak-ralat' : 'kotak-ok' },
    h('p', {}, h('strong', {}, `${dicipta.length} akaun dicipta.`), sedia_ada.length ? ` ${sedia_ada.length} username sudah wujud (tidak diubah).` : '', gagal.length ? ` ${gagal.length} gagal.` : ''),
    sedia_ada.length ? h('p', { class: 'lembut' }, `Sudah wujud: ${sedia_ada.join(', ')}`) : null,
    gagal.length ? h('ul', {}, gagal.map((g) => h('li', {}, `${g.username}: ${g.sebab}`))) : null);
  hasil.append(ringkasan);

  if (dicipta.length) {
    const tarikh = new Date().toLocaleDateString('en-GB', { timeZone: 'Asia/Kuala_Lumpur' }).replaceAll('/', '-');
    const muatTurun = () => muatTurunCsv(`kata-laluan-sementara-${tarikh}.csv`,
      [['username', 'nama_penuh', 'kelas', 'kata_laluan_sementara'], ...dicipta.map((d) => [d.username, d.nama_penuh, d.kelas, d.kata_laluan])]);
    ringkasan.append(
      h('p', { class: 'amaran-teks' }, 'Muat turun sekarang. Kata laluan tidak disimpan di mana-mana dan akan hilang bila halaman ini ditutup. Simpan fail di tempat selamat dan padam selepas diedarkan.'),
      h('button', { type: 'button', onclick: muatTurun }, ikon('download', 18), ' Muat turun kata laluan sementara'));
    muatTurun();
  }
  await selepasImport();
}
