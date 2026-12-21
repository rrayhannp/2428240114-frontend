import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { api, qs } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useApi } from '../useApi.js';
import BuyTicketDialog from '../components/BuyTicketDialog.jsx';
import ErrorBox from '../components/ErrorBox.jsx';
import EventCalendar from '../components/EventCalendar.jsx';
import EventFormDialog from '../components/EventFormDialog.jsx';
import Pagination from '../components/Pagination.jsx';
import {
  formatDateParts,
  formatRentangTanggal,
  formatRupiah,
  formatTanggalPendek,
  getEventCategory,
  getEventImage,
} from '../utils/eventFormat.js';

const SORT = [
  { value: 'tanggal', label: 'Tanggal terdekat' },
  { value: '-tanggal', label: 'Tanggal terjauh' },
  { value: 'namaEvent', label: 'Nama A–Z' },
  { value: '-namaEvent', label: 'Nama Z–A' },
  { value: 'hargaTiket', label: 'Harga termurah' },
  { value: '-hargaTiket', label: 'Harga termahal' },
  { value: '-kuota', label: 'Kuota terbanyak' },
];

function urutkanDaftar(daftar, sort) {
  const turun = sort.startsWith('-');
  const kolom = turun ? sort.slice(1) : sort;
  return [...daftar].sort((a, b) => {
    const va = a[kolom] ?? '';
    const vb = b[kolom] ?? '';
    const hasil =
      typeof va === 'number' && typeof vb === 'number'
        ? va - vb
        : String(va).localeCompare(String(vb), 'id');
    return turun ? -hasil : hasil;
  });
}

function IconCalendar() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

function IconTicket() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
      <path d="M13 5v2M13 17v2M13 11v2" />
    </svg>
  );
}

export default function Events() {
  const { user, punyaRole } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [form, setForm] = useState(null);
  const [beliEvent, setBeliEvent] = useState(null);
  const [suksesBeli, setSuksesBeli] = useState(null);
  const [aksiError, setAksiError] = useState(null);
  const [slideIdx, setSlideIdx] = useState(0);

  // Hanya admin yang dapat menambah, mengubah, dan menghapus event
  const isAdmin = punyaRole('admin');

  const q = {
    page: params.get('page') || '1',
    limit: params.get('limit') || '10',
    sort: params.get('sort') || 'tanggal',
    kota: params.get('kota') || '',
  };
  const [kotaInput, setKotaInput] = useState(q.kota);

  useEffect(() => setKotaInput(q.kota), [q.kota]);

  const { data, error, loading, reload } = useApi(`/events${qs({ kota: q.kota })}`);
  const { data: semuaData, reload: reloadSemua } = useApi('/events');

  const setQ = (perubahan) => {
    const baru = { ...q, ...perubahan };
    if (!('page' in perubahan)) baru.page = '1';
    setParams(Object.fromEntries(Object.entries(baru).filter(([, v]) => v !== '')));
  };

  const semuaEvent = useMemo(() => {
    if (!semuaData) return [];
    if (Array.isArray(semuaData)) return semuaData;
    return Array.isArray(semuaData.data) ? semuaData.data : [];
  }, [semuaData]);

  const { baris, page, totalPages, total } = useMemo(() => {
    if (!data) return { baris: [], page: 1, totalPages: 1, total: 0 };

    if (!Array.isArray(data) && Array.isArray(data.data)) {
      return {
        baris: data.data,
        page: data.page ?? 1,
        totalPages: data.totalPages ?? 1,
        total: data.total ?? data.data.length,
      };
    }

    const semua = Array.isArray(data) ? urutkanDaftar(data, q.sort) : [];
    const perHalaman = Math.max(1, Number(q.limit) || 10);
    const totalData = semua.length;
    const jumlahHalaman = Math.max(1, Math.ceil(totalData / perHalaman));
    const halamanAktif = Math.min(Math.max(1, Number(q.page) || 1), jumlahHalaman);
    const mulai = (halamanAktif - 1) * perHalaman;

    return {
      baris: semua.slice(mulai, mulai + perHalaman),
      page: halamanAktif,
      totalPages: jumlahHalaman,
      total: totalData,
    };
  }, [data, q.sort, q.limit, q.page]);

  useEffect(() => {
    if (!loading && Number(q.page) > totalPages) {
      setQ({ page: String(totalPages) });
    }
  }, [loading, q.page, totalPages]);

  const totalSlide = semuaEvent.length;
  const aktifIdx = totalSlide > 0 ? slideIdx % totalSlide : 0;
  const heroEvent = totalSlide > 0 ? semuaEvent[aktifIdx] : null;
  const prevEvent =
    totalSlide > 1 ? semuaEvent[(aktifIdx - 1 + totalSlide) % totalSlide] : null;
  const nextEvent =
    totalSlide > 1 ? semuaEvent[(aktifIdx + 1) % totalSlide] : null;

  const mulaiBeli = (ev) => {
    if (!user) {
      navigate('/login', { state: { from: '/events' } });
      return;
    }
    setSuksesBeli(null);
    setBeliEvent(ev);
  };

  const selesaiBeli = (order) => {
    setBeliEvent(null);
    setSuksesBeli(order);
    reload();
    reloadSemua();
  };

  const simpan = async (body) => {
    setAksiError(null);
    if (form.mode === 'edit') {
      const id = form.event._id ?? form.event.id;
      await api(`/events/${id}`, { method: 'PUT', body });
    } else {
      await api('/events', { method: 'POST', body });
    }
    setForm(null);
    reload();
    reloadSemua();
  };

  const hapus = async (ev) => {
    const id = ev._id ?? ev.id;
    if (!window.confirm(`Hapus event "${ev.namaEvent}"?`)) return;
    setAksiError(null);
    try {
      await api(`/events/${id}`, { method: 'DELETE' });
      reload();
      reloadSemua();
    } catch (err) {
      setAksiError(err);
    }
  };

  const adaFilterAktif =
    q.kota !== '' || q.sort !== 'tanggal' || q.limit !== '10' || q.page !== '1';

  return (
    <>
      <section className="hero-stage">
        <div className="hero-inner">
          <p className="hero-kicker">· AcaraStage Featured Events ·</p>
          <h1 className="hero-heading">{formatRentangTanggal(semuaEvent)}</h1>

          {heroEvent ? (
            <>
              <div className="hero-carousel">
                {prevEvent ? (
                  <button
                    type="button"
                    className="hero-peek"
                    aria-label={`Sebelumnya: ${prevEvent.namaEvent}`}
                    onClick={() =>
                      setSlideIdx((i) => (i - 1 + totalSlide) % totalSlide)
                    }
                  >
                    <img
                      src={getEventImage(prevEvent)}
                      alt={prevEvent.namaEvent}
                    />
                    <div className="hero-peek-overlay">
                      <span className="hero-peek-title">
                        {prevEvent.namaEvent}
                      </span>
                    </div>
                  </button>
                ) : (
                  <div />
                )}

                <div className="hero-ticket-wrap">
                  {totalSlide > 1 && (
                    <button
                      type="button"
                      className="carousel-btn prev"
                      aria-label="Event sebelumnya"
                      onClick={() =>
                        setSlideIdx((i) => (i - 1 + totalSlide) % totalSlide)
                      }
                    >
                      ‹
                    </button>
                  )}

                  <article className="hero-ticket">
                    <div className="hero-ticket-body">
                      <div>
                        <div className="ticket-kicker">
                          {getEventCategory(heroEvent)} ·{' '}
                          {heroEvent.alamat?.kota || heroEvent.kota}
                        </div>
                        <h2 className="hero-ticket-title">
                          {heroEvent.namaEvent}
                        </h2>
                        <p className="hero-ticket-sub">
                          {heroEvent.alamat?.jalan || heroEvent.kota}
                        </p>

                        <div className="ticket-meta">
                          <span className="ticket-meta-item">
                            <IconCalendar />
                            <span>{formatTanggalPendek(heroEvent.tanggal)}</span>
                          </span>
                          <span className="ticket-meta-item">
                            <IconTicket />
                            <span className="mono">
                              {formatRupiah(heroEvent.hargaTiket)}
                            </span>
                          </span>
                        </div>
                      </div>

                      <div className="hero-ticket-actions">
                        {isAdmin ? (
                          <>
                            <button
                              type="button"
                              className="btn utama"
                              onClick={() =>
                                setForm({ mode: 'edit', event: heroEvent })
                              }
                            >
                              Ubah Event
                            </button>
                            <Link
                              to={`/events/${heroEvent._id ?? heroEvent.id}`}
                              className="link-detail"
                            >
                              Lihat Detail
                            </Link>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="btn utama"
                              disabled={heroEvent.kuota <= 0}
                              onClick={() => mulaiBeli(heroEvent)}
                            >
                              {heroEvent.kuota > 0 ? 'Beli Tiket' : 'Tiket Habis'}
                            </button>
                            <Link
                              to={`/events/${heroEvent._id ?? heroEvent.id}`}
                              className="link-detail"
                            >
                              Lihat Detail
                            </Link>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="hero-ticket-stub">
                      <img
                        src={getEventImage(heroEvent, aktifIdx)}
                        alt={heroEvent.namaEvent}
                      />
                    </div>
                  </article>

                  {totalSlide > 1 && (
                    <button
                      type="button"
                      className="carousel-btn next"
                      aria-label="Event berikutnya"
                      onClick={() => setSlideIdx((i) => (i + 1) % totalSlide)}
                    >
                      ›
                    </button>
                  )}
                </div>

                {nextEvent ? (
                  <button
                    type="button"
                    className="hero-peek"
                    aria-label={`Berikutnya: ${nextEvent.namaEvent}`}
                    onClick={() => setSlideIdx((i) => (i + 1) % totalSlide)}
                  >
                    <img
                      src={getEventImage(nextEvent)}
                      alt={nextEvent.namaEvent}
                    />
                    <div className="hero-peek-overlay">
                      <span className="hero-peek-title">
                        {nextEvent.namaEvent}
                      </span>
                    </div>
                  </button>
                ) : (
                  <div />
                )}
              </div>

              {totalSlide > 1 && (
                <div className="carousel-dots" role="tablist">
                  {semuaEvent.map((ev, i) => (
                    <button
                      key={ev._id ?? ev.id}
                      type="button"
                      className={`carousel-dot ${i === aktifIdx ? 'active' : ''}`}
                      aria-label={`Pilih ${ev.namaEvent}`}
                      onClick={() => setSlideIdx(i)}
                    />
                  ))}
                </div>
              )}
            </>
          ) : (
            <p className="kosong" style={{ color: 'rgba(255,255,255,0.7)' }}>
              {loading ? 'Memuat acara unggulan…' : 'Belum ada acara unggulan.'}
            </p>
          )}
        </div>
      </section>

      <section className="section-paper">
        <div className="container">
          <div className="section-head">
            <h2>Daftar Event Mendatang</h2>
            <p>
              Temukan jadwal seminar, workshop, dan meetup pilihan di berbagai
              kota.
            </p>
          </div>

          {suksesBeli && (
            <div className="success-box" role="status">
              <div>
                <b>Pembelian tiket berhasil.</b> Kode tiket{' '}
                <span className="mono">{suksesBeli.kodeTiket}</span> untuk{' '}
                <b>{suksesBeli.namaEvent}</b> ({suksesBeli.jumlah} tiket ·{' '}
                {formatRupiah(suksesBeli.totalHarga)}).
              </div>
              <Link to="/profil" className="link-detail">
                Lihat di Akun
              </Link>
            </div>
          )}

          <form
            className="filter-bar"
            onSubmit={(e) => {
              e.preventDefault();
              setQ({ kota: kotaInput.trim() });
            }}
          >
            <label className="field">
              <span>Kota</span>
              <input
                value={kotaInput}
                placeholder="Cari kota (mis. Palembang)"
                onChange={(e) => setKotaInput(e.target.value)}
                onBlur={() =>
                  kotaInput.trim() !== q.kota &&
                  setQ({ kota: kotaInput.trim() })
                }
              />
            </label>

            <label className="field">
              <span>Urutkan</span>
              <select
                value={q.sort}
                onChange={(e) => setQ({ sort: e.target.value })}
              >
                {SORT.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="field">
              <span>Tampil</span>
              <select
                value={q.limit}
                onChange={(e) => setQ({ limit: e.target.value })}
              >
                {['2', '5', '10', '25'].map((n) => (
                  <option key={n} value={n}>
                    {n} / hal
                  </option>
                ))}
              </select>
            </label>

            {(adaFilterAktif || isAdmin) && (
              <div className="filter-actions">
                {adaFilterAktif && (
                  <button
                    type="button"
                    className="btn tipis"
                    onClick={() => setParams({})}
                  >
                    Reset
                  </button>
                )}
                {isAdmin && (
                  <button
                    type="button"
                    className="btn utama"
                    onClick={() => setForm({ mode: 'create' })}
                  >
                    + Tambah Event
                  </button>
                )}
              </div>
            )}
          </form>

          <ErrorBox error={error} />
          <ErrorBox error={aksiError} />

          <div className="event-list">
            {baris.map((ev, index) => {
              const id = ev._id ?? ev.id;
              const { bulan, hari, tahun } = formatDateParts(ev.tanggal);
              const kota = ev.alamat?.kota || ev.kota || '—';
              const jalan = ev.alamat?.jalan;
              return (
                <article key={id} className="event-row">
                  <div className="date-block">
                    <div className="date-top">
                      <div className="date-month">{bulan}</div>
                      <div className="date-day">{hari}</div>
                      <div className="date-year">{tahun}</div>
                    </div>
                    <div className="date-bottom mono">
                      {formatRupiah(ev.hargaTiket)}
                    </div>
                  </div>

                  <div className="event-info">
                    <div className="event-kicker">
                      {getEventCategory(ev)} · {kota} · SISA {ev.kuota} TIKET
                    </div>
                    <h3 className="event-title">
                      <Link to={`/events/${id}`}>{ev.namaEvent}</Link>
                    </h3>
                    <p className="event-sub">
                      {jalan ? `${jalan}, ${kota}` : kota}
                    </p>
                    <div className="event-actions">
                      {isAdmin ? (
                        <>
                          <button
                            type="button"
                            className="btn utama kecil"
                            onClick={() => setForm({ mode: 'edit', event: ev })}
                          >
                            Ubah
                          </button>
                          <button
                            type="button"
                            className="btn bahaya kecil"
                            onClick={() => hapus(ev)}
                          >
                            Hapus
                          </button>
                          <Link to={`/events/${id}`} className="link-detail">
                            Lihat Detail
                          </Link>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="btn utama kecil"
                            disabled={ev.kuota <= 0}
                            onClick={() => mulaiBeli(ev)}
                          >
                            {ev.kuota > 0 ? 'Beli Tiket' : 'Habis'}
                          </button>
                          <Link to={`/events/${id}`} className="link-detail">
                            Lihat Detail
                          </Link>
                        </>
                      )}
                    </div>
                  </div>

                  <Link
                    to={`/events/${id}`}
                    className="ticket-thumb"
                    aria-label={ev.namaEvent}
                  >
                    <img
                      src={getEventImage(ev, index)}
                      alt={ev.namaEvent}
                      loading="lazy"
                    />
                  </Link>
                </article>
              );
            })}

            {loading && <p className="kosong">Memuat daftar event…</p>}
            {!loading && !error && baris.length === 0 && (
              <p className="kosong">Tidak ada event yang cocok.</p>
            )}
          </div>

          {!loading && !error && (
            <Pagination
              page={page}
              totalPages={totalPages}
              total={total}
              onChange={(p) => setQ({ page: String(p) })}
            />
          )}
        </div>
      </section>

      <EventCalendar events={semuaEvent} />

      {form && isAdmin && (
        <EventFormDialog
          title={form.mode === 'edit' ? 'Ubah Event' : 'Tambah Event'}
          initial={form.event}
          onSubmit={simpan}
          onClose={() => setForm(null)}
        />
      )}

      {beliEvent && (
        <BuyTicketDialog
          event={beliEvent}
          onSuccess={selesaiBeli}
          onClose={() => setBeliEvent(null)}
        />
      )}
    </>
  );
}
