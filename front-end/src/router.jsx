import { createBrowserRouter, Navigate } from 'react-router';
import MainLayout from '@/layouts/MainLayout';
import ProtectedRoute from '@/components/common/ProtectedRoute';
import LandingPage from '@/pages/LandingPage';
import LoginPage from '@/pages/auth/LoginPage';
import SignUpPage from '@/pages/auth/SignUpPage';
import HomePage from '@/pages/HomePage';
import DcaBacktestPage from '@/pages/DcaBacktestPage';
import HistoryPage from '@/pages/HistoryPage';
import SettingsPage from '@/pages/SettingsPage';
import NotFoundPage from '@/pages/NotFoundPage';

/** Breadcrumb label per route, shown in the header. */
const breadcrumb = (label) => ({ handle: { breadcrumb: label } });

export const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  { path: '/log-in', element: <LoginPage /> },
  { path: '/sign-up', element: <SignUpPage /> },
  {
    path: '/home',
    element: <MainLayout />,
    children: [
      { index: true, element: <HomePage />, ...breadcrumb('Dashboard') },
      // No account is needed to try a backtest.
      { path: 'backtest', element: <DcaBacktestPage />, ...breadcrumb('DCA Backtest') },
      {
        element: <ProtectedRoute />,
        children: [
          { path: 'history', element: <HistoryPage />, ...breadcrumb('Saved Backtests') },
          { path: 'settings', element: <SettingsPage />, ...breadcrumb('Settings') },
        ],
      },
    ],
  },
  { path: '/404', element: <NotFoundPage /> },
  { path: '*', element: <Navigate to="/404" replace /> },
]);
