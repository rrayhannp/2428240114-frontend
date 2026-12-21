import { Link, NavLink, Outlet, useNavigate } from 'react-router';
import { useAuth } from '../auth.jsx';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const keluar = () => {
    logout();
    navigate('/events');
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/events" className="brand">
            <span className="brand-title">AcaraStage</span>
            <span className="brand-sub">· EVENTS ·</span>
          </Link>

          <nav className="menu" aria-label="Navigasi utama">
            <NavLink to="/events" end>
              Events
            </NavLink>
            <a href="/events#kalender">Kalender</a>
            <NavLink to="/profil">Akun</NavLink>
          </nav>

          <div className="akun">
            {user ? (
              <>
                <Link to="/profil" className="akun-nama">
                  {user.username}
                </Link>
                <span className="akun-sep" aria-hidden="true">·</span>
                <button type="button" className="nav-action" onClick={keluar}>
                  Keluar
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-action">
                  Masuk
                </Link>
                <Link to="/register" className="btn utama kecil">
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="main-content">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="footer-inner">
          <div className="footer-brand">
            <span className="brand-title" style={{ fontSize: '1.15rem' }}>
              AcaraStage
            </span>
            <span className="footer-copy">© 2026 AcaraStage</span>
          </div>
          <div className="footer-links">
            <Link to="/events">Events</Link>
            <a href="/events#kalender">Kalender</a>
            <Link to="/profil">Akun</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
