// CSV: baca fail import dan tulis fail eksport dengan sanitasi (TRD seksyen 6).

/** Baca teks CSV kepada tatasusunan baris. Sokong tanda petik, CRLF, BOM, dan pemisah ; (Excel). */
export function bacaCsv(teks) {
  teks = teks.replace(/^\uFEFF/, '');
  const barisPertama = teks.split(/\r?\n/, 1)[0] ?? '';
  const pemisah = !barisPertama.includes(',') && barisPertama.includes(';') ? ';' : ',';
  const hasil = [];
  let baris = [], sel = '', dalamPetik = false;
  for (let i = 0; i < teks.length; i++) {
    const c = teks[i];
    if (dalamPetik) {
      if (c === '"' && teks[i + 1] === '"') { sel += '"'; i++; }
      else if (c === '"') dalamPetik = false;
      else sel += c;
    } else if (c === '"') dalamPetik = true;
    else if (c === pemisah) { baris.push(sel); sel = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && teks[i + 1] === '\n') i++;
      baris.push(sel); hasil.push(baris); baris = []; sel = '';
    } else sel += c;
  }
  if (sel !== '' || baris.length) { baris.push(sel); hasil.push(baris); }
  return hasil.filter((b) => b.some((s) => s.trim() !== ''));
}

/** Sel selamat untuk Excel: nilai bermula = + - @ tab atau CR diberi awalan ' */
export function selSelamat(nilai) {
  let s = String(nilai ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export function tulisCsv(barisan) {
  return barisan.map((b) => b.map(selSelamat).join(',')).join('\r\n');
}

/** Muat turun fail CSV (dengan BOM supaya Excel baca UTF-8 dengan betul). */
export function muatTurunCsv(namaFail, barisan) {
  const blob = new Blob(['\uFEFF' + tulisCsv(barisan)], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = namaFail;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
