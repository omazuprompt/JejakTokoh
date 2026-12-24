// Prototaip Dunia Jejak (3D, low-poly). Semua model dijana dengan kod: tiada fail model luar.
// Peraturan DBD: tokoh TIDAK divisualkan sebagai manusia. Stesen tokoh = bangunan + ikon simbol.
// Avatar = pengembara berjubah dan berhud, wajah tidak kelihatan.
import * as THREE from '../vendor/three/three.module.min.js';

const kanvas = document.getElementById('dunia');

// ---------- Semak WebGL ----------
function adaWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
if (!adaWebGL()) {
  document.body.replaceChildren(Object.assign(document.createElement('div'), {
    className: 'ralat', textContent: 'Peranti ini tidak menyokong grafik 3D (WebGL). Versi 2D akan digunakan dalam aplikasi sebenar.',
  }));
  throw new Error('Tiada WebGL');
}

// ---------- Rawak berbiji (dunia sama setiap kali dibuka) ----------
let biji = 20261224;
const rawak = () => { biji = (biji * 1664525 + 1013904223) >>> 0; return biji / 2 ** 32; };

// ---------- Penyusun ----------
const penyusun = new THREE.WebGLRenderer({ canvas: kanvas, antialias: true, powerPreference: 'high-performance' });
penyusun.shadowMap.enabled = true;
penyusun.shadowMap.type = THREE.PCFSoftShadowMap;
penyusun.outputColorSpace = THREE.SRGBColorSpace;
let kualitiTinggi = true;

const adegan = new THREE.Scene();
const LANGIT = new THREE.Color('#BFE3F2');
adegan.background = LANGIT;
adegan.fog = new THREE.Fog(LANGIT, 35, 110);

const kamera3d = new THREE.PerspectiveCamera(55, 1, 0.1, 300);
// 2.5D: kamera ortografik dari atas serong (isometrik), sudut tetap seperti game RPG klasik
const kameraIso = new THREE.OrthographicCamera(-10, 10, 10, -10, 1, 500);
const ZUM_ISO = 17; // separuh tinggi pandangan (unit dunia)
let modIso = false;
let kamera = kamera3d;

// Cahaya: langit + matahari petang yang lembut
adegan.add(new THREE.HemisphereLight('#DDF1FF', '#5E7F3A', 1.15));
const matahari = new THREE.DirectionalLight('#FFF1D6', 1.9);
matahari.position.set(25, 40, 15);
matahari.castShadow = true;
matahari.shadow.mapSize.set(1024, 1024);
Object.assign(matahari.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 120 });
matahari.shadow.bias = -0.0008;
adegan.add(matahari, matahari.target);

// ---------- Laluan utama (dari titik mula ke dua stesen) ----------
const laluan = new THREE.CatmullRomCurve3([
  new THREE.Vector3(2, 0, 44), new THREE.Vector3(-3, 0, 32), new THREE.Vector3(-12, 0, 18),
  new THREE.Vector3(-11, 0, 6), new THREE.Vector3(-2, 0, -4), new THREE.Vector3(10, 0, -12),
  new THREE.Vector3(15, 0, -24), new THREE.Vector3(8, 0, -38),
]);
const sampelLaluan = laluan.getSpacedPoints(240);

// Sungai melintang laluan
const sungai = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-60, 0, 12), new THREE.Vector3(-30, 0, 20), new THREE.Vector3(-6, 0, 24),
  new THREE.Vector3(18, 0, 16), new THREE.Vector3(40, 0, 22), new THREE.Vector3(70, 0, 14),
]);
const sampelSungai = sungai.getSpacedPoints(240);

const STESEN = [
  { id: 'T-02', nama: 'Imam Malik', ikon: 'book-marked', warna: '#15803D', kedudukan: new THREE.Vector3(-17, 0, 4),
    ket: 'Tingkatan 4. Di aplikasi sebenar, Perjalanan Tokoh (teka dahulu, kemudian fakta didedahkan) dibuka di sini.' },
  { id: 'T-03', nama: 'Imam as-Syafie', ikon: 'compass', warna: '#7E22CE', kedudukan: new THREE.Vector3(21, 0, -22),
    ket: 'Tingkatan 4. Stesen seterusnya di laluan yang sama. Rantaian Ilmu menghubungkan stesen-stesen ini.' },
];

function jarakKeSampel(x, z, sampel) {
  let min = Infinity;
  for (const p of sampel) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < min) min = d; }
  return Math.sqrt(min);
}
const lancar = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Ketinggian tanah: bukit lembut, dirata berhampiran laluan dan stesen, cekung di sungai, gunung di pinggir
function tinggiAsas(x, z) {
  return 1.6 * Math.sin(x * 0.07) * Math.cos(z * 0.06) + 0.9 * Math.sin(x * 0.13 + z * 0.09) + 0.4 * Math.sin(z * 0.21 - x * 0.05);
}
function tinggiTanah(x, z) {
  const dLaluan = jarakKeSampel(x, z, sampelLaluan);
  const dSungai = jarakKeSampel(x, z, sampelSungai);
  let dStesen = Infinity;
  for (const s of STESEN) dStesen = Math.min(dStesen, Math.hypot(s.kedudukan.x - x, s.kedudukan.z - z));
  const rata = Math.min(lancar(1.5, 7, dLaluan), lancar(5, 11, dStesen));
  let y = tinggiAsas(x, z) * (0.25 + 0.75 * rata);
  y -= (1 - lancar(1.5, 4.5, dSungai)) * 1.2; // dasar sungai
  const r = Math.hypot(x, z);
  y += Math.min(16, Math.max(0, r - 52) ** 1.35 * 0.35); // bukit di pinggir dunia (dihadkan supaya kamera 2.5D tidak terlindung)
  return y;
}

// ---------- Tanah ----------
const SAIZ = 220;
const geoTanah = new THREE.PlaneGeometry(SAIZ, SAIZ, 120, 120).rotateX(-Math.PI / 2);
{
  const pos = geoTanah.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setY(i, tinggiTanah(pos.getX(i), pos.getZ(i)));
}
// Tekstur rumput halus (dijana dengan kod): bintik kecil supaya tanah tidak nampak rata, tanpa petak segi tiga
function teksturRumput() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const v = 222 + Math.floor(rawak() * 33);
    x.fillStyle = `rgb(${v},${v},${v})`;
    x.fillRect(rawak() * 256, rawak() * 256, 1 + rawak() * 1.5, 1.5 + rawak() * 3);
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(60, 60); t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const tanah = new THREE.Mesh(geoTanah, new THREE.MeshLambertMaterial({ vertexColors: true, map: teksturRumput() }));
{
  // Permukaan licin: normal dikongsi antara bucu, warna berubah perlahan (bukan rawak setiap segi tiga)
  const g = tanah.geometry;
  g.computeVertexNormals();
  const pos = g.attributes.position;
  const warna = new Float32Array(pos.count * 3);
  const c = new THREE.Color();
  const hijauA = new THREE.Color('#79B84A'); const hijauB = new THREE.Color('#9CCB5A');
  const batuan = new THREE.Color('#8E9C80'); const salji = new THREE.Color('#EEF2F4'); const pasir = new THREE.Color('#CDBE8F');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i); const y = pos.getY(i); const z = pos.getZ(i);
    const n = 0.5 + 0.5 * Math.sin(x * 0.045 + Math.cos(z * 0.05) * 1.7) * Math.cos(z * 0.038 - x * 0.02);
    c.copy(hijauA).lerp(hijauB, n);
    if (y > 6) c.lerp(batuan, Math.min(1, (y - 6) / 8));
    if (y > 13) c.lerp(salji, Math.min(1, (y - 13) / 4));
    const dS = jarakKeSampel(x, z, sampelSungai);
    if (dS < 4.5) c.lerp(pasir, 1 - lancar(2.5, 4.5, dS));
    warna.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(warna, 3));
}
tanah.receiveShadow = true;
adegan.add(tanah);

// ---------- Jalur (laluan tanah, sungai) mengikut permukaan ----------
function jalur(sampel, lebar, warna, angkat, bahan = null) {
  const pos = [];
  const indeks = [];
  for (let i = 0; i < sampel.length; i++) {
    const p = sampel[i];
    const q = sampel[Math.min(i + 1, sampel.length - 1)];
    const r = sampel[Math.max(i - 1, 0)];
    const arah = new THREE.Vector3().subVectors(q, r).setY(0).normalize();
    const sisi = new THREE.Vector3(-arah.z, 0, arah.x).multiplyScalar(lebar / 2);
    for (const s of [1, -1]) {
      const x = p.x + sisi.x * s; const z = p.z + sisi.z * s;
      pos.push(x, tinggiTanah(x, z) + angkat, z);
    }
    if (i < sampel.length - 1) { const a = i * 2; indeks.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(indeks);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, bahan ?? new THREE.MeshLambertMaterial({ color: warna }));
  m.receiveShadow = true;
  adegan.add(m);
  return m;
}
jalur(sampelLaluan, 2.6, '#D9B98B', 0.06);
const bahanAir = new THREE.MeshLambertMaterial({ color: '#4FA3D9', transparent: true, opacity: 0.85, emissive: '#1D5F8C', emissiveIntensity: 0.25 });
// Air rata pada aras tetap supaya tidak "mendaki" bukit
{
  const pos = []; const indeks = [];
  sampelSungai.forEach((p, i) => {
    const q = sampelSungai[Math.min(i + 1, sampelSungai.length - 1)];
    const r = sampelSungai[Math.max(i - 1, 0)];
    const arah = new THREE.Vector3().subVectors(q, r).normalize();
    const sisi = new THREE.Vector3(-arah.z, 0, arah.x).multiplyScalar(2.6);
    const aras = tinggiAsas(p.x, p.z) * 0.25 - 0.55;
    pos.push(p.x + sisi.x, aras, p.z + sisi.z, p.x - sisi.x, aras, p.z - sisi.z);
    if (i < sampelSungai.length - 1) { const a = i * 2; indeks.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(indeks); g.computeVertexNormals();
  adegan.add(new THREE.Mesh(g, bahanAir));
}

// Jambatan kayu di tempat laluan melintas sungai
{
  let terbaik = null;
  for (const p of sampelLaluan) {
    const d = jarakKeSampel(p.x, p.z, sampelSungai);
    if (!terbaik || d < terbaik.d) terbaik = { d, p };
  }
  const i = sampelLaluan.indexOf(terbaik.p);
  const arah = new THREE.Vector3().subVectors(sampelLaluan[i + 2], sampelLaluan[i - 2]).normalize();
  const jambatan = new THREE.Group();
  const kayu = new THREE.MeshLambertMaterial({ color: '#8B5A2B' });
  const papan = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.25, 7), kayu);
  papan.castShadow = papan.receiveShadow = true;
  jambatan.add(papan);
  for (const s of [-1, 1]) for (const z of [-3, 0, 3]) {
    const tiang = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.9, 0.2), kayu);
    tiang.position.set(1.5 * s, 0.45, z); jambatan.add(tiang);
  }
  for (const s of [-1, 1]) {
    const pemegang = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 7), kayu);
    pemegang.position.set(1.5 * s, 0.9, 0); jambatan.add(pemegang);
  }
  jambatan.position.set(terbaik.p.x, tinggiAsas(terbaik.p.x, terbaik.p.z) * 0.25 + 0.05, terbaik.p.z);
  jambatan.rotation.y = Math.atan2(arah.x, arah.z);
  adegan.add(jambatan);
}

// ---------- Tumbuhan (InstancedMesh supaya ringan di telefon) ----------
function bolehTanam(x, z, jarakMin = 3.5) {
  if (jarakKeSampel(x, z, sampelLaluan) < jarakMin) return false;
  if (jarakKeSampel(x, z, sampelSungai) < 4) return false;
  for (const s of STESEN) if (Math.hypot(s.kedudukan.x - x, s.kedudukan.z - z) < 9) return false;
  return Math.hypot(x, z) < 68;
}
function taburan(bilangan, jarakMin) {
  const titik = [];
  let cuba = 0;
  while (titik.length < bilangan && cuba++ < bilangan * 30) {
    const x = (rawak() - 0.5) * 130; const z = (rawak() - 0.5) * 130;
    if (bolehTanam(x, z, jarakMin)) titik.push([x, z]);
  }
  return titik;
}
const m4 = new THREE.Matrix4();
const kuat = new THREE.Quaternion();
const skala = new THREE.Vector3();
const posisi = new THREE.Vector3();
function letak(instans, i, x, y, z, s, putar = 0, sy = s) {
  kuat.setFromEuler(new THREE.Euler(0, putar, 0));
  instans.setMatrixAt(i, m4.compose(posisi.set(x, y, z), kuat, skala.set(s, sy, s)));
}

// Pokok daun bulat
const pokokBulat = taburan(110, 4);
const batang = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.28, 1.6, 10), new THREE.MeshLambertMaterial({ color: '#7A5230' }), pokokBulat.length + 90);
const daun = new THREE.InstancedMesh(new THREE.SphereGeometry(1.3, 16, 12), new THREE.MeshLambertMaterial({ color: '#ffffff' }), pokokBulat.length * 2);
const warnaDaun = ['#5FA83A', '#7DBB3F', '#A5C83A', '#4E9A3A'].map((w) => new THREE.Color(w));
pokokBulat.forEach(([x, z], i) => {
  const s = 0.8 + rawak() * 0.7; const y = tinggiTanah(x, z);
  letak(batang, i, x, y + 0.8 * s, z, s);
  letak(daun, i * 2, x, y + 2.3 * s, z, s * (0.9 + rawak() * 0.3), rawak() * 6);
  letak(daun, i * 2 + 1, x + 0.5 * s, y + 2.9 * s, z - 0.3 * s, s * 0.65, rawak() * 6);
  const c = warnaDaun[Math.floor(rawak() * warnaDaun.length)];
  daun.setColorAt(i * 2, c); daun.setColorAt(i * 2 + 1, c.clone().offsetHSL(0, 0, 0.05));
});
// Pokok pain
const pokokPain = taburan(90, 5);
const pain = new THREE.InstancedMesh(new THREE.ConeGeometry(1.1, 3.4, 18), new THREE.MeshLambertMaterial({ color: '#2F6B3F' }), pokokPain.length);
pokokPain.forEach(([x, z], i) => {
  const s = 0.8 + rawak() * 0.8; const y = tinggiTanah(x, z);
  letak(batang, pokokBulat.length + i, x, y + 0.5 * s, z, s * 0.8);
  letak(pain, i, x, y + 2.3 * s, z, s, rawak() * 6);
});
batang.count = pokokBulat.length + pokokPain.length;
for (const m of [batang, daun, pain]) { m.castShadow = true; m.instanceMatrix.needsUpdate = true; adegan.add(m); }
daun.instanceColor.needsUpdate = true;

// Batu
const batu = taburan(45, 3);
const mBatu = new THREE.InstancedMesh(new THREE.SphereGeometry(0.6, 12, 8), new THREE.MeshLambertMaterial({ color: '#9CA3AF' }), batu.length);
batu.forEach(([x, z], i) => letak(mBatu, i, x, tinggiTanah(x, z) + 0.2, z, 0.5 + rawak(), rawak() * 6, 0.4 + rawak() * 0.5));
mBatu.castShadow = true; adegan.add(mBatu);

// Rumput dan bunga kecil
const rumput = taburan(900, 1.6);
const mRumput = new THREE.InstancedMesh(new THREE.ConeGeometry(0.12, 0.55, 3), new THREE.MeshLambertMaterial({ color: '#5E9E36' }), rumput.length);
rumput.forEach(([x, z], i) => letak(mRumput, i, x, tinggiTanah(x, z) + 0.25, z, 0.8 + rawak() * 0.8, rawak() * 6));
adegan.add(mRumput);
const bunga = taburan(500, 1.6);
const mBunga = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 6, 4), new THREE.MeshLambertMaterial({ color: '#ffffff' }), bunga.length);
const warnaBunga = ['#F9A8D4', '#FFFFFF', '#FDE68A', '#C4B5FD'].map((w) => new THREE.Color(w));
bunga.forEach(([x, z], i) => {
  letak(mBunga, i, x, tinggiTanah(x, z) + 0.2, z, 1);
  mBunga.setColorAt(i, warnaBunga[Math.floor(rawak() * warnaBunga.length)]);
});
adegan.add(mBunga);

// Gunung jauh dan awan
const gunung = new THREE.InstancedMesh(new THREE.ConeGeometry(14, 30, 28), new THREE.MeshLambertMaterial({ color: '#9FB7C9' }), 16);
for (let i = 0; i < 16; i++) {
  const sudut = (i / 16) * Math.PI * 2 + rawak() * 0.2; const r = 95 + rawak() * 20;
  letak(gunung, i, Math.cos(sudut) * r, 4, Math.sin(sudut) * r, 0.8 + rawak() * 0.9, rawak() * 6, 0.7 + rawak() * 0.8);
}
adegan.add(gunung);
const awan = new THREE.Group();
const bahanAwan = new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.35 });
for (let k = 0; k < 9; k++) {
  const g = new THREE.Group();
  for (let j = 0; j < 4; j++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(2 + rawak() * 1.5, 14, 10), bahanAwan);
    b.position.set(j * 2.2 - 3, rawak() * 0.8, rawak() * 1.5); g.add(b);
  }
  g.position.set((rawak() - 0.5) * 120, 22 + rawak() * 8, (rawak() - 0.5) * 120);
  awan.add(g);
}
adegan.add(awan);

// ---------- Ikon dan label sebagai tekstur ----------
async function teksturIkon(namaIkon, warna) {
  const svg = (await (await fetch(`../assets/icons/${namaIkon}.svg`)).text()).replaceAll('currentColor', warna);
  const img = new Image();
  img.src = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  await img.decode();
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  x.fillStyle = '#ffffff'; x.beginPath(); x.arc(128, 128, 120, 0, Math.PI * 2); x.fill();
  x.lineWidth = 10; x.strokeStyle = warna; x.stroke();
  x.drawImage(img, 58, 58, 140, 140);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function teksturLabel(teks) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 96;
  const x = c.getContext('2d');
  x.font = '600 44px system-ui, sans-serif';
  const lebar = Math.min(500, x.measureText(teks).width + 48);
  x.fillStyle = 'rgba(31,41,55,0.82)';
  x.beginPath(); x.roundRect((512 - lebar) / 2, 12, lebar, 72, 36); x.fill();
  x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(teks, 256, 50);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ---------- Stesen tokoh: pavilion batu + kubah warna tokoh + ikon terapung ----------
const batuPutih = new THREE.MeshLambertMaterial({ color: '#E8E2D4' });
for (const s of STESEN) {
  const g = new THREE.Group();
  const y = tinggiTanah(s.kedudukan.x, s.kedudukan.z);
  g.position.set(s.kedudukan.x, y, s.kedudukan.z);
  const tapak = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.6, 0.6, 8), batuPutih);
  tapak.position.y = 0.3; g.add(tapak);
  const tapak2 = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 3.8, 0.35, 8), batuPutih);
  tapak2.position.y = 0.75; g.add(tapak2);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const tiang = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 3.4, 8), batuPutih);
    tiang.position.set(Math.cos(a) * 3, 2.6, Math.sin(a) * 3); g.add(tiang);
  }
  const bumbung = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.5, 0.45, 8), batuPutih);
  bumbung.position.y = 4.5; g.add(bumbung);
  const kubah = new THREE.Mesh(new THREE.SphereGeometry(2.6, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshLambertMaterial({ color: s.warna }));
  kubah.position.y = 4.7; g.add(kubah);
  const puncak = new THREE.Mesh(new THREE.ConeGeometry(0.25, 1.2, 8), new THREE.MeshLambertMaterial({ color: '#D4A017' }));
  puncak.position.y = 7.8; g.add(puncak);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

  // Gelang bercahaya di tanah: kawasan masuk stesen
  const gelang = new THREE.Mesh(new THREE.RingGeometry(4.8, 5.3, 40).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ color: s.warna, transparent: true, opacity: 0.55 }));
  gelang.position.y = 0.08; g.add(gelang);
  s.gelang = gelang;

  teksturIkon(s.ikon, s.warna).then((t) => {
    const ikon = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthWrite: false }));
    ikon.scale.set(2.4, 2.4, 1); ikon.position.y = 10; g.add(ikon); s.ikonSprite = ikon;
  });
  const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: teksturLabel(s.nama), depthWrite: false }));
  label.scale.set(6, 1.125, 1); label.position.y = 8.6; g.add(label);
  adegan.add(g);
}

// ---------- Avatar: pengembara berjubah ----------
const avatar = new THREE.Group();
const bahanJubah = new THREE.MeshLambertMaterial({ color: '#1E3A5F' });
const bahanEmas = new THREE.MeshLambertMaterial({ color: '#C8962E' });
const tubuh = new THREE.Group();
avatar.add(tubuh);
const jubah = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.62, 1.5, 10), bahanJubah);
jubah.position.y = 0.78; tubuh.add(jubah);
const bahu = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), bahanJubah);
bahu.scale.set(1.1, 0.7, 0.9); bahu.position.y = 1.5; tubuh.add(bahu);
const hud = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), bahanJubah);
hud.scale.set(1, 1.12, 1.05); hud.position.set(0, 1.92, -0.02); tubuh.add(hud);
const jubahHud = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.7, 10, 1, true), bahanJubah);
jubahHud.position.set(0, 1.62, -0.05); tubuh.add(jubahHud); // hud jatuh ke bahu
// Bayang dalam hud: wajah tidak kelihatan
const bayangWajah = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), new THREE.MeshBasicMaterial({ color: '#0B0F17' }));
bayangWajah.scale.set(1, 1.1, 0.5); bayangWajah.position.set(0, 1.88, 0.2); tubuh.add(bayangWajah);
const kelimHud = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.035, 6, 16), bahanEmas);
kelimHud.position.set(0, 1.88, 0.23); kelimHud.scale.set(1, 1.15, 1); tubuh.add(kelimHud);
const tali = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.04, 6, 20), bahanEmas);
tali.rotation.x = Math.PI / 2; tali.position.y = 1.05; tubuh.add(tali);
const kelim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.045, 6, 24), bahanEmas);
kelim.rotation.x = Math.PI / 2; kelim.position.y = 0.05; tubuh.add(kelim);
const beg = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.55, 0.22), new THREE.MeshLambertMaterial({ color: '#7A5230' }));
beg.position.set(0, 1.25, -0.42); tubuh.add(beg);
// Tongkat dengan cahaya di hujung
const tongkat = new THREE.Group();
const kayuTongkat = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.1, 6), new THREE.MeshLambertMaterial({ color: '#5B3A1E' }));
kayuTongkat.position.y = 1.05; tongkat.add(kayuTongkat);
const cahaya = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), new THREE.MeshBasicMaterial({ color: '#5EEAD4' }));
cahaya.position.y = 2.2; tongkat.add(cahaya);
const lampu = new THREE.PointLight('#5EEAD4', 1.2, 5);
lampu.position.y = 2.2; tongkat.add(lampu);
tongkat.position.set(0.55, 0, 0.1);
tubuh.add(tongkat);
avatar.traverse((o) => { if (o.isMesh && o !== cahaya) o.castShadow = true; });
avatar.position.set(sampelLaluan[0].x, 0, sampelLaluan[0].z);
avatar.position.y = tinggiTanah(avatar.position.x, avatar.position.z);
adegan.add(avatar);

// Penanda destinasi
const penanda = new THREE.Mesh(new THREE.RingGeometry(0.35, 0.55, 24).rotateX(-Math.PI / 2),
  new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 }));
penanda.visible = false; adegan.add(penanda);

// ---------- Kawalan: tekan untuk berjalan, seret untuk pusing kamera ----------
let sasaran = null;
let arahAvatar = Math.PI; // menghadap -z (ke arah stesen)
let yaw = 0;              // kamera di belakang avatar
let pitch = 0.38;
let yawIso = Math.PI / 4;
const penunjuk = { aktif: false, x: 0, y: 0, mula: 0, seret: false };
const pemancar = new THREE.Raycaster();

kanvas.addEventListener('pointerdown', (e) => {
  Object.assign(penunjuk, { isoDx: 0, aktif: true, x: e.clientX, y: e.clientY, mula: performance.now(), seret: false });
  kanvas.setPointerCapture(e.pointerId);
});
kanvas.addEventListener('pointermove', (e) => {
  if (!penunjuk.aktif) return;
  const dx = e.clientX - penunjuk.x; const dy = e.clientY - penunjuk.y;
  if (!penunjuk.seret && Math.hypot(dx, dy) > 8) penunjuk.seret = true;
  if (penunjuk.seret) {
    if (modIso) { // 2.5D: seret untuk pusing pandangan 90 darjah setiap kali
      penunjuk.isoDx = (penunjuk.isoDx || 0) + dx;
      if (Math.abs(penunjuk.isoDx) > 80) { yawIso += Math.sign(penunjuk.isoDx) * Math.PI / 2; penunjuk.isoDx = 0; }
    } else {
      yaw -= dx * 0.006;
      pitch = Math.min(0.9, Math.max(0.12, pitch + dy * 0.003));
    }
    penunjuk.x = e.clientX; penunjuk.y = e.clientY;
  }
});
kanvas.addEventListener('pointerup', (e) => {
  if (penunjuk.aktif && !penunjuk.seret) {
    const r = kanvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    pemancar.setFromCamera(ndc, kamera);
    const kena = pemancar.intersectObject(tanah)[0];
    if (kena && Math.hypot(kena.point.x, kena.point.z) < 60) {
      sasaran = kena.point.clone();
      penanda.position.set(sasaran.x, tinggiTanah(sasaran.x, sasaran.z) + 0.1, sasaran.z);
      penanda.visible = true;
      sembunyiPetunjuk();
    }
  }
  penunjuk.aktif = false;
});
let petunjukDisorok = false;
function sembunyiPetunjuk() {
  if (petunjukDisorok) return;
  petunjukDisorok = true;
  setTimeout(() => { document.getElementById('petunjuk').style.opacity = '0'; }, 2500);
}

// Warna jubah (contoh penyesuaian avatar; dalam aplikasi sebenar boleh dibuka dengan XP)
document.querySelectorAll('.jubah button').forEach((b) => b.addEventListener('click', () => {
  bahanJubah.color.set(b.dataset.warna);
  document.querySelectorAll('.jubah button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
}));

// Kualiti: rendah untuk telefon lemah (tiada bayang, resolusi lebih rendah)
const butangKualiti = document.getElementById('kualiti');
function tetapKualiti(tinggi) {
  kualitiTinggi = tinggi;
  penyusun.shadowMap.enabled = tinggi;
  adegan.traverse((o) => { if (o.material) o.material.needsUpdate = true; });
  mRumput.visible = tinggi;
  butangKualiti.textContent = `Kualiti: ${tinggi ? 'Tinggi' : 'Rendah'}`;
  saizSemula();
}
butangKualiti.addEventListener('click', () => tetapKualiti(!kualitiTinggi));

// ---------- Panel stesen ----------
const panel = document.getElementById('panel');
let stesenAktif = null;
function kemasPanel(s) {
  if (s === stesenAktif) return;
  stesenAktif = s;
  if (!s) { panel.hidden = true; return; }
  panel.style.setProperty('--warna', s.warna);
  document.getElementById('panel-nama').textContent = s.nama;
  document.getElementById('panel-ket').textContent = s.ket;
  const ikon = document.getElementById('panel-ikon');
  ikon.style.backgroundColor = s.warna;
  ikon.style.webkitMaskImage = ikon.style.maskImage = `url("../assets/icons/${s.ikon}.svg")`;
  ikon.setAttribute('aria-label', `Ikon ${s.nama}`);
  document.getElementById('panel-pautan').href = `../#/tokoh/butiran?id=${s.id}`;
  panel.hidden = false;
}

// ---------- Saiz ----------
function saizSemula() {
  const w = window.innerWidth; const h = window.innerHeight;
  penyusun.setPixelRatio(Math.min(window.devicePixelRatio, kualitiTinggi ? 1.75 : 1));
  penyusun.setSize(w, h, false);
  kamera3d.aspect = w / h;
  kamera3d.fov = w < h ? 62 : 52;
  kamera3d.updateProjectionMatrix();
  const a = w / h;
  const tinggiIso = w < h ? ZUM_ISO : ZUM_ISO * 0.8;
  Object.assign(kameraIso, { left: -tinggiIso * a, right: tinggiIso * a, top: tinggiIso, bottom: -tinggiIso });
  kameraIso.updateProjectionMatrix();
}
window.addEventListener('resize', saizSemula);
saizSemula();

// ---------- Gelung animasi ----------
const jam = new THREE.Clock();
const kurangGerak = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let langkah = 0;
let bingkai = 0; let masaFps = 0; let lemah = 0; let autoDiubah = false;
const elFps = document.getElementById('fps');
const sasaranKamera = new THREE.Vector3();
const lihat = new THREE.Vector3();

function gelung() {
  const dt = Math.min(0.05, jam.getDelta());
  const t = jam.elapsedTime;

  // Gerak avatar
  let berjalan = false;
  if (sasaran) {
    const dx = sasaran.x - avatar.position.x; const dz = sasaran.z - avatar.position.z;
    const d = Math.hypot(dx, dz);
    if (d < 0.15) { sasaran = null; penanda.visible = false; } else {
      berjalan = true;
      const laju = 4.2 * dt;
      avatar.position.x += (dx / d) * Math.min(laju, d);
      avatar.position.z += (dz / d) * Math.min(laju, d);
      const arahBaru = Math.atan2(dx, dz);
      let beza = arahBaru - arahAvatar;
      beza = Math.atan2(Math.sin(beza), Math.cos(beza));
      arahAvatar += beza * Math.min(1, dt * 10);
    }
  }
  avatar.position.y = THREE.MathUtils.lerp(avatar.position.y, tinggiTanah(avatar.position.x, avatar.position.z), Math.min(1, dt * 15));
  avatar.rotation.y = arahAvatar;
  if (berjalan && !kurangGerak) {
    langkah += dt * 11;
    tubuh.position.y = Math.abs(Math.sin(langkah)) * 0.08;
    tubuh.rotation.z = Math.sin(langkah) * 0.04;
    tongkat.rotation.x = Math.sin(langkah) * 0.18;
  } else {
    tubuh.position.y *= 0.85; tubuh.rotation.z *= 0.85; tongkat.rotation.x *= 0.85;
    if (!kurangGerak) tubuh.scale.y = 1 + Math.sin(t * 2) * 0.008; // bernafas
  }
  cahaya.rotation.y = t * 2;
  lampu.intensity = 1 + Math.sin(t * 3) * 0.25;
  if (penanda.visible) penanda.scale.setScalar(1 + Math.sin(t * 6) * 0.12);

  if (modIso) {
    // Kamera 2.5D: ikut avatar dari atas serong, sudut tetap
    sasaranKamera.set(avatar.position.x + Math.sin(yawIso) * 90, avatar.position.y + 95, avatar.position.z + Math.cos(yawIso) * 90);
    kamera.position.lerp(sasaranKamera, Math.min(1, dt * 6));
    lihat.copy(kamera.position).sub(sasaranKamera).add(avatar.position);
    kamera.lookAt(lihat.x, lihat.y + 1, lihat.z);
  } else {
  // Kamera orang ketiga
  const jarakKamera = 8.5;
  sasaranKamera.set(
    avatar.position.x + Math.sin(yaw) * Math.cos(pitch) * jarakKamera,
    avatar.position.y + 1.6 + Math.sin(pitch) * jarakKamera,
    avatar.position.z + Math.cos(yaw) * Math.cos(pitch) * jarakKamera);
  const lantai = tinggiTanah(sasaranKamera.x, sasaranKamera.z) + 1;
  if (sasaranKamera.y < lantai) sasaranKamera.y = lantai;
  kamera.position.lerp(sasaranKamera, Math.min(1, dt * 6));
  lihat.set(avatar.position.x - Math.sin(yaw) * 3, avatar.position.y + 1.6, avatar.position.z - Math.cos(yaw) * 3);
  kamera.lookAt(lihat);
  }

  // Bayang mengikut avatar
  matahari.position.set(avatar.position.x + 25, avatar.position.y + 40, avatar.position.z + 15);
  matahari.target.position.copy(avatar.position);

  // Stesen: ikon terapung, gelang berdenyut, panel bila dekat
  let dekat = null;
  for (const s of STESEN) {
    if (s.ikonSprite && !kurangGerak) s.ikonSprite.position.y = 10 + Math.sin(t * 1.5) * 0.3;
    s.gelang.material.opacity = 0.4 + Math.sin(t * 3) * 0.15;
    if (Math.hypot(s.kedudukan.x - avatar.position.x, s.kedudukan.z - avatar.position.z) < 5.3) dekat = s;
  }
  kemasPanel(dekat);

  if (!kurangGerak) awan.children.forEach((a, i) => { a.position.x += dt * (0.4 + (i % 3) * 0.15); if (a.position.x > 70) a.position.x = -70; });
  bahanAir.emissiveIntensity = 0.22 + Math.sin(t * 1.3) * 0.06;

  penyusun.render(adegan, kamera);

  bingkai++; masaFps += dt;
  if (masaFps >= 1) {
    const fps = Math.round(bingkai / masaFps);
    elFps.textContent = `${fps} FPS`;
    // Turun kualiti secara automatik sekali sahaja jika telefon lemah (3 saat berturut di bawah 24 FPS)
    if (!autoDiubah && t < 15) { lemah = fps < 24 ? lemah + 1 : 0; if (lemah >= 3 && kualitiTinggi) { autoDiubah = true; tetapKualiti(false); } }
    bingkai = 0; masaFps = 0;
  }
  requestAnimationFrame(gelung);
}
gelung();

// Untuk ujian automatik sahaja
window.__dunia = { avatar, STESEN, jalanKe: (x, z) => { sasaran = new THREE.Vector3(x, 0, z); } };

// ---------- Tukar pandangan 3D / 2.5D ----------
const butangPandangan = document.getElementById('pandangan');
butangPandangan.addEventListener('click', () => {
  modIso = !modIso;
  kamera = modIso ? kameraIso : kamera3d;
  awan.visible = !modIso; // awan menghalang pandangan dari atas
  adegan.fog.near = modIso ? 130 : 35;
  adegan.fog.far = modIso ? 220 : 110;
  if (modIso) kameraIso.position.set(avatar.position.x + Math.sin(yawIso) * 90, avatar.position.y + 95, avatar.position.z + Math.cos(yawIso) * 90);
  butangPandangan.textContent = modIso ? 'Tukar ke 3D' : 'Tukar ke 2.5D';
  document.getElementById('petunjuk').textContent = modIso
    ? 'Tekan tanah untuk berjalan · Seret ke tepi untuk pusing peta'
    : 'Tekan tanah untuk berjalan · Seret untuk pusing kamera';
  document.getElementById('petunjuk').style.opacity = '1';
  setTimeout(() => { document.getElementById('petunjuk').style.opacity = '0'; }, 3500);
});
window.__dunia.tukarPandangan = () => butangPandangan.click();
