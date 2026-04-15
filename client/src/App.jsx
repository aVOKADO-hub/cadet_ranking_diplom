import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMe } from './store/authSlice';

import LoginPage      from './pages/LoginPage';
import RegisterPage   from './pages/RegisterPage';
import DashboardPage  from './pages/DashboardPage';
import LeaderboardPage from './pages/LeaderboardPage';
import TasksPage      from './pages/TasksPage';
import OfficerPage    from './pages/OfficerPage';
import Layout         from './components/common/Layout';

function PrivateRoute({ children }) {
  const { token, user } = useSelector((s) => s.auth);
  if (!token) return <Navigate to="/login" replace />;
  if (!user) return null; // loading
  return children;
}

function RoleRoute({ children, roles }) {
  const { user } = useSelector((s) => s.auth);
  if (!user || !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

export default function App() {
  const dispatch = useDispatch();
  const { token } = useSelector((s) => s.auth);

  useEffect(() => {
    if (token) dispatch(fetchMe());
  }, []);

  return (
    <Routes>
      <Route path="/login"    element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route
        path="/"
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route index         element={<DashboardPage />} />
        <Route path="leaderboard" element={<LeaderboardPage />} />
        <Route path="tasks"  element={<TasksPage />} />
        <Route
          path="officer"
          element={
            <RoleRoute roles={['officer', 'admin']}>
              <OfficerPage />
            </RoleRoute>
          }
        />
      </Route>
    </Routes>
  );
}
