import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import {
  formatRupiah,
  formatTanggalPendek,
  getNamaBulan,
  parseTanggal,
} from '../utils/eventFormat.js';

const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export default function EventCalendar({ events }) {
  const awal = useMemo(() => {
    const valid = (events || [])
      .map((e) => parseTanggal(e.tanggal))
      .filter(Boolean);
    if (valid.length > 0) return { tahun: valid[0].tahun, bulan: valid[0].bulan };
    return { tahun: 2026, bulan: 11 };
  }, [events]);

  const [cursor, setCursor] = useState(null);
  const aktif = cursor || awal;

  const pindahBulan = (delta) => {
    const d = new Date(aktif.tahun, aktif.bulan + delta, 1);
    setCursor({ tahun: d.getFullYear(), bulan: d.getMonth() });
  };

  const eventBulanIni = useMemo(() => {
    const map = new Map();
    const list = [];
    for (const ev of events || []) {
      const p = parseTanggal(ev.tanggal);
      if (p && p.tahun === aktif.tahun && p.bulan === aktif.bulan) {
        const arr = map.get(p.hari) || [];
        arr.push(ev);
        map.set(p.hari, arr);
        list.push(ev);
      }
    }
    return { map, list };
  }, [events, aktif.tahun, aktif.bulan]);

  const hariPertama = new Date(aktif.tahun, aktif.bulan, 1).getDay();
  const jumlahHari = new Date(aktif.tahun, aktif.bulan + 1, 0).getDate();

  const sel = [];
  for (let i = 0; i < hariPertama; i++) sel.push(null);
  for (let h = 1; h <= jumlahHari; h++) sel.push(h);

  return (
    <section className="section-stone" id="kalender">
      <div className="container">
        <div className="calendar-layout">
          <div className="calendar-copy">
            <h2>Kalender Event</h2>
            <p>
              Lihat jadwal lengkap seluruh acara sepanjang tahun. Pilih tanggal
              yang disorot untuk langsung membuka detail acara.
            </p>
          </div>

          <div className="calendar-card">
            <div className="calendar-nav">
              <button
                type="button"
                className="btn tipis kecil"
                onClick={() => pindahBulan(-1)}
              >
                ‹
              </button>
              <span className="calendar-month-label">
                {getNamaBulan(aktif.bulan)} {aktif.tahun}
              </span>
              <button
                type="button"
                className="btn tipis kecil"
                onClick={() => pindahBulan(1)}
              >
                ›
              </button>
            </div>

            <div className="calendar-grid">
              {HARI.map((h) => (
                <div key={h} className="cal-dow">
                  {h}
                </div>
              ))}
              {sel.map((hari, idx) => {
                if (hari === null) {
                  return <div key={`e-${idx}`} className="cal-cell empty" />;
                }
                const daftar = eventBulanIni.map.get(hari);
                if (daftar && daftar.length > 0) {
                  const id = daftar[0]._id ?? daftar[0].id;
                  return (
                    <Link
                      key={hari}
                      to={`/events/${id}`}
                      className="cal-cell has-event"
                      title={daftar.map((x) => x.namaEvent).join(', ')}
                      style={{ textDecoration: 'none' }}
                    >
                      <span>{hari}</span>
                      <span className="cal-dot" />
                    </Link>
                  );
                }
                return (
                  <div key={hari} className="cal-cell">
                    {hari}
                  </div>
                );
              })}
            </div>

            <div className="calendar-mini-list">
              {eventBulanIni.list.length === 0 ? (
                <p className="redup" style={{ margin: 0, fontSize: '0.84rem' }}>
                  Belum ada jadwal acara di bulan {getNamaBulan(aktif.bulan)}{' '}
                  {aktif.tahun}.
                </p>
              ) : (
                eventBulanIni.list.map((ev) => {
                  const id = ev._id ?? ev.id;
                  return (
                    <Link
                      key={id}
                      to={`/events/${id}`}
                      className="calendar-mini-item"
                    >
                      <div>
                        <b style={{ display: 'block' }}>{ev.namaEvent}</b>
                        <span className="redup" style={{ fontSize: '0.78rem' }}>
                          {formatTanggalPendek(ev.tanggal)} ·{' '}
                          {ev.alamat?.kota || ev.kota}
                        </span>
                      </div>
                      <span className="mono" style={{ fontSize: '0.8rem' }}>
                        {formatRupiah(ev.hargaTiket)}
                      </span>
                    </Link>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
