// S-01 Log Masuk (F-01)
import { db, emailDaripadaUsername, muatProfil, lamanUtamaUntuk } from '../db.js';
import { h, ikon, medan, inputKataLaluan, sibuk } from '../ui.js';

export function paparLogMasuk(bekas) {
  const username = h('input', { id: 'username', autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', required: true, maxlength: 30 });
  const kl = inputKataLaluan('kata-laluan', 'current-password');
  kl.input.removeAttribute('minlength');
  const mesej = h('p', { class: 'mesej-ralat', role: 'alert' });
  const butang = h('button', { type: 'submit', class: 'penuh' }, 'Log masuk');

  const borang = h('form', { class: 'kad', novalidate: true, onsubmit: async (ev) => {
    ev.preventDefault();
    mesej.textContent = '';
    if (!username.value.trim() || !kl.input.value) { mesej.textContent = 'Isi username dan kata laluan.'; return; }
    await sibuk(butang, async () => {
      const { error } = await db.auth.signInWithPassword({ email: emailDaripadaUsername(username.value), password: kl.input.value });
      if (error) {
        console.error(error);
        mesej.textContent = error.status === 429 ? 'Terlalu banyak percubaan, cuba sebentar lagi.'
          : error.status === 400 || error.status === 401 ? 'Username atau kata laluan salah.'
          : 'Sambungan terputus. Cuba lagi.';
        kl.input.value = '';
        return;
      }
      const profil = await muatProfil().catch(() => null);
      if (!profil || !profil.aktif) {
        await db.auth.signOut();
        mesej.textContent = 'Akaun tidak aktif. Sila jumpa guru.';
        return;
      }
      location.hash = profil.wajib_tukar_kata_laluan ? '#/tukar-kata-laluan' : lamanUtamaUntuk(profil);
    }, 'Sedang log masuk...');
  } },
    h('h1', {}, 'Log masuk'),
    medan('Username', username),
    medan('Kata laluan', kl, 'kata-laluan-ralat'),
    mesej,
    butang,
    h('p', { class: 'lembut' }, 'Lupa kata laluan? Minta guru anda reset.'));

  bekas.append(
    h('div', { class: 'hero' }, ikon('compass', 48), h('p', {}, 'Ulang kaji tokoh Pendidikan Islam SPM')),
    borang,
    h('p', { class: 'tengah' }, h('a', { href: '#/privasi' }, 'Notis Privasi')));
  username.focus();
}
