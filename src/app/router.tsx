import { createBrowserRouter } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { ApplicantDashboardPage } from '../pages/applicant/ApplicantDashboardPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { LmsDashboardPage } from '../pages/lms/LmsDashboardPage';
import { ApplyPage } from '../pages/public/ApplyPage';
import { HomePage } from '../pages/public/HomePage';
import { ProgrammeDetailsPage } from '../pages/public/ProgrammeDetailsPage';
import { ProgrammesPage } from '../pages/public/ProgrammesPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: 'programmes',
        element: <ProgrammesPage />,
      },
      {
        path: 'programmes/:programmeSlug',
        element: <ProgrammeDetailsPage />,
      },
      {
        path: 'apply/:programmeSlug',
        element: <ApplyPage />,
      },
      {
        path: 'login',
        element: <LoginPage />,
      },
      {
        path: 'register',
        element: <RegisterPage />,
      },
      {
        path: 'applicant',
        element: <ApplicantDashboardPage />,
      },
      {
        path: 'admin',
        element: <AdminDashboardPage />,
      },
      {
        path: 'lms',
        element: <LmsDashboardPage />,
      },
    ],
  },
]);
