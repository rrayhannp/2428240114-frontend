import { useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import ErrorBox from './ErrorBox.jsx';
import { formatRupiah, formatTanggalPanjang } from '../utils/eventFormat.js';

export default function BuyTicketDialog({ event, onSuccess, onClose }) {
  const ref = useRef(null);
  const { user } = useAuth();

  // State bersarang alamat.jalan & alamat.kota untuk data pemesan
  const [values, setValues] = useState({
    namaPemesan: user?.username ?? '',
    jumlah: '1',
    alamat: {
      jalan: '',
      kota: '',
    },
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dlg = ref.current;
    dlg.showModal();
    return () => dlg.close();
  }, []);

  const ubah = (name, val) => {
    setValues((s) => ({ ...s, [name]: val }));
    setFieldErrors((e) => ({ ...e, [name]: undefined }));
  };

  const ubahAlamat = (name, val) => {
    setValues((s) => ({
      ...s,
      alamat: { ...s.alamat, [name]: val },
    }));
    setFieldErrors((e) => ({ ...e, [`alamat.${name}`]: undefined }));
  };

  const validasi = () => {
    const err = {};
    if (!values.namaPemesan.trim()) {
      err.namaPemesan = 'Nama pemesan wajib diisi.';
    } else if (values.namaPemesan.trim().length < 2) {
      err.namaPemesan = 'Nama pemesan minimal 2 karakter.';
    }

    const qty = Number(values.jumlah);
    if (!values.jumlah || !Number.isInteger(qty) || qty <= 0) {
      err.jumlah = 'Jumlah tiket minimal 1.';
    } else if (qty > event.kuota) {
      err.jumlah = `Maksimal ${event.kuota} tiket sesuai sisa kuota.`;
    }

    if (!values.alamat.kota.trim()) {
      err['alamat.kota'] = 'Kota domisili wajib diisi.';
    }

    return err;
  };

  const qtyNum = Math.max(0, Number(values.jumlah) || 0);
  const totalHarga = qtyNum * (event.hargaTiket || 0);

  const kirim = async (e) => {
    e.preventDefault();
    setServerError(null);

    const err = validasi();
    if (Object.keys(err).length > 0) {
      setFieldErrors(err);
      return;
    }

    setSaving(true);
    try {
      const id = event._id ?? event.id;
      const res = await api(`/events/${id}/beli`, {
        method: 'POST',
        body: {
          namaPemesan: values.namaPemesan.trim(),
          jumlah: Number(values.jumlah),
          alamat: {
            jalan: values.alamat.jalan.trim(),
            kota: values.alamat.kota.trim(),
          },
        },
      });
      onSuccess(res?.data || res);
    } catch (errApi) {
      setServerError(errApi);
      setSaving(false);
    }
  };

  return (
    <dialog
      ref={ref}
      className="dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <form onSubmit={kirim} noValidate>
        <h2>Beli Tiket</h2>
        <div className="info-box" style={{ marginBottom: 18 }}>
          <b style={{ color: 'var(--ink)' }}>{event.namaEvent}</b>
          <div style={{ marginTop: 2 }}>
            {formatTanggalPanjang(event.tanggal)} · Sisa kuota{' '}
            <span className="mono">{event.kuota}</span> ·{' '}
            <span className="mono">{formatRupiah(event.hargaTiket)}</span> / tiket
          </div>
        </div>

        <ErrorBox error={serverError} />

        <div className="field-row-2">
          <label className="field" htmlFor="namaPemesan">
            <span>
              Nama Pemesan <i className="wajib">*</i>
            </span>
            <input
              id="namaPemesan"
              type="text"
              placeholder="Nama lengkap"
              className={fieldErrors.namaPemesan ? 'input-error' : ''}
              value={values.namaPemesan}
              onChange={(e) => ubah('namaPemesan', e.target.value)}
            />
            {fieldErrors.namaPemesan && (
              <span className="field-error">{fieldErrors.namaPemesan}</span>
            )}
          </label>

          <label className="field" htmlFor="jumlahTiket">
            <span>
              Jumlah Tiket <i className="wajib">*</i>
            </span>
            <input
              id="jumlahTiket"
              type="number"
              min="1"
              max={event.kuota}
              className={fieldErrors.jumlah ? 'input-error' : ''}
              value={values.jumlah}
              onChange={(e) => ubah('jumlah', e.target.value)}
            />
            {fieldErrors.jumlah && (
              <span className="field-error">{fieldErrors.jumlah}</span>
            )}
          </label>
        </div>

        <fieldset className="fieldset-alamat">
          <legend>Domisili Pemesan</legend>
          <label className="field" htmlFor="beli-jalan">
            <span>Alamat Jalan</span>
            <input
              id="beli-jalan"
              type="text"
              placeholder="mis. Jl. Sudirman No. 12 (opsional)"
              value={values.alamat.jalan}
              onChange={(e) => ubahAlamat('jalan', e.target.value)}
            />
          </label>
          <label className="field" htmlFor="beli-kota">
            <span>
              Kota <i className="wajib">*</i>
            </span>
            <input
              id="beli-kota"
              type="text"
              placeholder="mis. Palembang"
              className={fieldErrors['alamat.kota'] ? 'input-error' : ''}
              value={values.alamat.kota}
              onChange={(e) => ubahAlamat('kota', e.target.value)}
            />
            {fieldErrors['alamat.kota'] && (
              <span className="field-error">{fieldErrors['alamat.kota']}</span>
            )}
          </label>
        </fieldset>

        <div className="ticket-summary-row">
          <span>Total Pembayaran</span>
          <strong className="mono">{formatRupiah(totalHarga)}</strong>
        </div>

        <div className="aksi-dialog">
          <button
            type="button"
            className="btn tipis"
            onClick={onClose}
            disabled={saving}
          >
            Batal
          </button>
          <button
            type="submit"
            className="btn utama"
            disabled={saving || event.kuota <= 0}
          >
            {saving ? 'Memproses…' : 'Konfirmasi Pembelian'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
