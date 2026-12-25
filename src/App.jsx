import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

const Login = lazy(() => import('./pages/Login'));
const Forgot = lazy(() => import('./pages/Forgot'));
const SetPassword = lazy(() => import('./pages/SetPassword'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const StudentProfile = lazy(() => import('./pages/StudentProfile'));
const LandingPage = lazy(() => import('./pages/LandingPage'));

function App() {
  let token = localStorage.getItem('token');
  const role = localStorage.getItem('role');
  // Eski sessiya (roli noma'lum): qayta kirish kerak
  if (token && role !== 'admin' && role !== 'student') {
    localStorage.removeItem('token');
    token = null;
  }
  const home = role === 'student' ? '/student/profile' : '/admin/dashboard';

  return (
    <Router>
      <Suspense fallback={<p style={{ padding: 24, textAlign: 'center' }}>Yuklanmoqda...</p>}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={token ? <Navigate to={home} /> : <Login />} />
          <Route path="/forgot" element={<Forgot />} />
          <Route path="/set-password/:token" element={<SetPassword />} />
          <Route path="/admin/dashboard" element={token && role === 'admin' ? <AdminDashboard /> : <Navigate to="/login" />} />
          <Route path="/student/profile" element={token && role === 'student' ? <StudentProfile /> : <Navigate to="/login" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
