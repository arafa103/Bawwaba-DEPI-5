import { Link, useLocation } from 'react-router-dom';

function MobileBottomNav() {
  const location = useLocation();

  const getPathFromClass =(path) =>
    `text-decoration-none d-flex flex-column align-items-center small ${location.pathname === path ? 'fw-bold color-blue' : 'muted-color'}`

  

  return (
    <nav className="d-lg-none fixed-bottom border-top shadow-sm py-2 bg-card border-card">
      <div className="d-flex justify-content-around align-items-center">
        
        <Link 
          to="/student" 
          className={getPathFromClass("/student")}
        >
          <i className="bi bi-grid-1x2 fs-5"></i>
          <span>Home</span>
        </Link>

        <Link 
          to="/student/record" 
          className={getPathFromClass("/student/record")}
        >
          <i className="bi bi-file-earmark-text fs-5"></i>
          <span>Record</span>
        </Link>

        <Link 
          to="/student/analytics" 
          className={getPathFromClass("/student/analytics")}
        >
          <i className="bi bi-bar-chart-fill"></i>
          <span>Analytics</span>
        </Link>

        <Link 
          to="/student/schedule" 
          className={getPathFromClass("/student/schedule")}
        >
          <i className="bi bi-calendar-week fs-5"></i>
          <span>Schedule</span>
        </Link>

        <Link 
          to="/student/profile" 
          className={getPathFromClass("/student/profile")}
        >
          <i className="bi bi-person fs-5"></i>
          <span>Profile</span>
        </Link>

      </div>
    </nav>
  );
}

export default MobileBottomNav;