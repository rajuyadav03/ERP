import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { ERPProvider } from "@/context/ERPContext";
import AppLayout from "@/components/layout/AppLayout";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import Products from "@/pages/Products";
import Inventory from "@/pages/Inventory";
import Sales from "@/pages/Sales";
import Customers from "@/pages/Customers";
import Suppliers from "@/pages/Suppliers";
import Purchases from "@/pages/Purchases";
import HR from "@/pages/HR";
import Accounting from "@/pages/Accounting";
import Reports from "@/pages/Reports";
import Settings from "@/pages/Settings";
import NotFound from "@/pages/NotFound";
import { rolePermissions } from "@/data/mockData";

const queryClient = new QueryClient();

const ProtectedRoute = ({ children, module }: { children: React.ReactNode; module?: string }) => {
  const { isAuthenticated, user } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (module && user) {
    const allowed = rolePermissions[user.role];
    if (!allowed.includes(module)) return <Navigate to="/" replace />;
  }
  return <AppLayout>{children}</AppLayout>;
};

const AppRoutes = () => {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/" element={<ProtectedRoute module="Dashboard"><Dashboard /></ProtectedRoute>} />
      <Route path="/products" element={<ProtectedRoute module="Products"><Products /></ProtectedRoute>} />
      <Route path="/inventory" element={<ProtectedRoute module="Inventory"><Inventory /></ProtectedRoute>} />
      <Route path="/sales" element={<ProtectedRoute module="Sales"><Sales /></ProtectedRoute>} />
      <Route path="/purchases" element={<ProtectedRoute module="Purchases"><Purchases /></ProtectedRoute>} />
      <Route path="/customers" element={<ProtectedRoute module="Customers"><Customers /></ProtectedRoute>} />
      <Route path="/suppliers" element={<ProtectedRoute module="Suppliers"><Suppliers /></ProtectedRoute>} />
      <Route path="/hr" element={<ProtectedRoute module="HR"><HR /></ProtectedRoute>} />
      <Route path="/accounting" element={<ProtectedRoute module="Accounting"><Accounting /></ProtectedRoute>} />
      <Route path="/reports" element={<ProtectedRoute module="Reports"><Reports /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute module="Settings"><Settings /></ProtectedRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner />
      <AuthProvider>
        <ERPProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </ERPProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
