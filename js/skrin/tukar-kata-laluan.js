// S-02 Tukar Kata Laluan (F-01)
import { db, keadaan, muatProfil, lamanUtamaUntuk, logKeluar } from '../db.js';
import { h, medan, inputKataLaluan, setRalat, sibuk, toast } from '../ui.js';

export function paparTukarKataLaluan(bekas, { profil }) {
  const wajib = profil.wajib_tukar_kata_laluan;
  const baru = inputKataLaluan('kl-baru', 'new-password');
  const ulang = inputKataLaluan('kl-ulang', 'new-password');
  const mesej = h('p', { class: 'mesej-ralat', role: 'alert' });
  const butang = h('button', { type: 'submit', class: 'penuh' }, 'Simpan kata laluan baharu');

  const borang = h('form', { class: 'kad', novalidate: true, onsubmit: async (ev) => {
    ev.preventDefault();
    mesej.textContent = '';
    setRalat(baru.input, ''); setRalat(ulang.input, '');
    const a = baru.input.value, b = ulang.input.value;
    if (a.length < 8) { setRalat(baru.input, 'Minimum 8 aksara.'); return; }
    if (a !== b) { setRalat(ulang.input, 'Kata laluan tidak sama.'); return; }
    await sibuk(butang, async () => {
      const { error } = await db.auth.updateUser({ password: a });
      if (error) {
        console.error(error);
        mesej.textContent = error.code === 'same_password' ? 'Kata laluan baharu mesti berbeza daripada yang lama.'
          : error.code === 'weak_password' ? 'Kata laluan terlalu lemah. Guna campuran huruf dan nombor.'
          : error.status === 429 ? 'Terlalu banyak percubaan, cuba sebentar lagi.'
          : 'Kata laluan tidak dapat ditukar. Cuba lagi.';
        return;
      }
      const { error: eRpc } = await db.rpc('selesai_tukar_kata_laluan');
      if (eRpc) { console.error(eRpc); mesej.textContent = 'Kata laluan ditukar, tetapi status tidak dapat disimpan. Cuba lagi.'; return; }
      baru.input.value = ''; ulang.input.value = '';
      await muatProfil();
      toast('Kata laluan sudah ditukar.');
      location.hash = lamanUtamaUntuk(keadaan.profil);
    }, 'Menyimpan...');
  } },
    h('h1', {}, 'Tukar kata laluan'),
    wajib ? h('p', {}, 'Ini log masuk pertama anda. Sila tukar kata laluan sementara kepada kata laluan anda sendiri.') : null,
    medan('Kata laluan baharu (minimum 8 aksara)', baru, 'kl-baru-ralat'),
    medan('Taip semula kata laluan baharu', ulang, 'kl-ulang-ralat'),
    mesej,
    butang,
    wajib
      ? h('button', { type: 'button', class: 'sekunder penuh', onclick: logKeluar }, 'Log keluar')
      : h('a', { href: '#/profil', class: 'butang sekunder penuh' }, 'Batal'));

  bekas.append(borang);
  baru.input.focus();
}
