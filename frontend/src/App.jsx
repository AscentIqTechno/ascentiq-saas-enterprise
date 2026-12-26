import { Routes, Route, Navigate } from 'react-router-dom';

import PublicLayout from './layouts/PublicLayout.jsx';
import UserLayout from './layouts/UserLayout.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';

import HomePage from './pages/public/HomePage.jsx';
import LoginPage from './pages/public/LoginPage.jsx';
import SignupPage from './pages/public/SignupPage.jsx';

import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminProducts from './pages/admin/AdminProducts.jsx';
import AdminCategories from './pages/admin/AdminCategories.jsx';
import AdminTenants from './pages/admin/AdminTenants.jsx';
import AdminUsers from './pages/admin/AdminUsers.jsx';
import AdminContent from './pages/admin/AdminContent.jsx';
import AdminSettings from './pages/admin/AdminSettings.jsx';
import AdminStorage from './pages/admin/AdminStorage.jsx';
import AdminPayments from './pages/admin/AdminPayments.jsx';
import AdminNotifications from './pages/admin/AdminNotifications.jsx';

import UserDashboard from './pages/user/UserDashboard.jsx';
import UserApps from './pages/user/UserApps.jsx';
import PublishApps from './pages/user/PublishApps.jsx';
import UserBilling from './pages/user/UserBilling.jsx';
import UserTeam from './pages/user/UserTeam.jsx';
import UserSettings from './pages/user/UserSettings.jsx';

import BuilderHome from './pages/apps/builder/BuilderHome.jsx';
import BuilderCreate from './pages/apps/builder/BuilderCreate.jsx';
import BuilderEdit from './pages/apps/builder/BuilderEdit.jsx';
import BuilderPreview from './pages/apps/builder/BuilderPreview.jsx';

// HRMS

// HRMS standalone auth
import { HrmsAuthProvider } from './context/HrmsAuthContext.jsx';
import HRMSI18nLayout from './pages/apps/hrms/components/HRMSI18nLayout.jsx';
import HrmsProtectedRoute from './components/hrms/HrmsProtectedRoute.jsx';
import HrmsPublicOnlyRoute from './components/hrms/HrmsPublicOnlyRoute.jsx';
import HRMSLanding from './pages/apps/hrms/HRMSLanding.jsx';
import HRMSForgotPassword from './pages/apps/hrms/HRMSForgotPassword.jsx';
import HRMSResetPassword from './pages/apps/hrms/HRMSResetPassword.jsx';
import InviteAccept from './pages/auth/InviteAccept.jsx';
import HRMSRegister from './pages/apps/hrms/HRMSRegister.jsx';
import HRMSLogin from './pages/apps/hrms/HRMSLogin.jsx';
import HRMSAdminLayout from './pages/apps/hrms/HRMSAdminLayout.jsx';
import HRMSDashboard from './pages/apps/hrms/HRMSDashboard.jsx';
import HRMSEmployees from './pages/apps/hrms/HRMSEmployees.jsx';
import HRMSDepartments from './pages/apps/hrms/HRMSDepartments.jsx';
import HRMSAttendance from './pages/apps/hrms/HRMSAttendance.jsx';
import HRMSLeaves from './pages/apps/hrms/HRMSLeaves.jsx';
import HRMSPayroll from './pages/apps/hrms/HRMSPayroll.jsx';
import HRMSSalarySlips from './pages/apps/hrms/HRMSSalarySlips.jsx';
import HRMSBilling from './pages/apps/hrms/HRMSBilling.jsx';
import HRMSPayouts from './pages/apps/hrms/HRMSPayouts.jsx';
import HRMSReports from './pages/apps/hrms/HRMSReports.jsx';
import HRMSEmployeeView from './pages/apps/hrms/HRMSEmployeeView.jsx';
import HRMSSettings from './pages/apps/hrms/HRMSSettings.jsx';
import HRMSProfile from './pages/apps/hrms/HRMSProfile.jsx';
import MyAttendance from './pages/apps/hrms/ess/MyAttendance.jsx';
import MyLeaves from './pages/apps/hrms/ess/MyLeaves.jsx';
import MySlips from './pages/apps/hrms/ess/MySlips.jsx';
import MyProfile from './pages/apps/hrms/ess/MyProfile.jsx';

import ProtectedRoute from './components/shared/ProtectedRoute.jsx';
import NotFound from './pages/NotFound.jsx';
import PublicOnlyRoute from './components/shared/PublicOnlyRoute.jsx';
import { useAuthBootstrap } from './hooks/useAuthBootstrap.js';
import ForgotPassword from './pages/public/ForgotPassword.jsx';
import ResetPassword from './pages/public/ResetPassword.jsx';

export default function App() {
  useAuthBootstrap();

  return (
    <HrmsAuthProvider>
    <Routes>
      {/* ═══ PUBLIC — anonymous only ═══ */}
      <Route
        element={
          <PublicOnlyRoute>
            <PublicLayout />
          </PublicOnlyRoute>
        }
      >
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/invite/:token" element={<InviteAccept />} />
        <Route path="/apps/:tenantSlug/:appSlug/invite/:token" element={<InviteAccept />} />
        <Route path="/apps/jira/invite/:token" element={<InviteAccept />} />
        <Route path="/apps/follow/invite/:token" element={<InviteAccept />} />
        <Route path="/apps/builder/invite/:token" element={<InviteAccept />} />
      </Route>

      {/* ═══ HRMS STANDALONE (own auth, own layout) ═══ */}
      <Route element={<HRMSI18nLayout />}>
      <Route
        path="/apps/:tenantSlug/:appSlug"
        element={
          <HrmsPublicOnlyRoute>
            <HRMSLanding />
          </HrmsPublicOnlyRoute>
        }
      />
      <Route
        path="/apps/:tenantSlug/:appSlug/register"
        element={
          <HrmsPublicOnlyRoute>
            <HRMSRegister />
          </HrmsPublicOnlyRoute>
        }
      />
      <Route
        path="/apps/:tenantSlug/:appSlug/login"
        element={
          <HrmsPublicOnlyRoute>
            <HRMSLogin />
          </HrmsPublicOnlyRoute>
        }
      />
      <Route
        path="/apps/:tenantSlug/:appSlug/forgot-password"
        element={
          <HrmsPublicOnlyRoute>
            <HRMSForgotPassword />
          </HrmsPublicOnlyRoute>
        }
      />
      <Route
        path="/apps/:tenantSlug/:appSlug/reset-password/:token"
        element={
          <HrmsPublicOnlyRoute>
            <HRMSResetPassword />
          </HrmsPublicOnlyRoute>
        }
      />
      <Route
        path="/apps/:tenantSlug/:appSlug/dashboard"
        element={
          <HrmsProtectedRoute>
            <HRMSAdminLayout />
          </HrmsProtectedRoute>
        }
      >
        <Route index element={<HRMSDashboard />} />
        <Route path="employees" element={<HRMSEmployees />} />
        <Route path="employees/:id" element={<HRMSEmployeeView />} />
        <Route path="departments" element={<HRMSDepartments />} />
        <Route path="attendance" element={<HRMSAttendance />} />
        <Route path="leaves" element={<HRMSLeaves />} />
        <Route path="payroll" element={<HRMSPayroll />} />
        <Route path="salary-slips" element={<HRMSSalarySlips />} />
        <Route path="billing" element={<HRMSBilling />} />
        <Route path="payouts" element={<HRMSPayouts />} />
        <Route path="reports" element={<HRMSReports />} />
        <Route path="settings" element={<HRMSSettings />} />
        <Route path="profile" element={<HRMSProfile />} />

        {/* Employee Self-Service */}
        <Route path="me/attendance" element={<MyAttendance />} />
        <Route path="me/leaves" element={<MyLeaves />} />
        <Route path="me/slips" element={<MySlips />} />
        <Route path="me/profile" element={<MyProfile />} />
      </Route>
      </Route>

      {/* ═══ ADMIN CONSOLE — master only ═══ */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute portal="admin">
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="tenants" element={<AdminTenants />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="content" element={<Navigate to="/admin/settings/content" replace />} />
        <Route path="settings">
          <Route index element={<Navigate to="platform-settings" replace />} />
          <Route path="platform-settings" element={<AdminSettings />} />
          <Route path="content" element={<AdminContent />} />
          <Route path="storage" element={<AdminStorage />} />
          <Route path="payments" element={<AdminPayments />} />
          <Route path="notifications" element={<AdminNotifications />} />
        </Route>
        <Route path="profile" element={<UserSettings />} />
      </Route>

      {/* ═══ USER DASHBOARD — regular users only ═══ */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute portal="user">
            <UserLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<UserDashboard />} />
        <Route path="apps" element={<UserApps />} />
        <Route path="publish" element={<PublishApps />} />
        <Route path="builder" element={<BuilderHome />} />
        <Route path="builder/new" element={<BuilderCreate />} />
        <Route path="builder/:id" element={<BuilderEdit />} />
        <Route path="builder/:id/preview" element={<BuilderPreview />} />
        <Route path="billing" element={<UserBilling />} />
        <Route path="team" element={<UserTeam />} />
        <Route path="settings" element={<UserSettings />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
    </HrmsAuthProvider>
  );
}
