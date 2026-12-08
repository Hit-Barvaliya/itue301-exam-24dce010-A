import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavBar = () => {
  const { token, customer, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <nav className="navbar">
      <Link to={token ? '/my-parcels' : '/'} className="navbar-brand">
        <span className="brand-icon">SP</span>
        <span className="brand-text">SwiftParcel</span>
      </Link>
      <div className="navbar-links">
        {!token ? (
          <Link to="/" className={isActive('/')}>
            Sign In
          </Link>
        ) : (
          <>
            <Link to="/book" className={isActive('/book')}>
              Book Parcel
            </Link>
            <Link to="/my-parcels" className={isActive('/my-parcels')}>
              My Parcels
            </Link>
            {role === 'agent' && (
              <Link to="/agent" className={isActive('/agent')}>
                Agent Panel
              </Link>
            )}
            <div className="user-chip">
              <span>{customer?.name}</span>
              <span className="role-tag">{role}</span>
            </div>
            <button type="button" className="btn-logout" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default NavBar;
