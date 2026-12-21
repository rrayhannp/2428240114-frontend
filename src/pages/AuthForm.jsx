import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { useAuth } from '../auth.jsx';
import ErrorBox from '../components/ErrorBox.jsx';

export default function AuthForm({ mode }) {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [values, setValues] = useState({
    username: '',
    password: '',
    konfirmasiPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [busy, setBusy] = useState(false);

  const daftar = mode === 'register';
  const tujuan = location.state?.from || '/events';
  if (user) return <Navigate to={tujuan} replace />;

  const ubah = (name, val) => {
    setValues((s) => ({ ...s, [name]: val }));
    setFieldErrors((e) => ({ ...e, [name]: undefined }));
  };

  const validasi = () => {
    const err = {};
    const uname = values.username.trim();

    if (!uname) {
      err.username = 'Username wajib diisi.';
    } else if (daftar && uname.length < 3) {
      err.username = 'Username minimal 3 karakter.';
    } else if (daftar && /\s/.test(uname)) {
      err.username = 'Username tidak boleh mengandung spasi.';
    }

    if (!values.password) {
      err.password = 'Password wajib diisi.';
    } else if (daftar && values.password.length < 6) {
      err.password = 'Password minimal 6 karakter.';
    }

    if (daftar) {
      if (!values.konfirmasiPassword) {
        err.konfirmasiPassword = 'Konfirmasi password wajib diisi.';
      } else if (values.konfirmasiPassword !== values.password) {
        err.konfirmasiPassword = 'Konfirmasi password tidak cocok.';
      }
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

    setBusy(true);
    try {
      if (daftar) {
        await register(values.username.trim(), values.password);
      } else {
        await login(values.username.trim(), values.password);
      }
      navigate(tujuan, { replace: true });
    } catch (errApi) {
      setServerError(errApi);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth">
        <Link to="/events" className="auth-brand" style={{ display: 'block', textDecoration: 'none' }}>
          <div className="auth-brand-title">AcaraStage</div>
          <div className="auth-brand-sub">· EVENTS ·</div>
        </Link>

        <h1>{daftar ? 'Buat Akun' : 'Masuk'}</h1>
        <p className="auth-subtitle">
          {daftar
            ? 'Daftar untuk mengelola dan memublikasikan acara.'
            : 'Masuk ke akun AcaraStage Anda.'}
        </p>

        <ErrorBox error={serverError} />

        <form onSubmit={kirim} noValidate>
          <label className="field" htmlFor="username">
            <span>
              Username <i className="wajib">*</i>
            </span>
            <input
              id="username"
              type="text"
              autoComplete="username"
              placeholder={daftar ? 'Minimal 3 karakter, tanpa spasi' : 'Masukkan username'}
              className={fieldErrors.username ? 'input-error' : ''}
              value={values.username}
              onChange={(e) => ubah('username', e.target.value)}
            />
            {fieldErrors.username && (
              <span className="field-error">{fieldErrors.username}</span>
            )}
          </label>

          <label className="field" htmlFor="password">
            <span>
              Password <i className="wajib">*</i>
            </span>
            <input
              id="password"
              type="password"
              autoComplete={daftar ? 'new-password' : 'current-password'}
              placeholder={daftar ? 'Minimal 6 karakter' : 'Masukkan password'}
              className={fieldErrors.password ? 'input-error' : ''}
              value={values.password}
              onChange={(e) => ubah('password', e.target.value)}
            />
            {fieldErrors.password && (
              <span className="field-error">{fieldErrors.password}</span>
            )}
          </label>

          {daftar && (
            <label className="field" htmlFor="konfirmasiPassword">
              <span>
                Konfirmasi Password <i className="wajib">*</i>
              </span>
              <input
                id="konfirmasiPassword"
                type="password"
                autoComplete="new-password"
                placeholder="Ulangi password"
                className={fieldErrors.konfirmasiPassword ? 'input-error' : ''}
                value={values.konfirmasiPassword}
                onChange={(e) => ubah('konfirmasiPassword', e.target.value)}
              />
              {fieldErrors.konfirmasiPassword && (
                <span className="field-error">{fieldErrors.konfirmasiPassword}</span>
              )}
            </label>
          )}

          <button type="submit" className="btn utama lebar" disabled={busy}>
            {busy ? 'Memproses…' : daftar ? 'Daftar' : 'Masuk'}
          </button>
        </form>

        <div className="auth-footer">
          {daftar ? (
            <>
              Sudah punya akun?{' '}
              <Link to="/login" className="link-detail">
                Masuk
              </Link>
            </>
          ) : (
            <>
              Belum punya akun?{' '}
              <Link to="/register" className="link-detail">
                Daftar
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
