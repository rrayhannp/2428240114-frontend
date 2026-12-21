import { useEffect, useRef, useState } from 'react';
import ErrorBox from './ErrorBox.jsx';

export default function EventFormDialog({ title, initial, onSubmit, onClose }) {
  const ref = useRef(null);

  // State bersarang (nested state): alamat.jalan dan alamat.kota
  const [values, setValues] = useState({
    namaEvent: initial?.namaEvent ?? '',
    tanggal: initial?.tanggal ?? '',
    kuota: initial?.kuota !== undefined ? String(initial.kuota) : '',
    hargaTiket: initial?.hargaTiket !== undefined ? String(initial.hargaTiket) : '',
    alamat: {
      jalan: initial?.alamat?.jalan ?? '',
      kota: initial?.alamat?.kota ?? initial?.kota ?? '',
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
    if (!values.namaEvent.trim()) {
      err.namaEvent = 'Nama event wajib diisi.';
    } else if (values.namaEvent.trim().length < 3) {
      err.namaEvent = 'Nama event minimal 3 karakter.';
    }

    if (!values.tanggal) {
      err.tanggal = 'Tanggal acara wajib diisi.';
    }

    if (!values.alamat.jalan.trim()) {
      err['alamat.jalan'] = 'Alamat jalan wajib diisi.';
    } else if (values.alamat.jalan.trim().length < 5) {
      err['alamat.jalan'] = 'Alamat jalan minimal 5 karakter.';
    }

    if (!values.alamat.kota.trim()) {
      err['alamat.kota'] = 'Kota wajib diisi.';
    } else if (values.alamat.kota.trim().length < 2) {
      err['alamat.kota'] = 'Nama kota minimal 2 karakter.';
    }

    const kuotaNum = Number(values.kuota);
    if (values.kuota === '') {
      err.kuota = 'Kuota wajib diisi.';
    } else if (!Number.isInteger(kuotaNum) || kuotaNum <= 0) {
      err.kuota = 'Kuota harus berupa bilangan bulat lebih dari 0.';
    }

    const hargaNum = Number(values.hargaTiket);
    if (values.hargaTiket === '') {
      err.hargaTiket = 'Harga tiket wajib diisi (isi 0 jika gratis).';
    } else if (Number.isNaN(hargaNum) || hargaNum < 0) {
      err.hargaTiket = 'Harga tiket tidak boleh negatif.';
    }

    return err;
  };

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
      await onSubmit({
        namaEvent: values.namaEvent.trim(),
        tanggal: values.tanggal,
        kota: values.alamat.kota.trim(),
        alamat: {
          jalan: values.alamat.jalan.trim(),
          kota: values.alamat.kota.trim(),
        },
        kuota: Number(values.kuota),
        hargaTiket: Number(values.hargaTiket),
      });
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
        <h2>{title}</h2>
        <ErrorBox error={serverError} />

        <label className="field" htmlFor="namaEvent">
          <span>
            Nama Event <i className="wajib">*</i>
          </span>
          <input
            id="namaEvent"
            type="text"
            placeholder="mis. Seminar Nasional AI"
            className={fieldErrors.namaEvent ? 'input-error' : ''}
            value={values.namaEvent}
            onChange={(e) => ubah('namaEvent', e.target.value)}
          />
          {fieldErrors.namaEvent && (
            <span className="field-error">{fieldErrors.namaEvent}</span>
          )}
        </label>

        <label className="field" htmlFor="tanggal">
          <span>
            Tanggal <i className="wajib">*</i>
          </span>
          <input
            id="tanggal"
            type="date"
            className={fieldErrors.tanggal ? 'input-error' : ''}
            value={values.tanggal}
            onChange={(e) => ubah('tanggal', e.target.value)}
          />
          {fieldErrors.tanggal && (
            <span className="field-error">{fieldErrors.tanggal}</span>
          )}
        </label>

        <fieldset className="fieldset-alamat">
          <legend>Lokasi Acara</legend>

          <label className="field" htmlFor="alamat-jalan">
            <span>
              Jalan / Gedung <i className="wajib">*</i>
            </span>
            <input
              id="alamat-jalan"
              type="text"
              placeholder="mis. Jl. Jend. Sudirman No. 45"
              className={fieldErrors['alamat.jalan'] ? 'input-error' : ''}
              value={values.alamat.jalan}
              onChange={(e) => ubahAlamat('jalan', e.target.value)}
            />
            {fieldErrors['alamat.jalan'] && (
              <span className="field-error">{fieldErrors['alamat.jalan']}</span>
            )}
          </label>

          <label className="field" htmlFor="alamat-kota">
            <span>
              Kota <i className="wajib">*</i>
            </span>
            <input
              id="alamat-kota"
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

        <div className="field-row-2">
          <label className="field" htmlFor="kuota">
            <span>
              Kuota <i className="wajib">*</i>
            </span>
            <input
              id="kuota"
              type="number"
              min="1"
              placeholder="mis. 150"
              className={fieldErrors.kuota ? 'input-error' : ''}
              value={values.kuota}
              onChange={(e) => ubah('kuota', e.target.value)}
            />
            {fieldErrors.kuota && (
              <span className="field-error">{fieldErrors.kuota}</span>
            )}
          </label>

          <label className="field" htmlFor="hargaTiket">
            <span>
              Harga Tiket (Rp) <i className="wajib">*</i>
            </span>
            <input
              id="hargaTiket"
              type="number"
              min="0"
              placeholder="mis. 50000"
              className={fieldErrors.hargaTiket ? 'input-error' : ''}
              value={values.hargaTiket}
              onChange={(e) => ubah('hargaTiket', e.target.value)}
            />
            {fieldErrors.hargaTiket && (
              <span className="field-error">{fieldErrors.hargaTiket}</span>
            )}
          </label>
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
          <button type="submit" className="btn utama" disabled={saving}>
            {saving ? 'Menyimpan…' : 'Simpan'}
          </button>
        </div>
      </form>
    </dialog>
  );
}
