import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';
import { getStudent } from '../services/studentService';

function getInitials(name, fallbackEmail) {
  const source = (name || fallbackEmail || 'ST').trim();
  const parts = source.split(' ').filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

function Topbar() {
  const { theme, toggleTheme } = useTheme();
  const { user, role, studentId, loading: authLoading, logout } = useAuth();
  const [student, setStudent] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    async function loadTopbarStudent() {
      if (authLoading) return;

      if (role === 'admin' || !studentId) {
        if (active) setStudent(null);
        return;
      }

      try {
        const data = await getStudent(String(studentId));
        if (active) setStudent(data);
      } catch (err) {
        console.error('Error loading topbar student:', err);
      }
    }

    loadTopbarStudent();
    return () => {
      active = false;
    };
  }, [authLoading, role, studentId]);

  const displayName =
    (role === 'admin' ? null : student?.name) ||
    user?.displayName ||
    user?.email?.split('@')[0] ||
    (role === 'admin' ? 'Admin' : 'Student');

  const activeId = role === 'admin' ? '' : student?.studentId || studentId || '';
  const subLabel =
    role === 'admin'
      ? 'Administrator'
      : activeId
      ? `Student - ${activeId}`
      : 'Student account';

  const handleLogout = async () => {
    try {
      setMenuOpen(false);
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  return (
    <div className="d-flex justify-content-between align-items-center bg-card py-3 px-4 position-relative">
      <div className="d-flex align-items-center gap-2 fs-6">
        <i className="bi bi-house-door text-color"></i>
        <span className="fw-bold text-color">Cairo College of Technology</span>
        <span className="text-color">/Student portal</span>
      </div>

      <div className="d-flex align-items-center gap-3">
        <button
          type="button"
          className="btn border shadow-sm d-flex align-items-center justify-content-center rounded-circle bg-card"
          onClick={toggleTheme}
          style={{ width: '38px', height: '38px' }}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? (
            <i className="bi bi-sun-fill text-warning fs-5"></i>
          ) : (
            <i className="bi bi-moon-fill fs-5 text-color"></i>
          )}
        </button>

        <div className="position-relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="btn d-flex align-items-center gap-2 px-3 py-1 rounded-pill border shadow-sm bg-card"
          >
            <div
              className="text-white rounded-circle d-flex align-items-center justify-content-center fw-bold bg-secondary"
              style={{ width: '32px', height: '32px' }}
            >
              {getInitials(displayName, user?.email)}
            </div>
            <div className="text-start">
              <span className="d-block fw-bold fs-6 text-color">{displayName}</span>
              <small className="text-color">{subLabel}</small>
            </div>
            <i className="bi bi-chevron-down fs-7 text-color"></i>
          </button>

          {menuOpen && (
            <div
              className="dropdown-menu show end-0 mt-2 p-2 shadow border rounded-3 bg-card"
              style={{ minWidth: '180px', zIndex: 1050 }}
            >
              <button
                type="button"
                onClick={handleLogout}
                className="dropdown-item d-flex align-items-center gap-2 text-danger rounded-2 py-2"
              >
                <i className="bi bi-box-arrow-right"></i>
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Topbar;