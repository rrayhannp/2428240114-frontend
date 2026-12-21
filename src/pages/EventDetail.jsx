import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useApi } from '../useApi.js';
import BuyTicketDialog from '../components/BuyTicketDialog.jsx';
import ErrorBox from '../components/ErrorBox.jsx';
import EventFormDialog from '../components/EventFormDialog.jsx';
import {
  formatRupiah,
  formatTanggalPanjang,
  getEventCategory,
  getEventImage,
} from '../utils/eventFormat.js';

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, punyaRole } = useAuth();
  const { data: ev, error, loading, reload } = useApi(`/events/${id}`);
  const [editOpen, setEditOpen] = useState(false);
  const [beliOpen, setBeliOpen] = useState(false);
  const [suksesBeli, setSuksesBeli] = useState(null);
  const [aksiError, setAksiError] = useState(null);

  const isAdmin = punyaRole('admin');

  const simpan = async (body) => {
    setAksiError(null);
    await api(`/events/${id}`, { method: 'PUT', body });
    setEditOpen(false);
    reload();
  };

  const hapus = async () => {
    if (!window.confirm(`Hapus event "${ev?.namaEvent}"?`)) return;
    setAksiError(null);
    try {
      await api(`/events/${id}`, { method: 'DELETE' });
      navigate('/events');
    } catch (err) {
      setAksiError(err);
    }
  };

  const mulaiBeli = () => {
    if (!user) {
      navigate('/login', { state: { from: `/events/${id}` } });
      return;
    }
    setSuksesBeli(null);
    setBeliOpen(true);
  };

  return (
    <>
      <section className="page-banner">
        <div className="page-banner-inner">
          <div>
            <div className="page-banner-kicker">
              {ev
                ? `${getEventCategory(ev)} · ${ev.alamat?.kota || ev.kota}`
                : 'Detail Acara'}
            </div>
            <h1>{ev ? ev.namaEvent : 'Detail Event'}</h1>
          </div>
          <Link to="/events" className="btn gelap">
            ‹ Kembali
          </Link>
        </div>
      </section>

      <section className="section-paper">
        <div className="container">
          <ErrorBox error={error} />
          <ErrorBox error={aksiError} />

          {suksesBeli && (
            <div className="success-box" role="status">
              <div>
                <b>Tiket berhasil dibeli.</b> Kode{' '}
                <span className="mono">{suksesBeli.kodeTiket}</span> (
                {suksesBeli.jumlah} tiket ·{' '}
                {formatRupiah(suksesBeli.totalHarga)}).
              </div>
              <Link to="/profil" className="link-detail">
                Lihat Tiket Saya
              </Link>
            </div>
          )}

          {loading && <p className="kosong">Memuat detail acara…</p>}

          {!loading && !error && ev && (
            <div className="detail-ticket-card">
              <div className="kartu-isi">
                <div className="ticket-kicker" style={{ marginBottom: 6 }}>
                  INFORMASI ACARA
                </div>
                <h2 style={{ fontSize: '1.55rem', marginBottom: 22 }}>
                  {ev.namaEvent}
                </h2>

                <dl className="detail-grid">
                  <div className="detail-item">
                    <dt>Tanggal</dt>
                    <dd>{formatTanggalPanjang(ev.tanggal)}</dd>
                  </div>
                  <div className="detail-item">
                    <dt>Kota</dt>
                    <dd>{ev.alamat?.kota || ev.kota || '—'}</dd>
                  </div>
                  <div className="detail-item">
                    <dt>Alamat Lokasi</dt>
                    <dd>{ev.alamat?.jalan || '—'}</dd>
                  </div>
                  <div className="detail-item">
                    <dt>Sisa Kuota</dt>
                    <dd className="mono">{ev.kuota} kursi</dd>
                  </div>
                  <div className="detail-item">
                    <dt>Harga Tiket</dt>
                    <dd className="mono">{formatRupiah(ev.hargaTiket)}</dd>
                  </div>
                </dl>

                <div className="detail-actions">
                  {isAdmin ? (
                    <>
                      <button
                        type="button"
                        className="btn utama"
                        onClick={() => setEditOpen(true)}
                      >
                        Ubah Event
                      </button>
                      <button
                        type="button"
                        className="btn bahaya"
                        onClick={hapus}
                      >
                        Hapus Event
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="btn utama"
                      disabled={ev.kuota <= 0}
                      onClick={mulaiBeli}
                    >
                      {ev.kuota > 0 ? 'Beli Tiket' : 'Tiket Habis'}
                    </button>
                  )}
                </div>
              </div>

              <div className="detail-ticket-photo">
                <img src={getEventImage(ev)} alt={ev.namaEvent} />
              </div>
            </div>
          )}
        </div>
      </section>

      {editOpen && isAdmin && ev && (
        <EventFormDialog
          title="Ubah Event"
          initial={ev}
          onSubmit={simpan}
          onClose={() => setEditOpen(false)}
        />
      )}

      {beliOpen && ev && (
        <BuyTicketDialog
          event={ev}
          onSuccess={(order) => {
            setBeliOpen(false);
            setSuksesBeli(order);
            reload();
          }}
          onClose={() => setBeliOpen(false)}
        />
      )}
    </>
  );
}
