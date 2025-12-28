import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { NotificationProvider } from "@/contexts/NotificationContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { ThemeProvider } from "@/components/ThemeProvider";
import { DashboardLayout } from "@/components/layout/DashboardLayout";

import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import GrievanceList from "./pages/Grievances/GrievanceList";
import GrievanceDetail from "./pages/Grievances/GrievanceDetail";
import MyGrievances from "./pages/MyGrievances";
import AssignedToMe from "./pages/AssignedToMe";
import Reports from "./pages/Reports";
import Users from "./pages/Admin/Users";
import Departments from "./pages/Admin/Departments";
import Categories from "./pages/Admin/Categories";
import SLASettings from "./pages/Admin/SLASettings";
import Workflows from "./pages/Admin/Workflows";
import AuditLogs from "./pages/Admin/AuditLogs";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem value={{ light: "light", dark: "dark", "super-dark": "super-dark" }}>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <NotificationProvider>
            <Routes>
              <Route path="/auth" element={<Auth />} />
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <DashboardLayout>
                      <Dashboard />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/grievances"
                element={
                  <ProtectedRoute>
                    <DashboardLayout>
                      <GrievanceList />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/grievances/:id"
                element={
                  <ProtectedRoute>
                    <DashboardLayout>
                      <GrievanceDetail />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-grievances"
                element={
                  <ProtectedRoute>
                    <DashboardLayout>
                      <MyGrievances />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/assigned-to-me"
                element={
                  <ProtectedRoute minRole="handler">
                    <DashboardLayout>
                      <AssignedToMe />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/reports"
                element={
                  <ProtectedRoute minRole="handler">
                    <DashboardLayout>
                      <Reports />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <ProtectedRoute minRole="admin">
                    <DashboardLayout>
                      <Users />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/departments"
                element={
                  <ProtectedRoute minRole="admin">
                    <DashboardLayout>
                      <Departments />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/categories"
                element={
                  <ProtectedRoute minRole="admin">
                    <DashboardLayout>
                      <Categories />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/sla"
                element={
                  <ProtectedRoute minRole="admin">
                    <DashboardLayout>
                      <SLASettings />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/workflows"
                element={
                  <ProtectedRoute minRole="admin">
                    <DashboardLayout>
                      <Workflows />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/audit-logs"
                element={
                  <ProtectedRoute minRole="admin">
                    <DashboardLayout>
                      <AuditLogs />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/settings"
                element={
                  <ProtectedRoute>
                    <DashboardLayout>
                      <Settings />
                    </DashboardLayout>
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </NotificationProvider>
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;

