import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useApi } from '../useApi.js';
import ErrorBox from '../components/ErrorBox.jsx';
import { formatRupiah, formatTanggalPendek } from '../utils/eventFormat.js';

export default function Profil() {
  const { user, muatProfil, punyaRole } = useAuth();
  const isAdmin = punyaRole('admin');

  // Form edit profil dengan state bersarang alamat.jalan & alamat.kota
  const [profil, setProfil] = useState({
    namaLengkap: '',
    email: '',
    telepon: '',
    alamat: { jalan: '', kota: '' },
  });
  const [profilErr, setProfilErr] = useState({});
  const [profilApiErr, setProfilApiErr] = useState(null);
  const [profilSaved, setProfilSaved] = useState(false);
  const [savingProfil, setSavingProfil] = useState(false);

  // Form ubah password
  const [pwd, setPwd] = useState({
    passwordLama: '',
    passwordBaru: '',
    konfirmasi: '',
  });
  const [pwdErr, setPwdErr] = useState({});
  const [pwdApiErr, setPwdApiErr] = useState(null);
  const [pwdSaved, setPwdSaved] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);

  // Riwayat tiket (untuk user)
  const { data: tiketSaya, loading: loadingTiket } = useApi('/events/tiket/saya');
  const daftarTiket = Array.isArray(tiketSaya) ? tiketSaya : [];

  useEffect(() => {
    if (!user) return;
    setProfil({
      namaLengkap: user.namaLengkap || user.username || '',
      email: user.email || '',
      telepon: user.telepon || '',
      alamat: {
        jalan: user.alamat?.jalan || '',
        kota: user.alamat?.kota || '',
      },
    });
  }, [user]);

  const ubahProfil = (name, val) => {
    setProfil((s) => ({ ...s, [name]: val }));
    setProfilErr((e) => ({ ...e, [name]: undefined }));
    setProfilSaved(false);
  };

  const ubahAlamat = (name, val) => {
    setProfil((s) => ({ ...s, alamat: { ...s.alamat, [name]: val } }));
    setProfilErr((e) => ({ ...e, [`alamat.${name}`]: undefined }));
    setProfilSaved(false);
  };

  const simpanProfil = async (e) => {
    e.preventDefault();
    setProfilApiErr(null);
    setProfilSaved(false);

    const err = {};
    if (!profil.namaLengkap.trim() || profil.namaLengkap.trim().length < 2) {
      err.namaLengkap = 'Nama lengkap minimal 2 karakter.';
    }
    if (
      profil.email.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profil.email.trim())
    ) {
      err.email = 'Format email tidak valid.';
    }
    if (Object.keys(err).length > 0) {
      setProfilErr(err);
      return;
    }

    setSavingProfil(true);
    try {
      await api('/auth/me', {
        method: 'PUT',
        body: {
          namaLengkap: profil.namaLengkap.trim(),
          email: profil.email.trim(),
          telepon: profil.telepon.trim(),
          alamat: {
            jalan: profil.alamat.jalan.trim(),
            kota: profil.alamat.kota.trim(),
          },
        },
      });
      await muatProfil();
      setProfilSaved(true);
    } catch (apiErr) {
      setProfilApiErr(apiErr);
    } finally {
      setSavingProfil(false);
    }
  };

  const ubahPwd = (name, val) => {
    setPwd((s) => ({ ...s, [name]: val }));
    setPwdErr((e) => ({ ...e, [name]: undefined }));
    setPwdSaved(false);
  };

  const simpanPwd = async (e) => {
    e.preventDefault();
    setPwdApiErr(null);
    setPwdSaved(false);

    const err = {};
    if (!pwd.passwordLama) {
      err.passwordLama = 'Password saat ini wajib diisi.';
    }
    if (!pwd.passwordBaru || pwd.passwordBaru.length < 6) {
      err.passwordBaru = 'Password baru minimal 6 karakter.';
    }
    if (pwd.konfirmasi !== pwd.passwordBaru) {
      err.konfirmasi = 'Konfirmasi password tidak cocok.';
    }
    if (Object.keys(err).length > 0) {
      setPwdErr(err);
      return;
    }

    setSavingPwd(true);
    try {
      await api('/auth/password', {
        method: 'PUT',
        body: {
          passwordLama: pwd.passwordLama,
          passwordBaru: pwd.passwordBaru,
        },
      });
      setPwd({ passwordLama: '', passwordBaru: '', konfirmasi: '' });
      setPwdSaved(true);
    } catch (apiErr) {
      setPwdApiErr(apiErr);
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <>
      <section className="page-banner">
        <div className="page-banner-inner">
          <div>
            <div className="page-banner-kicker">Pengaturan Akun</div>
            <h1>{user?.namaLengkap || user?.username}</h1>
          </div>
          <Link to="/events" className="btn gelap">
            ‹ Kembali ke Events
          </Link>
        </div>
      </section>

      <section className="section-paper">
        <div className="container">
          <div className="profil-grid">
            {/* Kiri: Form Edit Profil */}
            <div className="kartu kartu-isi">
              <div className="ticket-kicker" style={{ marginBottom: 6 }}>
                PROFIL PRIBADI
              </div>
              <h2 style={{ fontSize: '1.45rem', marginBottom: 20 }}>
                Edit Profil
              </h2>

              {profilSaved && (
                <div className="success-box" role="status">
                  Perubahan profil berhasil disimpan.
                </div>
              )}
              <ErrorBox error={profilApiErr} />

              <form onSubmit={simpanProfil} noValidate>
                <div className="field-row-2">
                  <label className="field" htmlFor="p-username">
                    <span>Username</span>
                    <input
                      id="p-username"
                      type="text"
                      value={user?.username || ''}
                      disabled
                    />
                  </label>

                  <label className="field" htmlFor="p-nama">
                    <span>
                      Nama Lengkap <i className="wajib">*</i>
                    </span>
                    <input
                      id="p-nama"
                      type="text"
                      placeholder="Nama lengkap Anda"
                      className={profilErr.namaLengkap ? 'input-error' : ''}
                      value={profil.namaLengkap}
                      onChange={(e) => ubahProfil('namaLengkap', e.target.value)}
                    />
                    {profilErr.namaLengkap && (
                      <span className="field-error">{profilErr.namaLengkap}</span>
                    )}
                  </label>
                </div>

                <div className="field-row-2">
                  <label className="field" htmlFor="p-email">
                    <span>Email</span>
                    <input
                      id="p-email"
                      type="email"
                      placeholder="nama@email.com"
                      className={profilErr.email ? 'input-error' : ''}
                      value={profil.email}
                      onChange={(e) => ubahProfil('email', e.target.value)}
                    />
                    {profilErr.email && (
                      <span className="field-error">{profilErr.email}</span>
                    )}
                  </label>

                  <label className="field" htmlFor="p-telp">
                    <span>No. Telepon</span>
                    <input
                      id="p-telp"
                      type="tel"
                      placeholder="08xxxxxxxxxx"
                      value={profil.telepon}
                      onChange={(e) => ubahProfil('telepon', e.target.value)}
                    />
                  </label>
                </div>

                <fieldset className="fieldset-alamat">
                  <legend>Alamat</legend>
                  <label className="field" htmlFor="p-jalan">
                    <span>Jalan</span>
                    <input
                      id="p-jalan"
                      type="text"
                      placeholder="Nama jalan dan nomor rumah"
                      value={profil.alamat.jalan}
                      onChange={(e) => ubahAlamat('jalan', e.target.value)}
                    />
                  </label>
                  <label className="field" htmlFor="p-kota">
                    <span>Kota</span>
                    <input
                      id="p-kota"
                      type="text"
                      placeholder="mis. Palembang"
                      value={profil.alamat.kota}
                      onChange={(e) => ubahAlamat('kota', e.target.value)}
                    />
                  </label>
                </fieldset>

                <button
                  type="submit"
                  className="btn utama"
                  disabled={savingProfil}
                >
                  {savingProfil ? 'Menyimpan…' : 'Simpan Perubahan'}
                </button>
              </form>
            </div>

            {/* Kanan: Ubah Password & Tiket Saya */}
            <div className="profil-side">
              <div className="kartu kartu-isi">
                <div className="ticket-kicker" style={{ marginBottom: 6 }}>
                  KEAMANAN
                </div>
                <h2 style={{ fontSize: '1.35rem', marginBottom: 18 }}>
                  Ubah Password
                </h2>

                {pwdSaved && (
                  <div className="success-box" role="status">
                    Password berhasil diperbarui.
                  </div>
                )}
                <ErrorBox error={pwdApiErr} />

                <form onSubmit={simpanPwd} noValidate>
                  <label className="field" htmlFor="pwd-lama">
                    <span>
                      Password Saat Ini <i className="wajib">*</i>
                    </span>
                    <input
                      id="pwd-lama"
                      type="password"
                      className={pwdErr.passwordLama ? 'input-error' : ''}
                      value={pwd.passwordLama}
                      onChange={(e) => ubahPwd('passwordLama', e.target.value)}
                    />
                    {pwdErr.passwordLama && (
                      <span className="field-error">{pwdErr.passwordLama}</span>
                    )}
                  </label>

                  <label className="field" htmlFor="pwd-baru">
                    <span>
                      Password Baru <i className="wajib">*</i>
                    </span>
                    <input
                      id="pwd-baru"
                      type="password"
                      placeholder="Minimal 6 karakter"
                      className={pwdErr.passwordBaru ? 'input-error' : ''}
                      value={pwd.passwordBaru}
                      onChange={(e) => ubahPwd('passwordBaru', e.target.value)}
                    />
                    {pwdErr.passwordBaru && (
                      <span className="field-error">{pwdErr.passwordBaru}</span>
                    )}
                  </label>

                  <label className="field" htmlFor="pwd-konfirmasi">
                    <span>
                      Konfirmasi Password <i className="wajib">*</i>
                    </span>
                    <input
                      id="pwd-konfirmasi"
                      type="password"
                      className={pwdErr.konfirmasi ? 'input-error' : ''}
                      value={pwd.konfirmasi}
                      onChange={(e) => ubahPwd('konfirmasi', e.target.value)}
                    />
                    {pwdErr.konfirmasi && (
                      <span className="field-error">{pwdErr.konfirmasi}</span>
                    )}
                  </label>

                  <button
                    type="submit"
                    className="btn tipis"
                    disabled={savingPwd}
                  >
                    {savingPwd ? 'Memperbarui…' : 'Perbarui Password'}
                  </button>
                </form>
              </div>

              {!isAdmin && (
                <div className="kartu kartu-isi">
                  <div className="ticket-kicker" style={{ marginBottom: 6 }}>
                    RIWAYAT PEMBELIAN
                  </div>
                  <h2 style={{ fontSize: '1.35rem', marginBottom: 14 }}>
                    Tiket Saya
                  </h2>

                  {loadingTiket && <p className="redup">Memuat tiket…</p>}
                  {!loadingTiket && daftarTiket.length === 0 && (
                    <p className="redup" style={{ margin: 0, fontSize: '0.88rem' }}>
                      Belum ada tiket yang dibeli.{' '}
                      <Link to="/events" className="link-detail">
                        Lihat acara
                      </Link>
                    </p>
                  )}
                  {!loadingTiket && daftarTiket.length > 0 && (
                    <ul className="daftar-endpoint">
                      {daftarTiket.map((t) => (
                        <li key={t.id} className="ticket-history-item">
                          <div>
                            <b>{t.namaEvent}</b>
                            <div className="redup" style={{ fontSize: '0.8rem' }}>
                              <span className="mono">{t.kodeTiket}</span> ·{' '}
                              {formatTanggalPendek(t.tanggalEvent)} · {t.jumlah}{' '}
                              tiket
                            </div>
                          </div>
                          <span className="mono" style={{ fontWeight: 600 }}>
                            {formatRupiah(t.totalHarga)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
