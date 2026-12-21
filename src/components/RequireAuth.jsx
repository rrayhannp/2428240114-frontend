import { Navigate, useLocation } from 'react-router';
import { useAuth } from '../auth.jsx';

// Rute terlindungi: wajib login (dan opsional memeriksa peran tertentu)
export default function RequireAuth({ roles, children }) {
  const { user, loading, punyaRole } = useAuth();
  const location = useLocation();

  if (loading) {
    return <p className="kosong">Memeriksa sesi login…</p>;
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  if (roles && !punyaRole(...roles)) {
    return (
      <div className="error" role="alert">
        <b>Akses ditolak</b>
        <p style={{ margin: '6px 0 0' }}>
          Halaman ini hanya dapat diakses oleh peran: {roles.join(', ')}.
        </p>
      </div>
    );
  }

  return children;
}
