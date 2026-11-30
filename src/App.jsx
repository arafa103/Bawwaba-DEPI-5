import { useEffect, useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { getPublicRankings } from './services/analyticsService';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import MobileBottomNav from './components/MobileBottomNav';
import Login from './pages/auth/Login';
import CourseDashboard from './pages/admin/CourseDashboard';
import StudentDirectory from './pages/admin/StudentDirectory';
import StudentDetail from './pages/admin/StudentDetail';
import Overview from './pages/student/Overview';
import Profile from './pages/student/Profile';
import Analytics from './pages/student/Analytics';
import AcademicRecord from './pages/student/AcademicRecord';
import WeeklyTimetableGrid from './components/schedule/WeeklyTimetableGrid';
import CoursesAndSchedule from './pages/student/CoursesAndSchedule';


function DashboardLayout({ children }) {
  return (
    <div className="d-flex min-vh-100">
      <Sidebar />
      <main className="flex-grow-1 pb-5 mb-3 pb-lg-0 mb-lg-0">
        {children}
      </main>
      <MobileBottomNav />
    </div>
  );
}

function App() {
  const [ranking, setRanking] = useState([]);

  useEffect(() => {
    let active = true;

    // async function loadRankings() {
    //   try {
    //     if (typeof getPublicRankings === 'function') {
    //       const data = await getPublicRankings();
    //       if (active && Array.isArray(data)) {
    //         setRanking(data);
    //       }
    //     }
    //   } catch (err) {
    //     console.error('Error loading rankings:', err);
    //   }
    // }

    // loadRankings();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>

      <Routes>
        {/* Default & Login */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route index element={<Login />} />
        {/* <Route index element={<WeeklyTimetableGrid />} /> */}
        <Route path="/login" element={<Login />} />

        {/* Admin routes */}
        <Route element={<ProtectedRoute allowedRole="admin" />}>
          <Route
            path="/admin/courses"
            element={
              <DashboardLayout>
                <CourseDashboard />
              </DashboardLayout>
            }
          />
          <Route
            path="/admin/students"
            element={
              <DashboardLayout>
                <StudentDirectory />
              </DashboardLayout>
            }
          />
          <Route
            path="/admin/students/:studentId"
            element={
              <DashboardLayout>
                <StudentDetail />
              </DashboardLayout>
            }
          />
        </Route>

        {/* Student routes */}
        <Route element={<ProtectedRoute allowedRole="student" />}>
          <Route
            path="/student"
            element={
              <DashboardLayout>
                <Overview />
              </DashboardLayout>
            }
          />
          <Route
            path="/student/profile"
            element={
              <DashboardLayout>
                <Profile />
              </DashboardLayout>
            }
          />
          <Route
            path="/student/courses"
            element={
              <DashboardLayout>
                <CoursesAndSchedule />
              </DashboardLayout>
            }
          />
          <Route
            path="/student/analytics"
            element={
              <DashboardLayout>
                <Analytics />
              </DashboardLayout>
            }
          />
          <Route
            path="/student/record"
            element={
              <DashboardLayout>
                <AcademicRecord />
              </DashboardLayout>
            }
          />
        </Route>

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
}

export default App;