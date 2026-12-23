import {Navigate, Route, Routes} from 'react-router-dom';
import {ROLES} from '../data/mockData';
import {useAuth} from '../hooks/useAuth';
import DashboardLayout from '../layouts/DashboardLayout';
import AccessDeniedPage from '../pages/AccessDeniedPage';
import AiCopilotPage from '../pages/AiCopilotPage';
import AuditTrailPage from '../pages/AuditTrailPage';
import BankingSecurityPage from '../pages/BankingSecurityPage';
import GovernmentSecurityPage from '../pages/GovernmentSecurityPage';
import HealthcareSecurityPage from '../pages/HealthcareSecurityPage';
import HoneypotSystemPage from '../pages/HoneypotSystemPage';
import LoginPage from '../pages/LoginPage';
import MainDashboardPage from '../pages/MainDashboardPage';
import NotFoundPage from '../pages/NotFoundPage';
import RealtimeMonitoringPage from '../pages/RealtimeMonitoringPage';
import ReportsAnalyticsPage from '../pages/ReportsAnalyticsPage';
import SecurityAlertsPage from '../pages/SecurityAlertsPage';
import SettingsPage from '../pages/SettingsPage';
import SignupPage from '../pages/SignupPage';
import ProtectedRoute from './ProtectedRoute';

function RootRedirect() {
  const {user} = useAuth();
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <Navigate to={ROLES[user.role].defaultRoute} replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Root & Auth */}
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      {/* Super Admin Main Dashboard */}
      <Route element={<ProtectedRoute requireSuperAdmin />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<MainDashboardPage />} />
        </Route>
      </Route>

      {/* Domain-Specific Protected Dashboards */}
      <Route element={<ProtectedRoute requiredDomain="Government" />}>
        <Route element={<DashboardLayout />}>
          <Route path="/domains/government" element={<GovernmentSecurityPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute requiredDomain="Banking" />}>
        <Route element={<DashboardLayout />}>
          <Route path="/domains/banking" element={<BankingSecurityPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute requiredDomain="Healthcare" />}>
        <Route element={<DashboardLayout />}>
          <Route path="/domains/healthcare" element={<HealthcareSecurityPage />} />
        </Route>
      </Route>

      {/* Shared Authenticated Security Management Pages */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/alerts" element={<SecurityAlertsPage />} />
          <Route path="/honeypots" element={<HoneypotSystemPage />} />
          <Route path="/audit-trail" element={<AuditTrailPage />} />
          <Route path="/reports" element={<ReportsAnalyticsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/copilot" element={<AiCopilotPage />} />
          <Route path="/monitoring" element={<RealtimeMonitoringPage />} />
        </Route>
      </Route>

      {/* System Pages */}
      <Route path="/access-denied" element={<AccessDeniedPage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
