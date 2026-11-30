import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import CourseDashboard from './pages/admin/CourseDashboard';
import StudentDirectory from './pages/admin/StudentDirectory';
import StudentDetail from './pages/admin/StudentDetail';
import StudentProfile from './pages/student/StudentProfile';
import Sidebar from './components/Sidebar';

function App() {
    const location = useLocation();
    const isLoginPage = location.pathname === '/login';

    return (
        <div className={!isLoginPage ? 'd-flex min-vh-100 bg-page' : ''}>
            {!isLoginPage && <Sidebar />}

            <main className={!isLoginPage ? 'flex-grow-1 overflow-auto' : 'w-100'}>
                <Routes>
                    {/* Public route */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/" element={<Navigate to="/login" replace />} />

                    {/* Admin routes */}
                    <Route element={<ProtectedRoute allowedRole="admin" />}>
                        <Route path="/admin/courses" element={<CourseDashboard />} />
                        <Route path="/admin/students" element={<StudentDirectory />} />
                        <Route path="/admin/students/:studentId" element={<StudentDetail />} />
                    </Route>

                    {/* Student routes */}
                    <Route element={<ProtectedRoute allowedRole="student" />}>
                        <Route path="/student/profile" element={<StudentProfile />} />
                    </Route>

                    {/* Fallback */}
                    <Route path="*" element={<Navigate to="/login" replace />} />
                </Routes>
            </main>
        </div>
    );
}

export default App;