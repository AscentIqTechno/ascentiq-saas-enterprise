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

import UserDashboard from './pages/user/UserDashboard.jsx';
import UserApps from './pages/user/UserApps.jsx';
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
import HrmsProtectedRoute from './components/hrms/HrmsProtectedRoute.jsx';
import HrmsPublicOnlyRoute from './components/hrms/HrmsPublicOnlyRoute.jsx';
import HRMSLanding from './pages/apps/hrms/HRMSLanding.jsx';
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
import MyAttendance from './pages/apps/hrms/ess/MyAttendance.jsx';
import MyLeaves from './pages/apps/hrms/ess/MyLeaves.jsx';
import MySlips from './pages/apps/hrms/ess/MySlips.jsx';
import MyProfile from './pages/apps/hrms/ess/MyProfile.jsx';

import ProtectedRoute from './components/shared/ProtectedRoute.jsx';
import PublicOnlyRoute from './components/shared/PublicOnlyRoute.jsx';
import { useAuthBootstrap } from './hooks/useAuthBootstrap.js';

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
        <Route path="/signup" element={<SignupPage />} />
      </Route>

      {/* ═══ HRMS STANDALONE (own auth, own layout) ═══ */}
      <Route
        path="/apps/hrms"
        element={
          <HrmsPublicOnlyRoute>
            <HRMSLanding />
          </HrmsPublicOnlyRoute>
        }
      />
      <Route
        path="/apps/hrms/register"
        element={
          <HrmsPublicOnlyRoute>
            <HRMSRegister />
          </HrmsPublicOnlyRoute>
        }
      />
      <Route
        path="/apps/hrms/login"
        element={
          <HrmsPublicOnlyRoute>
            <HRMSLogin />
          </HrmsPublicOnlyRoute>
        }
      />
      <Route
        path="/apps/hrms/dashboard"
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

        {/* Employee Self-Service */}
        <Route path="my-attendance" element={<MyAttendance />} />
        <Route path="my-leaves" element={<MyLeaves />} />
        <Route path="my-slips" element={<MySlips />} />
        <Route path="my-profile" element={<MyProfile />} />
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
        <Route path="content" element={<AdminContent />} />
        <Route path="settings" element={<AdminSettings />} />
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
        <Route path="builder" element={<BuilderHome />} />
        <Route path="builder/new" element={<BuilderCreate />} />
        <Route path="builder/:id" element={<BuilderEdit />} />
        <Route path="builder/:id/preview" element={<BuilderPreview />} />
        <Route path="billing" element={<UserBilling />} />
        <Route path="team" element={<UserTeam />} />
        <Route path="settings" element={<UserSettings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </HrmsAuthProvider>
  );
}
