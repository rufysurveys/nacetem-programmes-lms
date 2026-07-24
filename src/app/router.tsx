import { createBrowserRouter } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout';
import { AdminAnnouncementsPage } from '../pages/admin/AdminAnnouncementsPage';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { AdmissionsReviewPage } from '../pages/admin/AdmissionsReviewPage';
import { CertificatesAdminPage } from '../pages/admin/CertificatesAdminPage';
import { FinancePaymentsPage } from '../pages/admin/FinancePaymentsPage';
import { LmsAdminPage } from '../pages/admin/LmsAdminPage';
import { ReportsPage } from '../pages/admin/ReportsPage';
import { ProgrammesAdminPage } from '../pages/admin/ProgrammesAdminPage';
import { ProfilePage } from '../pages/account/ProfilePage';
import { ApplicantDashboardPage } from '../pages/applicant/ApplicantDashboardPage';
import { EnrollmentPaymentPage } from '../pages/applicant/EnrollmentPaymentPage';
import { TuitionReceiptPage } from '../pages/applicant/TuitionReceiptPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { RegisterPage } from '../pages/auth/RegisterPage';
import { LmsDashboardPage } from '../pages/lms/LmsDashboardPage';
import { LmsCourseDetailPage } from '../pages/lms/LmsCourseDetailPage';
import { CourseProgressPage } from '../pages/lms/CourseProgressPage';
import { LmsCertificatesPage } from '../pages/lms/LmsCertificatesPage';
import { LmsForumPage } from '../pages/lms/LmsForumPage';
import { LmsForumTopicPage } from '../pages/lms/LmsForumTopicPage';
import { LmsQuizPage } from '../pages/lms/LmsQuizPage';
import { InstructorCoursesPage } from '../pages/instructor/InstructorCoursesPage';
import { ConversationThreadPage } from '../pages/messages/ConversationThreadPage';
import { MessagesPage } from '../pages/messages/MessagesPage';
import { NotificationsPage } from '../pages/notifications/NotificationsPage';
import { ApplyPage } from '../pages/public/ApplyPage';
import { CertificateVerificationPage } from '../pages/public/CertificateVerificationPage';
import { FacilitatorsPage } from '../pages/public/FacilitatorsPage';
import { HomePage } from '../pages/public/HomePage';
import { ProgrammeDetailsPage } from '../pages/public/ProgrammeDetailsPage';
import { ProgrammesPage } from '../pages/public/ProgrammesPage';
import { WhyNacetemPage } from '../pages/public/WhyNacetemPage';
import { AuthRedirect } from '../routes/AuthRedirect';
import { ProtectedRoute } from '../routes/ProtectedRoute';
import { LMS_ROUTE_ROLES, MESSAGING_ROUTE_ROLES, REPORTS_ROUTE_ROLES } from '../lib/auth/roles';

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
        path: 'facilitators',
        element: <FacilitatorsPage />,
      },
      {
        path: 'why-nacetem',
        element: <WhyNacetemPage />,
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
        path: 'certificates/verify',
        element: <CertificateVerificationPage />,
      },
      {
        path: 'apply/:programmeSlug',
        element: (
          <ProtectedRoute allowedRoles={['applicant', 'admin']}>
            <ApplyPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'login',
        element: (
          <AuthRedirect>
            <LoginPage />
          </AuthRedirect>
        ),
      },
      {
        path: 'register',
        element: (
          <AuthRedirect>
            <RegisterPage />
          </AuthRedirect>
        ),
      },
      {
        path: 'profile',
        element: (
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'applicant',
        element: (
          <ProtectedRoute allowedRoles={['applicant', 'student', 'admin']}>
            <ApplicantDashboardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'enrollment/:applicationId',
        element: (
          <ProtectedRoute allowedRoles={['applicant', 'student', 'admin']}>
            <EnrollmentPaymentPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'payments/tuition/:reference',
        element: (
          <ProtectedRoute allowedRoles={['applicant', 'student', 'finance_officer', 'super_admin']}>
            <TuitionReceiptPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'admin',
        element: (
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminDashboardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'admin/programmes',
        element: (
          <ProtectedRoute allowedRoles={['admin']}>
            <ProgrammesAdminPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'admin/admissions',
        element: (
          <ProtectedRoute allowedRoles={['super_admin', 'admissions_officer']}>
            <AdmissionsReviewPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'admin/finance',
        element: (
          <ProtectedRoute allowedRoles={['super_admin', 'finance_officer']}>
            <FinancePaymentsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'admin/lms',
        element: (
          <ProtectedRoute allowedRoles={['admin']}>
            <LmsAdminPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'admin/certificates',
        element: (
          <ProtectedRoute allowedRoles={['admin']}>
            <CertificatesAdminPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'admin/announcements',
        element: (
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminAnnouncementsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'notifications',
        element: (
          <ProtectedRoute>
            <NotificationsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'messages',
        element: (
          <ProtectedRoute allowedRoles={MESSAGING_ROUTE_ROLES}>
            <MessagesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'messages/:conversationId',
        element: (
          <ProtectedRoute allowedRoles={MESSAGING_ROUTE_ROLES}>
            <ConversationThreadPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'lms',
        element: (
          <ProtectedRoute allowedRoles={LMS_ROUTE_ROLES}>
            <LmsDashboardPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'lms/courses/:courseId',
        element: (
          <ProtectedRoute allowedRoles={LMS_ROUTE_ROLES}>
            <LmsCourseDetailPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'lms/courses/:courseId/quiz/:quizId',
        element: (
          <ProtectedRoute allowedRoles={LMS_ROUTE_ROLES}>
            <LmsQuizPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'lms/certificates',
        element: (
          <ProtectedRoute allowedRoles={LMS_ROUTE_ROLES}>
            <LmsCertificatesPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'lms/courses/:courseId/forum',
        element: (
          <ProtectedRoute allowedRoles={['student', 'admin', 'instructor']}>
            <LmsForumPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'admin/reports',
        element: (
          <ProtectedRoute allowedRoles={REPORTS_ROUTE_ROLES}>
            <ReportsPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'lms/courses/:courseId/progress',
        element: (
          <ProtectedRoute allowedRoles={['instructor', 'admin']}>
            <CourseProgressPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'lms/courses/:courseId/forum/topics/:topicId',
        element: (
          <ProtectedRoute allowedRoles={['student', 'admin', 'instructor']}>
            <LmsForumTopicPage />
          </ProtectedRoute>
        ),
      },
      {
        path: 'instructor',
        element: (
          <ProtectedRoute allowedRoles={['instructor', 'admin']}>
            <InstructorCoursesPage />
          </ProtectedRoute>
        ),
      },
    ],
  },
]);
