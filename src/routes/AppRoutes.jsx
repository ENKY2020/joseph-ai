import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { AuthProvider } from "../context/AuthContext";
import ProtectedRoute from "./ProtectedRoute";

import AppShell from "../components/layout/AppShell";

import LoginPage from "../pages/auth/LoginPage";
import AdminDashboard from "../pages/admin/AdminDashboard";
import DashboardHome from "../pages/dashboard/DashboardHome";
import GroupsPage from "../pages/groups/GroupsPage";
import PaymentsPage from "../pages/payments/PaymentsPage";
import SavingsPage from "../pages/savings/SavingsPage";
import TrainingPage from "../pages/training/TrainingPage";
import LoanAccessPage from "../pages/loans/LoanAccessPage";

function ProtectedShell({ children, adminOnly = false }) {
  return (
    <ProtectedRoute adminOnly={adminOnly}>
      <AppShell>{children}</AppShell>
    </ProtectedRoute>
  );
}

function AppRoutes() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedShell>
                <DashboardHome />
              </ProtectedShell>
            }
          />

          <Route
            path="/groups"
            element={
              <ProtectedShell>
                <GroupsPage />
              </ProtectedShell>
            }
          />

          <Route
            path="/training"
            element={
              <ProtectedShell>
                <TrainingPage />
              </ProtectedShell>
            }
          />

          <Route
            path="/savings"
            element={
              <ProtectedShell>
                <SavingsPage />
              </ProtectedShell>
            }
          />

          <Route
            path="/loans"
            element={
              <ProtectedShell>
                <LoanAccessPage />
              </ProtectedShell>
            }
          />

          <Route
            path="/payments"
            element={
              <ProtectedShell>
                <PaymentsPage />
              </ProtectedShell>
            }
          />

          <Route
            path="/admin"
            element={
              <ProtectedShell adminOnly>
                <AdminDashboard />
              </ProtectedShell>
            }
          />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default AppRoutes;