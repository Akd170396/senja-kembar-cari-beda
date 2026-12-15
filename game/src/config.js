// Scene catalogue for Senja Kembar: names, time budgets and every hidden
// difference (panel coordinates, 600x460). The painters in paint.js draw the
// left picture plain and the right picture with exactly these changes.
export const PANEL_W = 600;
export const PANEL_H = 460;

export const SCENES = [
  {
    id: "harbor",
    name: "Babak 1 · Pelabuhan Senja",
    subtitle: "Perahu pulang, lentera menyala",
    seconds: 180,
    hints: 3,
    diffs: [
      { x: 452, y: 96, r: 38, label: "Matahari menyusut di lukisan kanan" },
      { x: 286, y: 64, r: 28, label: "Seekor camar hilang dari kawanan" },
      { x: 532, y: 150, r: 28, label: "Lampu mercusuar padam" },
      { x: 168, y: 286, r: 42, label: "Layar perahu berganti warna" },
      { x: 238, y: 214, r: 26, label: "Bendera tiang perahu hilang" },
      { x: 76, y: 196, r: 28, label: "Asap cerobong rumah berhenti" },
      { x: 402, y: 398, r: 28, label: "Pelampung merah hilang dari air" },
      { x: 96, y: 404, r: 30, label: "Tong di dermaga berganti warna" },
    ],
  },
  {
    id: "market",
    name: "Babak 2 · Pasar Lentera",
    subtitle: "Rempah, kain, kucing penjaga",
    seconds: 190,
    hints: 3,
    diffs: [
      { x: 516, y: 66, r: 34, label: "Bulan purnama menjadi sabit" },
      { x: 120, y: 128, r: 30, label: "Satu lentera gantung berganti warna" },
      { x: 300, y: 168, r: 32, label: "Papan tanda lapak berganti gambar" },
      { x: 150, y: 238, r: 44, label: "Garis tenda lapak berubah arah warna" },
      { x: 452, y: 382, r: 32, label: "Kucing penjaga lapak pergi" },
      { x: 238, y: 356, r: 36, label: "Tumpukan buah berganti warna" },
      { x: 386, y: 120, r: 28, label: "Satu bendera segitiga hilang" },
      { x: 66, y: 180, r: 28, label: "Jendela rumah menyala" },
      { x: 520, y: 270, r: 38, label: "Payung lapak berganti warna" },
    ],
  },
  {
    id: "tea",
    name: "Babak 3 · Kebun Teh Pagi",
    subtitle: "Kabut tipis di atas barisan hijau",
    seconds: 200,
    hints: 3,
    diffs: [
      { x: 96, y: 78, r: 36, label: "Awan menutup separuh matahari pagi" },
      { x: 330, y: 150, r: 28, label: "Seekor kupu-kupu hilang" },
      { x: 492, y: 150, r: 30, label: "Hiasan puncak pendopo hilang" },
      { x: 150, y: 282, r: 34, label: "Topi orang-orangan sawah berganti warna" },
      { x: 268, y: 392, r: 30, label: "Keranjang petik teh hilang" },
      { x: 428, y: 250, r: 38, label: "Buah merah di pohon hilang" },
      { x: 356, y: 286, r: 26, label: "Lentera gerbang padam" },
      { x: 96, y: 398, r: 36, label: "Rumpun bunga di barisan teh hilang" },
      { x: 540, y: 320, r: 28, label: "Rumah burung berganti warna" },
      { x: 330, y: 420, r: 28, label: "Satu batu pijakan jalan hilang" },
    ],
  },
  {
    id: "library",
    name: "Babak 4 · Perpustakaan Bintang",
    subtitle: "Buku tua dan teleskop",
    seconds: 210,
    hints: 3,
    diffs: [
      { x: 300, y: 92, r: 36, label: "Jarum jam dinding bergerak" },
      { x: 452, y: 300, r: 42, label: "Teleskop berganti warna" },
      { x: 128, y: 318, r: 38, label: "Benua di bola dunia berganti warna" },
      { x: 500, y: 404, r: 34, label: "Kucing tidur di karpet hilang" },
      { x: 180, y: 180, r: 38, label: "Satu buku tebal hilang dari rak" },
      { x: 96, y: 110, r: 38, label: "Bulan di jendela lengkung hilang" },
      { x: 356, y: 236, r: 32, label: "Kap lampu baca berganti warna" },
      { x: 250, y: 320, r: 36, label: "Satu anak tangga hilang" },
      { x: 548, y: 150, r: 34, label: "Daun tanaman gantung berkurang" },
      { x: 300, y: 420, r: 42, label: "Motif belah ketupat karpet hilang" },
      { x: 420, y: 150, r: 26, label: "Nyala lilin di rak padam" },
    ],
  },
];

export const SCORE = {
  find: 150,
  comboStep: 25,
  wrongSeconds: 4,
  hintCost: 75,
  timeBonusPerSecond: 2,
};
