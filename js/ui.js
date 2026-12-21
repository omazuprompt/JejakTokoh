// Bantuan paparan. PERATURAN: tiada innerHTML. Semua teks melalui text node.

/** Cipta elemen: h('button', { class: 'x', onclick: fn }, 'Teks', anak...) */
export function h(tag, atribut = {}, ...anak) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(atribut ?? {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'value') el.value = v;
    else if (k === 'checked' || k === 'disabled' || k === 'selected') el[k] = !!v;
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  tambah(el, anak);
  return el;
}
function tambah(el, anak) {
  for (const a of anak) {
    if (a === null || a === undefined || a === false) continue;
    if (Array.isArray(a)) tambah(el, a);
    else el.append(a instanceof Node ? a : document.createTextNode(String(a)));
  }
}

/** Ikon Lucide daripada assets/icons. alt kosong jika hiasan sahaja. */
export function ikon(nama, saiz = 20, alt = '') {
  return h('img', { src: `assets/icons/${nama}.svg`, width: saiz, height: saiz, alt, class: 'ikon' });
}

// ---------- Toast ----------
export function toast(teks, jenis = 'ok') {
  let tempat = document.getElementById('toast');
  if (!tempat) {
    tempat = h('div', { id: 'toast', 'aria-live': 'polite', role: 'status' });
    document.body.append(tempat);
  }
  const t = h('div', { class: `toast toast-${jenis}` }, ikon(jenis === 'ok' ? 'circle-check' : 'circle-x', 18), teks);
  tempat.append(t);
  setTimeout(() => t.remove(), 4000);
}

// ---------- Modal ----------
/** Buka modal. kandungan = elemen. Pulang fungsi tutup. */
export function modal(tajuk, kandungan, { onTutup } = {}) {
  const d = h('dialog', { class: 'modal', 'aria-labelledby': 'modal-tajuk' },
    h('h2', { id: 'modal-tajuk' }, tajuk), kandungan);
  document.body.append(d);
  d.addEventListener('close', () => { d.remove(); onTutup?.(); });
  d.showModal();
  return () => d.close();
}

/** Pengesahan ya/tidak. Pulang Promise<boolean>. */
export function sahkan(tajuk, mesej, { label = 'Ya', bahaya = false } = {}) {
  return new Promise((selesai) => {
    let jawapan = false;
    const tutup = modal(tajuk, h('div', {},
      h('p', {}, mesej),
      h('div', { class: 'baris-butang' },
        h('button', { type: 'button', class: bahaya ? 'bahaya' : '', onclick: () => { jawapan = true; tutup(); } }, label),
        h('button', { type: 'button', class: 'sekunder', onclick: () => tutup() }, 'Batal'))),
      { onTutup: () => selesai(jawapan) });
  });
}

/** Papar kata laluan sementara sekali sahaja. */
export function paparKataLaluan(username, kataLaluan) {
  const salin = h('button', { type: 'button', class: 'sekunder', onclick: async () => {
    try { await navigator.clipboard.writeText(kataLaluan); salin.textContent = 'Disalin'; } catch { salin.textContent = 'Salin manual'; }
  } }, 'Salin');
  const tutup = modal('Kata laluan sementara', h('div', {},
    h('p', {}, 'Username: ', h('strong', {}, username)),
    h('p', { class: 'kata-laluan' }, h('code', {}, kataLaluan)),
    h('p', { class: 'lembut' }, 'Paparan ini sekali sahaja. Berikan kepada pengguna secara peribadi. Mereka wajib menukarnya semasa log masuk pertama.'),
    h('div', { class: 'baris-butang' }, salin, h('button', { type: 'button', onclick: () => tutup() }, 'Selesai'))));
}

// ---------- Borang ----------
export function medan(label, input, idRalat) {
  return h('div', { class: 'medan' },
    h('label', { for: input.id }, label), input,
    h('p', { class: 'ralat-medan', id: idRalat ?? `${input.id}-ralat`, 'aria-live': 'polite' }));
}
export function setRalat(input, teks) {
  const p = document.getElementById(`${input.id}-ralat`);
  if (p) p.textContent = teks ?? '';
  input.setAttribute('aria-invalid', teks ? 'true' : 'false');
}

/** Input kata laluan dengan butang tunjuk/sorok. */
export function inputKataLaluan(id, autocomplete) {
  const input = h('input', { id, type: 'password', autocomplete, required: true, minlength: 8 });
  const butang = h('button', { type: 'button', class: 'butang-ikon', 'aria-label': 'Tunjuk kata laluan',
    onclick: () => {
      const tunjuk = input.type === 'password';
      input.type = tunjuk ? 'text' : 'password';
      butang.setAttribute('aria-label', tunjuk ? 'Sorok kata laluan' : 'Tunjuk kata laluan');
      butang.replaceChildren(ikon(tunjuk ? 'eye-off' : 'eye', 20));
    } }, ikon('eye', 20));
  const bungkus = h('div', { class: 'input-kata-laluan' }, input, butang);
  bungkus.input = input;
  return bungkus;
}

/** Matikan butang semasa kerja async. */
export async function sibuk(butang, kerja, teksSibuk = 'Memuatkan...') {
  const asal = butang.textContent;
  butang.disabled = true;
  butang.textContent = teksSibuk;
  try { return await kerja(); } finally { butang.disabled = false; butang.textContent = asal; }
}

export function lencanaStatus(teks, jenis) {
  return h('span', { class: `badge badge-${jenis}` }, teks);
}

export function formatTarikh(iso) {
  if (!iso) return '-';
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00+08:00` : iso);
  return d.toLocaleDateString('en-GB', { timeZone: 'Asia/Kuala_Lumpur' }); // DD/MM/YYYY
}
