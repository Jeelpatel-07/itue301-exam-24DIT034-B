import { Link, useNavigate } from 'react-router-dom';
import { Stethoscope } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? '/my-appointments' : '/'} className="navbar-brand">
          <Stethoscope size={22} aria-hidden="true" />
          <span>MediSlot</span>
        </Link>

        <nav className="navbar-links" aria-label="Main navigation">
          {!token ? (
            <Link to="/" className="nav-link">
              Login
            </Link>
          ) : (
            <>
              <Link to="/book" className="nav-link">
                Book Appointment
              </Link>
              <Link to="/my-appointments" className="nav-link">
                My Appointments
              </Link>
              {role === 'doctor' && (
                <Link to="/doctor" className="nav-link">
                  Doctor Panel
                </Link>
              )}
              <span className="nav-user">
                {user?.email || user?.name} ({role})
              </span>
              <button
                type="button"
                className="btn btn-outline-sm"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export default NavBar;
