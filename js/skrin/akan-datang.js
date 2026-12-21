// Ruang sementara untuk skrin fasa seterusnya.
import { h, ikon } from '../ui.js';

export function paparAkanDatang(bekas, { param }) {
  const apa = (param.get('apa') ?? 'Bahagian ini').slice(0, 40);
  bekas.append(h('section', { class: 'kad tengah' },
    ikon('clock', 40), h('h1', {}, apa), h('p', {}, 'Bahagian ini sedang dibina dan akan dibuka tidak lama lagi.')));
}
