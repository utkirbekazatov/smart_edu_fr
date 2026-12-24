import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

const Login = lazy(() => import('./pages/Login'));
const Forgot = lazy(() => import('./pages/Forgot'));
const SetPassword = lazy(() => import('./pages/SetPassword'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const LandingPage = lazy(() => import('./pages/LandingPage'));

function App() {
  const token = localStorage.getItem('token');

  return (
    <Router>
      <Suspense fallback={<p style={{ padding: 24, textAlign: 'center' }}>Yuklanmoqda...</p>}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={token ? <Navigate to="/app" /> : <Login />} />
          <Route path="/forgot" element={<Forgot />} />
          <Route path="/set-password/:token" element={<SetPassword />} />
          <Route path="/app" element={token ? <Dashboard /> : <Navigate to="/login" />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
