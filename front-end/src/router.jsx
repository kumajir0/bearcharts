import { createBrowserRouter } from 'react-router';
import Layout from './components/common/Layout';
import ProtectedRoute from './components/common/ProtectedRoute';
import BacktestPage from './pages/BacktestPage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import HistoryPage from './pages/HistoryPage';
import LeaguesPage from './pages/LeaguesPage';
import LeaguePage from './pages/LeaguePage';
import SettingsPage from './pages/SettingsPage';
import NotFoundPage from './pages/NotFoundPage';

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <BacktestPage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/signup', element: <SignupPage /> },
      {
        element: <ProtectedRoute />,
        children: [
          { path: '/history', element: <HistoryPage /> },
          { path: '/leagues', element: <LeaguesPage /> },
          { path: '/leagues/:id', element: <LeaguePage /> },
          { path: '/settings', element: <SettingsPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
