import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const STUDENT_NAV_ITEMS = [
  { to: '/student', label: 'Home', icon: 'bi bi-grid-1x2 fs-5' },
  { to: '/student/record', label: 'Record', icon: 'bi bi-file-earmark-text fs-5' },
  { to: '/student/analytics', label: 'Analytics', icon: 'bi bi-bar-chart-fill' },
  { to: '/student/schedule', label: 'Schedule', icon: 'bi bi-calendar-week fs-5' },
  { to: '/student/profile', label: 'Profile', icon: 'bi bi-person fs-5' }
];

const ADMIN_NAV_ITEMS = [
  { to: '/admin/students', label: 'Students', icon: 'bi bi-people fs-5' },
  { to: '/admin/courses', label: 'Courses', icon: 'bi bi-journal-bookmark fs-5' }
];

function MobileBottomNav() {
  const { pathname } = useLocation();
  const { role, loading } = useAuth();

  const navItems = loading ? [] : role === 'admin' ? ADMIN_NAV_ITEMS : STUDENT_NAV_ITEMS;

  const getPathFromClass = (path) =>
    `text-decoration-none d-flex flex-column align-items-center small ${
      pathname === path ? 'fw-bold color-blue' : 'muted-color'
    }`;

  if (navItems.length === 0) return null;

  return (
    <nav className="d-lg-none fixed-bottom border-top shadow-sm py-2 bg-card border-card">
      <div className="d-flex justify-content-around align-items-center">
        {navItems.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className={getPathFromClass(item.to)}
          >
            <i className={item.icon}></i>
            <span>{item.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}

export default MobileBottomNav;