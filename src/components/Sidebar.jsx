import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import logo from '../assets/Bawwaba logo.svg';

const STUDENT_NAV_ITEMS = [
  { to: '/student', label: 'Overview', icon: 'bi bi-grid-1x2-fill' },
  { to: '/student/record', label: 'Academic record', icon: 'bi bi-file-earmark-text fs-5' },
  { to: '/student/analytics', label: 'Academic analytics', icon: 'bi bi-bar-chart-fill' },
  { to: '/student/courses', label: 'Courses & schedule', icon: 'bi bi-calendar-week-fill' },
  { to: '/student/profile', label: 'My profile', icon: 'bi bi-person-fill' }
];

const ADMIN_NAV_ITEMS = [
  { to: '/admin/students', label: 'Student directory', icon: 'bi bi-people-fill' },
  { to: '/admin/courses', label: 'Course management', icon: 'bi bi-journal-bookmark-fill' }
];

function Sidebar() {
  const { pathname } = useLocation();
  const { role, loading } = useAuth();

  const isAdmin = role === 'admin';
  const sectionTitle = isAdmin ? 'Administration' : 'Student Workspace';
  const navItems = loading ? [] : isAdmin ? ADMIN_NAV_ITEMS : STUDENT_NAV_ITEMS;

  const getPathFromClass = (path) =>
    `nav-link text-white d-flex align-items-center gap-2 ${
      pathname === path ? 'active active-blue ' : ''
    }`;

  return (
    <aside
      className="d-none d-lg-flex flex-column justify-content-between flex-shrink-0 p-4 text-white vh-100 sticky-top navy"
      style={{ width: '14rem' }}
    >
      <div>
        <div className="d-flex mb-4 pb-3 border-bottom border-secondary">
          <div className="rounded p-1 text-white fw-bold">
            <img
              src={logo}
              alt="Bawwaba Logo"
              style={{ width: '36px', height: '36px' }}
            />
          </div>
          <div className="d-flex flex-column justify-content-center">
            <h5 className="fw-bold mb-0">Bawwaba</h5>
            <span className="text-white-50">بوابة</span>
          </div>
        </div>

        <div className="mb-4">
          <p className="text-uppercase text-white-50 fw-bold small mb-2">
            {sectionTitle}
          </p>
          <ul className="nav flex-column gap-1">
            {navItems.map((item) => (
              <li className="nav-item" key={item.to}>
                <Link to={item.to} className={getPathFromClass(item.to)}>
                  <i className={item.icon}></i> {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="p-3 rounded border mb-4">
          <div className="text-white-50 mb-1 small">ACADEMIC YEAR 2026 / 27</div>
          <div className="fw-bold fs-6 mb-1">Fall semester 2026</div>
          {isAdmin ? (
            <div className="text-white-50 small">Registration is open</div>
          ) : (
            <div className="fw-bold">Week 04 of 15</div>
          )}
        </div>
      </div>

      <div>
        <a
          href="#help"
          className="text-white text-decoration-none d-flex align-items-center gap-2 mb-3"
        >
          <i className="bi bi-question-circle"></i> Help & support
        </a>
        <div className="text-white-50" style={{ fontSize: '11px' }}>
          <p className="mb-1">DEPI V5 - Capstone Project</p>
          <p className="mb-0">Your gateway to academic clarity.</p>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;