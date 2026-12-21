const EVENT_IMAGES = [
  '/images/event-seminar.jpg',
  '/images/event-workshop.jpg',
  '/images/event-meetup.jpg',
];

const BULAN_SINGKAT = [
  'JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN',
  'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES',
];

const BULAN_PENUH = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export function getEventImage(ev, index = 0) {
  const rawId = Number(ev?.id ?? index + 1);
  const idx = Number.isFinite(rawId) && rawId > 0 ? (rawId - 1) % EVENT_IMAGES.length : index % EVENT_IMAGES.length;
  return EVENT_IMAGES[idx];
}

export function getEventCategory(ev) {
  const nama = (ev?.namaEvent || '').toLowerCase();
  if (nama.includes('seminar') || nama.includes('konferensi')) return 'SEMINAR';
  if (nama.includes('workshop') || nama.includes('pelatihan') || nama.includes('bootcamp')) return 'WORKSHOP';
  if (nama.includes('meetup') || nama.includes('komunitas')) return 'MEETUP';
  if (nama.includes('konser') || nama.includes('musik')) return 'KONSER';
  return 'ACARA';
}

export function parseTanggal(tgl) {
  if (!tgl) return null;
  const parts = String(tgl).slice(0, 10).split('-').map(Number);
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    return { tahun: parts[0], bulan: parts[1] - 1, hari: parts[2] };
  }
  const d = new Date(tgl);
  if (Number.isNaN(d.getTime())) return null;
  return { tahun: d.getFullYear(), bulan: d.getMonth(), hari: d.getDate() };
}

export function formatDateParts(tgl) {
  const p = parseTanggal(tgl);
  if (!p) return { bulan: '—', hari: '—', tahun: '—' };
  return {
    bulan: BULAN_SINGKAT[p.bulan] || '—',
    hari: String(p.hari),
    tahun: String(p.tahun),
  };
}

export function formatTanggalPendek(tgl) {
  const p = parseTanggal(tgl);
  if (!p) return tgl || '—';
  return `${p.hari} ${BULAN_SINGKAT[p.bulan]} ${p.tahun}`;
}

export function formatTanggalPanjang(tgl) {
  const p = parseTanggal(tgl);
  if (!p) return tgl || '—';
  return `${p.hari} ${BULAN_PENUH[p.bulan]} ${p.tahun}`;
}

export function formatRentangTanggal(events) {
  const valid = (events || [])
    .map((e) => ({ raw: e.tanggal, p: parseTanggal(e.tanggal) }))
    .filter((x) => x.p)
    .sort((a, b) => String(a.raw).localeCompare(String(b.raw)));

  if (valid.length === 0) return 'Jadwal Acara 2026';
  const pertama = valid[0].p;
  const terakhir = valid[valid.length - 1].p;
  if (valid.length === 1 || (pertama.bulan === terakhir.bulan && pertama.hari === terakhir.hari)) {
    return `${pertama.hari} ${BULAN_PENUH[pertama.bulan]} ${pertama.tahun}`;
  }
  return `${BULAN_PENUH[pertama.bulan]} ${pertama.hari} – ${BULAN_PENUH[terakhir.bulan]} ${terakhir.hari}`;
}

export function formatRupiah(angka) {
  if (angka === undefined || angka === null || angka === '') return 'Gratis';
  if (Number(angka) === 0) return 'Gratis';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(angka);
}

export function getNamaBulan(bulanIndex) {
  return BULAN_PENUH[bulanIndex] || '';
}
