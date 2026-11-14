import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { ProtectedRoute } from "@/components/guards/ProtectedRoute";
import { PublicRoute } from "@/components/guards/PublicRoute";

// Auth pages
import { LoginPage } from "@/pages/auth/LoginPage";
import { OtpPage } from "@/pages/auth/OtpPage";
import { RegisterPage } from "@/pages/auth/RegisterPage";
import { ConfirmMobilePage } from "@/pages/auth/ConfirmMobilePage";
import { HandoffPage } from "@/pages/auth/HandoffPage";

// Renter pages
import { DashboardPage } from "@/pages/DashboardPage";
import { ProjectsPage } from "@/pages/ProjectsPage";
import { ProjectDetailPage } from "@/pages/ProjectDetailPage";
import { RequestsPage } from "@/pages/RequestsPage";
import { CreateRequestPage } from "@/pages/requests/CreateRequestPage";
import { RequestDetailPage } from "@/pages/requests/RequestDetailPage";
import { ContractsPage } from "@/pages/ContractsPage";
import { ContractDetailPage } from "@/pages/contracts/ContractDetailPage";
import { ReportsPage } from "@/pages/ReportsPage";
import { SettingsPage } from "@/pages/SettingsPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { MaterialRequestDetailPage, MaterialRequestsPage } from "@/materials/RequestPages";
import {
  MaterialQuotationDetailPage,
  MaterialQuotationsPage,
  QuotationRequestDetailPage,
  QuotationRequestsPage,
} from "@/materials/QuotePages";
import { MaterialContractDetailPage, MaterialContractsPage } from "@/materials/ContractPages";

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Auth Routes */}
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/login/otp" element={<OtpPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/confirm-mobile" element={<ConfirmMobilePage />} />
        </Route>

        {/* Direct SMS Link Confirmation Routes (accessible even if logged in) */}
        <Route path="/auth/handoff" element={<HandoffPage />} />
        <Route path="/smsConfirm/:mobile/:otp" element={<ConfirmMobilePage />} />
        <Route path="/smsConfirm/:mobile" element={<ConfirmMobilePage />} />
        <Route path="/confirm-mobile/:mobile/:otp" element={<ConfirmMobilePage />} />

        {/* Protected Renter Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:id" element={<ProjectDetailPage />} />
            <Route path="/requests" element={<RequestsPage />} />
            <Route path="/requests/new" element={<CreateRequestPage />} />
            <Route path="/requests/:id" element={<RequestDetailPage />} />
            <Route path="/contracts" element={<ContractsPage />} />
            <Route path="/contracts/:id" element={<ContractDetailPage />} />
            <Route path="/material-requests" element={<MaterialRequestsPage />} />
            <Route path="/material-requests/:id" element={<MaterialRequestDetailPage />} />
            <Route path="/quotation-requests" element={<QuotationRequestsPage />} />
            <Route path="/quotation-requests/:id" element={<QuotationRequestDetailPage />} />
            <Route path="/material-quotations" element={<MaterialQuotationsPage />} />
            <Route path="/material-quotations/:id" element={<MaterialQuotationDetailPage />} />
            <Route path="/material-contracts" element={<MaterialContractsPage />} />
            <Route path="/material-contracts/:id" element={<MaterialContractDetailPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/profile" element={<SettingsPage />} />
          </Route>
        </Route>

        {/* Fallback 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
