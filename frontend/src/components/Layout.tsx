import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    if (window.confirm('Bạn có chắc muốn đăng xuất?')) {
      logout();
    }
  };

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="nav-container">
          <div className="nav-brand">
            <h2>🏖️ Quản lý nghỉ phép</h2>
          </div>
          <div className="nav-links">
            <Link to="/" className="nav-link">Dashboard</Link>
            <Link to="/leaves" className="nav-link">Đơn nghỉ phép</Link>
            {user?.role === 'ADMIN' && (
              <Link to="/admin" className="nav-link">Quản trị</Link>
            )}
          </div>
          <div className="nav-user">
            <img 
              src={user?.avatar || 'https://via.placeholder.com/40'} 
              alt={user?.name}
              className="user-avatar"
            />
            <span className="user-name">{user?.name}</span>
            <button onClick={handleLogout} className="btn-logout">
              Đăng xuất
            </button>
          </div>
        </div>
      </nav>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
