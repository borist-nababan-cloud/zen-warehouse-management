/**
 * App Component
 *
 * Main application component with routing configuration.
 * Sets up React Router, TanStack Query, and Toaster for notifications.
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider, QueryCache } from '@tanstack/react-query'
import { Toaster, toast } from 'sonner'
import { LoginPage } from '@/pages/LoginPage'
import { AuthCallbackPage } from '@/pages/AuthCallbackPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { ProductPage } from '@/pages/master/ProductPage'
import { MasterTypePage } from '@/pages/master/MasterTypePage'
import { PriceUnitManagerPage } from '@/pages/master/PriceUnitManagerPage'
import { FinancialDashboardPage } from './pages/posdashboard/FinancialDashboardPage'
import { FinancialAccountsPage } from './pages/finance/FinancialAccountsPage'
import { GeneralTransactionsPage } from './pages/finance/GeneralTransactionsPage'
import { TransactionCategoriesPage } from './pages/finance/TransactionCategoriesPage'
import { SupplierPaydownPage } from './pages/finance/SupplierPaydownPage'
import { OperationalDashboardPage } from './pages/posdashboard/OperationalDashboardPage'
import { ProductMixDashboardPage } from './pages/posdashboard/ProductMixDashboardPage'
import { PeakHoursDashboardPage } from './pages/posdashboard/PeakHoursDashboardPage'
import { PosLiveDashboardPage } from './pages/posdashboard/PosLiveDashboardPage'
import { PosPeriodicDashboardPage } from './pages/posdashboard/PosPeriodicDashboardPage'
import { MasterTargetPage } from './pages/posdashboard/MasterTargetPage'
import { OutletReportEmailsPage } from './pages/posdashboard/OutletReportEmailsPage'
import { GcListPage } from './pages/pos/GcListPage'
import { GcComplimentPage } from './pages/pos/GcComplimentPage'
import { TherapistFlowPage } from './pages/pos/TherapistFlowPage'
import { BookingPage } from './pages/pos/BookingPage'
import { PosMasterMenuPage } from './pages/pos/PosMasterMenuPage'
import { OutletInfoPage } from './pages/master/OutletInfoPage'
import { IssueCategoriesPage } from './pages/master/IssueCategoriesPage'
import { ShrinkageCategoriesPage } from './pages/master/ShrinkageCategoriesPage'
import { SupplierPage } from '@/pages/master/SupplierPage'
import { CustomerPage } from '@/pages/master/CustomerPage'
import { CustomerSalesOrderListPage } from '@/pages/customer-sales/CustomerSalesOrderListPage'
import { CustomerSalesOrderCreatePage } from '@/pages/customer-sales/CustomerSalesOrderCreatePage'
import { CustomerGoodsIssuePage } from '@/pages/customer-sales/CustomerGoodsIssuePage'
import { CustomerInvoicingPage } from '@/pages/customer-sales/CustomerInvoicingPage'
import { ReportCustomerShipmentsPage } from '@/pages/customer-sales/ReportCustomerShipmentsPage'
import { ReportCustomerSalesPage } from '@/pages/customer-sales/ReportCustomerSalesPage'
import { CustomerSettlementPage } from '@/pages/finance/CustomerSettlementPage'
import { UserManagementPage } from '@/pages/UserManagementPage'
import { AnnouncementsPage } from '@/pages/admin/AnnouncementsPage'
import { UnderConstructionPage } from '@/pages/UnderConstructionPage'
import { UnauthorizedPage } from '@/pages/UnauthorizedPage'
import { PurchaseOrderCreatePage } from '@/pages/procurement/PurchaseOrderCreatePage'
import { PurchaseOrderListPage } from '@/pages/procurement/PurchaseOrderListPage'
import { PurchaseOrderPrintPage } from '@/pages/procurement/PurchaseOrderPrintPage'
import { GoodsReceiptCreatePage } from '@/pages/procurement/GoodsReceiptCreatePage'
import { GoodsReceiptListPage } from '@/pages/procurement/GoodsReceiptListPage'
import { GoodsReceiptPrintPage } from '@/pages/procurement/GoodsReceiptPrintPage'
import { GoodsReceiptDetailPage } from '@/pages/procurement/GoodsReceiptDetailPage'
import { InvoicingPoPage } from '@/pages/procurement/InvoicingPoPage'
import { ReportGrSupplierPage } from '@/pages/procurement/ReportGrSupplierPage'
import { RecipeListPage } from '@/pages/production/RecipeListPage'
import { RecipeFormPage } from '@/pages/production/RecipeFormPage'
import { ProductionRunPage } from '@/pages/production/ProductionRunPage'
import { ProductionCostYieldPage } from '@/pages/production/ProductionCostYieldPage'
import { ShrinkageFormPage } from '@/pages/inventory/ShrinkageFormPage'
import { StockOpnamePage } from '@/pages/inventory/StockOpnamePage'
import StockOpnameApprovalPage from '@/pages/inventory/StockOpnameApprovalPage'
import InventoryReportPage from '@/pages/inventory/InventoryReportPage'
import InventoryQtyReportPage from '@/pages/inventory/InventoryQtyReportPage'
import StockCardPage from '@/pages/inventory/StockCardPage'
import ShrinkageReportPage from '@/pages/inventory/ShrinkageReportPage'
import StockOpnameVariancePage from '@/pages/inventory/StockOpnameVariancePage'
import InternalUsageListPage from '@/pages/inventory/InternalUsageListPage'
import InternalUsageFormPage from '@/pages/inventory/InternalUsageFormPage'
import InternalUsagePrint from '@/components/print/InternalUsagePrint'
import InternalReturnListPage from '@/pages/inventory/InternalReturnListPage'
import InternalReturnFormPage from '@/pages/inventory/InternalReturnFormPage'
import ReportInternalUsagePage from '@/pages/inventory/ReportInternalUsagePage'
import ReportInternalReturnPage from '@/pages/inventory/ReportInternalReturnPage'
import ApAgingReportPage from '@/pages/finance/ApAgingReportPage'
import CashFlowReportPage from '@/pages/finance/CashFlowReportPage'
import { OutstandingPoReportPage } from '@/pages/procurement/OutstandingPoReportPage'
import { SupplierPerformanceReportPage } from '@/pages/procurement/SupplierPerformanceReportPage'
import PoReportPage from '@/pages/procurement/PoReportPage'
import InvoicesReportPage from '@/pages/finance/InvoicesReportPage'
import PurchaseInvoicePrint from '@/pages/finance/PurchaseInvoicePrint'

import StoCreatePage from '@/pages/sto/StoCreatePage'
import StoRequestListPage from '@/pages/sto/StoRequestListPage'
import StoRequestCreatePage from '@/pages/sto/StoRequestCreatePage'
import StoGoodsIssuePage from '@/pages/sto/StoGoodsIssuePage'
import StoApprovalPage from '@/pages/sto/StoApprovalPage'
import StoGoodsReceiptPage from '@/pages/sto/StoGoodsReceiptPage'
import StoInvoicingPage from '@/pages/sto/StoInvoicingPage'
import StoPaydownPage from '@/pages/finance/StoPaydownPage'
import StoListPage from '@/pages/sto/StoListPage'
import { StoDetailPage } from '@/pages/sto/StoDetailPage'
import { StoPrintPage } from '@/pages/sto/StoPrintPage'
import { ReportStoSummaryPage } from '@/pages/sto/ReportStoSummaryPage'
import { ReportStoSummaryItemsPage } from '@/pages/sto/ReportStoSummaryItemsPage'
import { ReportStoTransitPage } from '@/pages/sto/ReportStoTransitPage'
import { ReportStoOrderPage } from '@/pages/sto/ReportStoOrderPage'
import { ReportStoOrderItemsPage } from '@/pages/sto/ReportStoOrderItemsPage'
import { ReportStoReceiptPage } from '@/pages/sto/ReportStoReceiptPage'
import { ReportStoReceiptItemsPage } from '@/pages/sto/ReportStoReceiptItemsPage'
import { ReportStoRequestPage } from '@/pages/sto/ReportStoRequestPage'
import StoSettlementPage from '@/pages/finance/StoSettlementPage'
import StoArReportPage from '@/pages/finance/StoArReportPage'

import { ChangePasswordPage } from '@/pages/ChangePasswordPage'
import { TutorialPage } from '@/pages/TutorialPage'
import { NotificationsPage } from '@/pages/NotificationsPage'
import { PWAInstallBanner } from '@/components/PWAInstallBanner'
import { MasterFacilitiesPage } from '@/pages/web/MasterFacilitiesPage'
import { GalleryPage } from '@/pages/web/GalleryPage'
import { ServicesMenuPage } from '@/pages/web/ServicesMenuPage'
import { UserTestimonialsPage } from '@/pages/web/UserTestimonialsPage'
import { NewsPromoPage } from '@/pages/web/NewsPromoPage'
import { CrmInboxOutletPage } from '@/pages/crm/CrmInboxOutletPage'
import { CrmInboxHoldingPage } from '@/pages/crm/CrmInboxHoldingPage'
import { WhatsAppOutletPage } from '@/pages/crm/WhatsAppOutletPage'
import { WhatsAppHoldingPage } from '@/pages/crm/WhatsAppHoldingPage'
import { GuestRatingReportPage } from '@/pages/crm/GuestRatingReportPage'
import { TrCategoryPage } from '@/pages/hrd/TrCategoryPage'
import { TrVariablePage } from '@/pages/hrd/TrVariablePage'
import { TrCreateEvaluationPage } from '@/pages/hrd/TrCreateEvaluationPage'
import { TrReportListPage } from '@/pages/hrd/TrReportListPage'
import { TrPerformancePage } from '@/pages/hrd/TrPerformancePage'
import { MasterFaultsPage } from '@/pages/hrd/MasterFaultsPage'
import { TrFaultsPage } from '@/pages/hrd/TrFaultsPage'
import { ReportTrFaultsPage } from '@/pages/hrd/ReportTrFaultsPage'
import { KaryawanInfoPage } from '@/pages/hrd/KaryawanInfoPage'
import { KpiVariablePage } from '@/pages/hrd/KpiVariablePage'
import { KpiMasterFaultsPage } from '@/pages/hrd/KpiMasterFaultsPage'
import { EmployeeFaultsPage } from '@/pages/hrd/EmployeeFaultsPage'
import { EmployeeKpiPage } from '@/pages/hrd/EmployeeKpiPage'
import { ReportEmployeeFaultsPage } from '@/pages/hrd/ReportEmployeeFaultsPage'
import { ReportEmployeeKpiPage } from '@/pages/hrd/ReportEmployeeKpiPage'
import { ProtectedRoute, PublicRoute } from '@/components/ProtectedRoute'
import { useAuthStateSync } from '@/hooks/useAuth'

// ============================================
// TANSTACK QUERY CONFIGURATION
// ============================================

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
  queryCache: new QueryCache({
    onError: (error) => {
      const errorMsg = error instanceof Error ? error.message : String(error)
      // Suppress specific session errors to prevent spamming toasts
      if (
        errorMsg.includes('Failed to load session') ||
        errorMsg.includes('Invalid Refresh Token') ||
        errorMsg.includes('Refresh Token Not Found')
      ) {
        console.warn('Session error suppressed:', errorMsg)
        return
      }
      // Show other errors
      toast.error(`Error: ${errorMsg}`)
    },
  }),
})

// ============================================
// APP COMPONENT
// ============================================

function AuthSessionSync() {
  useAuthStateSync()
  return null
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthSessionSync />
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />
          <Route
            path="/unauthorized"
            element={
              <PublicRoute redirectTo="/dashboard">
                <UnauthorizedPage />
              </PublicRoute>
            }
          />
          <Route
            path="/auth/callback"
            element={<AuthCallbackPage />}
          />

          {/* Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />

          {/* Financial Dashboard - New Module */}
          <Route
            path="/dashboard/financial"
            element={
              <ProtectedRoute allowedRoles={[1, 5, 6, 8]}>
                <FinancialDashboardPage />
              </ProtectedRoute>
            }
          />

          {/* Operational Dashboard - New Module */}
          <Route
            path="/dashboard/operational"
            element={
              <ProtectedRoute allowedRoles={[1, 5, 6, 8]}>
                <OperationalDashboardPage />
              </ProtectedRoute>
            }
          />

          {/* Product Mix Dashboard - New Module */}
          <Route
            path="/dashboard/product-mix"
            element={
              <ProtectedRoute allowedRoles={[1, 5, 6, 8]}>
                <ProductMixDashboardPage />
              </ProtectedRoute>
            }
          />

          {/* Peak Hours Dashboard - New Module */}
          <Route
            path="/dashboard/peak-hours"
            element={
              <ProtectedRoute allowedRoles={[1, 5, 6, 8]}>
                <PeakHoursDashboardPage />
              </ProtectedRoute>
            }
          />

          {/* POS Dashboard - Live Report */}
          <Route
            path="/pos-dashboard/live"
            element={
              <ProtectedRoute allowedRoles={[5, 8, 13]}>
                <PosLiveDashboardPage />
              </ProtectedRoute>
            }
          />

          {/* POS Dashboard - Periodic Report */}
          <Route
            path="/pos-dashboard/periodic"
            element={
              <ProtectedRoute allowedRoles={[5, 8, 13]}>
                <PosPeriodicDashboardPage />
              </ProtectedRoute>
            }
          />

          {/* POS Dashboard - Master Target */}
          <Route
            path="/pos-dashboard/master-target"
            element={
              <ProtectedRoute allowedRoles={[5, 8, 13]}>
                <MasterTargetPage />
              </ProtectedRoute>
            }
          />

          {/* POS Dashboard - Email Laporan Outlet (Strict Role 8 & 13 ONLY) */}
          <Route
            path="/pos-dashboard/outlet-report-emails"
            element={
              <ProtectedRoute allowedRoles={[8, 13]} strictRoles>
                <OutletReportEmailsPage />
              </ProtectedRoute>
            }
          />

          {/* POS - GC List */}
          <Route
            path="/pos/gc-list"
            element={
              <ProtectedRoute allowedRoles={[5, 6, 8, 13, 14, 19, 20]} strictRoles>
                <GcListPage />
              </ProtectedRoute>
            }
          />

          {/* POS - Generate GC Compliment */}
          <Route
            path="/pos/gc-compliment"
            element={
              <ProtectedRoute
                allowedRoles={[5, 6, 8]}
                strictRoles
                roleOutletRestriction={{ 6: ['111'] }}
              >
                <GcComplimentPage />
              </ProtectedRoute>
            }
          />

          {/* POS - Therapist Flow */}
          <Route
            path="/pos/therapist-flow"
            element={
              <ProtectedRoute allowedRoles={[5, 6, 8, 11, 13, 14, 15, 16, 19, 20]} strictRoles>
                <TherapistFlowPage />
              </ProtectedRoute>
            }
          />

          {/* POS - Booking */}
          <Route
            path="/pos/booking"
            element={
              <ProtectedRoute allowedRoles={[5, 6, 8, 11, 13, 14, 15, 16, 19, 20]} strictRoles>
                <BookingPage />
              </ProtectedRoute>
            }
          />

          {/* POS - Master Menu */}
          <Route
            path="/pos/master-menu"
            element={
              <ProtectedRoute allowedRoles={[5, 6, 8, 10, 18]} strictRoles>
                <PosMasterMenuPage />
              </ProtectedRoute>
            }
          />

          {/* Product Page - Master Data */}
          <Route
            path="/product"
            element={
              <ProtectedRoute allowedRoles={[1, 5, 6, 8]}>
                <ProductPage />
              </ProtectedRoute>
            }
          />

          {/* Master Outlet Info Page - Master Data (Role 6 only) */}
          <Route
            path="/master/outlet-info"
            element={
              <ProtectedRoute allowedRoles={[6]}>
                <OutletInfoPage />
              </ProtectedRoute>
            }
          />

          {/* Master Issue Categories (Kategori Pemakaian) - Master Data (Roles 5, 6, 8, 10) */}
          <Route
            path="/master/issue-categories"
            element={
              <ProtectedRoute allowedRoles={[5, 6, 8, 10]}>
                <IssueCategoriesPage />
              </ProtectedRoute>
            }
          />

          {/* Master Shrinkage Categories (Kategori Penyusutan) - Master Data (Roles 5, 8 only) */}
          <Route
            path="/master/shrinkage-categories"
            element={
              <ProtectedRoute allowedRoles={[5, 8]}>
                <ShrinkageCategoriesPage />
              </ProtectedRoute>
            }
          />

          {/* Master Type Page - Master Data (Read-only, all authenticated users) */}
          <Route
            path="/master-type"
            element={
              <ProtectedRoute allowedRoles={[1, 2, 3, 4, 5, 6, 7, 8]}>
                <MasterTypePage />
              </ProtectedRoute>
            }
          />

          {/* Price & Unit Manager Page - Master Data (Price and Satuan both link here) */}
          <Route
            path="/price-unit"
            element={
              <ProtectedRoute allowedRoles={[1, 5, 6, 8]}>
                <PriceUnitManagerPage />
              </ProtectedRoute>
            }
          />

          {/* Supplier Page - Master Data */}
          <Route
            path="/supplier"
            element={
              <ProtectedRoute allowedRoles={[1, 5, 6, 8]}>
                <SupplierPage />
              </ProtectedRoute>
            }
          />

          {/* Customer Page - Master Data */}
          <Route
            path="/customer"
            element={
              <ProtectedRoute allowedRoles={[5, 6, 8, 13]}>
                <CustomerPage />
              </ProtectedRoute>
            }
          />

          {/* =========================================
              B2B CUSTOMER SALES MODULE (Jual Customer)
             ========================================= */}
          <Route
            path="/customer-sales/orders"
            element={
              <ProtectedRoute allowedRoles={[6]} strictRoles={true}>
                <CustomerSalesOrderListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer-sales/orders/create"
            element={
              <ProtectedRoute allowedRoles={[6]} strictRoles={true}>
                <CustomerSalesOrderCreatePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer-sales/orders/:id/edit"
            element={
              <ProtectedRoute allowedRoles={[6]} strictRoles={true}>
                <CustomerSalesOrderCreatePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer-sales/shipments"
            element={
              <ProtectedRoute allowedRoles={[7]} strictRoles={true}>
                <CustomerGoodsIssuePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer-sales/invoicing"
            element={
              <ProtectedRoute allowedRoles={[6]} strictRoles={true}>
                <CustomerInvoicingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer-sales/report-shipments"
            element={
              <ProtectedRoute allowedRoles={[5, 6, 7, 8, 13]}>
                <ReportCustomerShipmentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customer-sales/report-sales"
            element={
              <ProtectedRoute allowedRoles={[5, 6, 7, 8, 13]}>
                <ReportCustomerSalesPage />
              </ProtectedRoute>
            }
          />

          {/* =========================================
              PROCUREMENT MODULE (List Views Placeholder)
              Create pages are defined above.
             ========================================= */}
          <Route
            path="/procurement/purchase-orders"
            element={
              <ProtectedRoute allowedRoles={[1, 6, 7, 8]}>
                <PurchaseOrderListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/procurement/purchase-orders/:id/edit"
            element={
              <ProtectedRoute allowedRoles={[1, 6, 7, 8]}>
                <PurchaseOrderCreatePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/procurement/purchase-orders/:id/print"
            element={
              <ProtectedRoute allowedRoles={[1, 6, 7, 8]}>
                <PurchaseOrderPrintPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/procurement/goods-receipts"
            element={
              <ProtectedRoute allowedRoles={[1, 2, 6, 7, 8]}>
                <GoodsReceiptListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/procurement/goods-receipt/:id"
            element={
              <ProtectedRoute allowedRoles={[1, 2, 6, 7, 8]}>
                <GoodsReceiptDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/procurement/goods-receipt/:id/print"
            element={
              <ProtectedRoute allowedRoles={[1, 2, 6, 7, 8]}>
                <GoodsReceiptPrintPage />
              </ProtectedRoute>
            }
          />

          {/* Production Module */}
          <Route
            path="/production/recipes"
            element={
              <ProtectedRoute allowedRoles={[1, 6, 8]}>
                <RecipeListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/production/recipes/create"
            element={
              <ProtectedRoute allowedRoles={[1, 6, 8]}>
                <RecipeFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/production/recipes/edit/:id"
            element={
              <ProtectedRoute allowedRoles={[1, 6, 8]}>
                <RecipeFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/production/run"
            element={
              <ProtectedRoute allowedRoles={[1, 6, 7, 8]}>
                <ProductionRunPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/production/cost-yield"
            element={
              <ProtectedRoute allowedRoles={[1, 5, 6, 8, 14]}>
                <ProductionCostYieldPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/procurement/settlement-po"
            element={<ProtectedRoute><UnderConstructionPage /></ProtectedRoute>}
          />
          <Route
            path="/procurement/goods-issue"
            element={<ProtectedRoute><UnderConstructionPage /></ProtectedRoute>}
          />
          <Route
            path="/procurement/return"
            element={<ProtectedRoute><UnderConstructionPage /></ProtectedRoute>}
          />
          <Route
            path="/procurement/report-outstanding-po"
            element={
              <ProtectedRoute allowedRoles={[1, 2, 5, 6, 7, 8, 10]}>
                <OutstandingPoReportPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/procurement/report-supplier-performance"
            element={
              <ProtectedRoute allowedRoles={[1, 5, 6, 8, 10, 14]}>
                <SupplierPerformanceReportPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/procurement/report-po"
            element={
              <ProtectedRoute allowedRoles={[1, 2, 5, 6, 7, 8, 10, 14]}>
                <PoReportPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/procurement/report-gr"
            element={
              <ProtectedRoute allowedRoles={[1, 2, 5, 6, 7, 8, 14]}>
                <ReportGrSupplierPage />
              </ProtectedRoute>
            }
          />

          {/* =========================================
              STO MODULE (Stock Transfer)
             ========================================= */}
          <Route
            path="/sto/requests"
            element={
              <ProtectedRoute allowedRoles={[1, 2, 5, 6, 7, 8, 10]}>
                <StoRequestListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sto/requests/create"
            element={
              <ProtectedRoute allowedRoles={[1, 6, 8, 10]}>
                <StoRequestCreatePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sto/report-requests"
            element={
              <ProtectedRoute allowedRoles={[5, 6, 7, 8, 10]}>
                <ReportStoRequestPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sto/create"
            element={
              <ProtectedRoute allowedRoles={[1, 6, 8, 10]}>
                <StoCreatePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sto"
            element={
              <ProtectedRoute allowedRoles={[1, 2, 6, 7, 8]}>
                <StoListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sto/:id"
            element={
              <ProtectedRoute allowedRoles={[1, 2, 6, 7, 8]}>
                <StoDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sto/:id/print"
            element={
              <ProtectedRoute allowedRoles={[1, 2, 6, 7, 8]}>
                <StoPrintPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sto/issue"
            element={
              <ProtectedRoute allowedRoles={[1, 2, 6, 7, 8]}>
                <StoGoodsIssuePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sto/approval"
            element={
              <ProtectedRoute allowedRoles={[1, 3, 6, 8]}>
                <StoApprovalPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sto/receipt"
            element={
              <ProtectedRoute allowedRoles={[1, 2, 6, 7, 8]}>
                <StoGoodsReceiptPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sto/invoicing"
            element={
              <ProtectedRoute allowedRoles={[1, 3, 5, 6, 8]}>
                <StoInvoicingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/finance/sto-paydown"
            element={
              <ProtectedRoute allowedRoles={[1, 3, 5, 6, 8]}>
                <StoPaydownPage />
              </ProtectedRoute>
            }
          />


          <Route
            path="/sto/report-summary"
            element={
              <ProtectedRoute allowedRoles={[5, 6, 8, 10, 13, 14]} strictRoles>
                <ReportStoSummaryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sto/report-summary-items"
            element={
              <ProtectedRoute allowedRoles={[5, 6, 8, 10, 13, 14]} strictRoles>
                <ReportStoSummaryItemsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sto/report-transit"
            element={
              <ProtectedRoute allowedRoles={[6, 7, 10]}>
                <ReportStoTransitPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sto/report-order"
            element={
              <ProtectedRoute allowedRoles={[5, 6, 8, 10]}>
                <ReportStoOrderPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sto/report-order-items"
            element={
              <ProtectedRoute allowedRoles={[5, 6, 7, 8, 10, 14]}>
                <ReportStoOrderItemsPage direction="ALL" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sto/report-order-items/penerimaan"
            element={
              <ProtectedRoute allowedRoles={[5, 6, 7, 8, 10, 14]}>
                <ReportStoOrderItemsPage direction="INCOMING" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sto/report-order-items/pengiriman"
            element={
              <ProtectedRoute allowedRoles={[5, 6, 7, 8, 10, 14]}>
                <ReportStoOrderItemsPage direction="OUTGOING" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sto/report-receipt"
            element={
              <ProtectedRoute allowedRoles={[5, 6, 8, 10, 14]}>
                <ReportStoReceiptPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sto/report-receipt-items"
            element={
              <ProtectedRoute allowedRoles={[5, 6, 7, 8, 10, 14]}>
                <ReportStoReceiptItemsPage />
              </ProtectedRoute>
            }
          />

          {/* =========================================
              GOODS ISSUED MODULE
             ========================================= */}


          {/* =========================================
              PAYMENT MODULE
             ========================================= */}
          <Route
            path="/payment"
            element={<ProtectedRoute><UnderConstructionPage /></ProtectedRoute>}
          />
          <Route
            path="/payment/report"
            element={<ProtectedRoute><UnderConstructionPage /></ProtectedRoute>}
          />

          {/* =========================================
              LAUNDRY MODULE
             ========================================= */}
          <Route
            path="/laundry/out"
            element={<ProtectedRoute><UnderConstructionPage /></ProtectedRoute>}
          />
          <Route
            path="/laundry/in"
            element={<ProtectedRoute><UnderConstructionPage /></ProtectedRoute>}
          />

          {/* Placeholder routes for future implementation */}
          {/* Placeholder routes for future implementation */}
          <Route
            path="/inventory"
            element={
              <ProtectedRoute>
                <UnderConstructionPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/purchase-orders"
            element={
              <ProtectedRoute>
                <UnderConstructionPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/procurement/purchase-orders/create"
            element={
              <ProtectedRoute allowedRoles={[1, 6, 8]}>
                <PurchaseOrderCreatePage />
              </ProtectedRoute>
            }
          />
          <Route path="/procurement/goods-receipts/create" element={
            <ProtectedRoute>
              <GoodsReceiptCreatePage />
            </ProtectedRoute>
          } />

          <Route path="/procurement/invoicing-po" element={
            <ProtectedRoute>
              <InvoicingPoPage />
            </ProtectedRoute>
          } />

          {/* =========================================
              INVENTORY MODULE
             ========================================= */}
          <Route
            path="/inventory/shrinkage"
            element={
              <ProtectedRoute allowedRoles={[1, 2, 6, 7, 8]}>
                <ShrinkageFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/inventory/stock-opname"
            element={
              <ProtectedRoute allowedRoles={[1, 2, 6, 7, 8]}>
                <StockOpnamePage />
              </ProtectedRoute>
            }
          />

          {/* Persetujuan Stock Opname (Roles 5, 8, 14 only) */}
          <Route
            path="/inventory/opname-approval"
            element={
              <ProtectedRoute allowedRoles={[5, 8, 14]}>
                <StockOpnameApprovalPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/inventory/report"
            element={
              <ProtectedRoute allowedRoles={[1, 2, 5, 6, 8, 10, 14]}>
                <InventoryReportPage />
              </ProtectedRoute>
            }
          />

          {/* Reports */}
          <Route
            path="/inventory/report-qty"
            element={
              <ProtectedRoute allowedRoles={[1, 2, 5, 6, 7, 8, 10]}>
                <InventoryQtyReportPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/inventory/stock-card"
            element={
              <ProtectedRoute allowedRoles={[5, 6, 7, 8, 13, 14]}>
                <StockCardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/inventory/report-shrinkage"
            element={
              <ProtectedRoute allowedRoles={[1, 2, 5, 6, 7, 8, 10]}>
                <ShrinkageReportPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/inventory/report-opname-variance"
            element={
              <ProtectedRoute allowedRoles={[1, 2, 5, 6, 7, 8, 10, 14]}>
                <StockOpnameVariancePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/inventory/internal-usage"
            element={
              <ProtectedRoute allowedRoles={[6, 7, 10, 8]}>
                <InternalUsageListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/inventory/internal-usage/create"
            element={
              <ProtectedRoute allowedRoles={[6, 7, 10, 8]}>
                <InternalUsageFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/inventory/internal-usage/print/:id"
            element={
              <ProtectedRoute allowedRoles={[6, 7, 10, 8]}>
                <InternalUsagePrint />
              </ProtectedRoute>
            }
          />
          <Route
            path="/inventory/internal-return"
            element={
              <ProtectedRoute allowedRoles={[6, 7, 10, 8]}>
                <InternalReturnListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/inventory/internal-return/create"
            element={
              <ProtectedRoute allowedRoles={[6, 7, 10, 8]}>
                <InternalReturnFormPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/inventory/report-internal-usage"
            element={
              <ProtectedRoute allowedRoles={[5, 6, 7, 8, 10]}>
                <ReportInternalUsagePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/inventory/report-internal-return"
            element={
              <ProtectedRoute allowedRoles={[5, 6, 7, 8, 10]}>
                <ReportInternalReturnPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/finance/report-cash-flow"
            element={
              <ProtectedRoute allowedRoles={[3, 5, 6, 8, 14]}>
                <CashFlowReportPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/finance/accounts"
            element={
              <ProtectedRoute allowedRoles={[1, 3, 6]}>
                <FinancialAccountsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/finance/general-transactions"
            element={
              <ProtectedRoute allowedRoles={[1, 3, 6]}>
                <GeneralTransactionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/finance/categories"
            element={
              <ProtectedRoute allowedRoles={[5, 8]}>
                <TransactionCategoriesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/finance/report-ap-aging"
            element={
              <ProtectedRoute allowedRoles={[1, 3, 6, 14]}>
                <ApAgingReportPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/finance/paydown"
            element={
              <ProtectedRoute allowedRoles={[1, 3, 6, 10]}>
                <SupplierPaydownPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/finance/sto-settlement"
            element={
              <ProtectedRoute allowedRoles={[6, 10]}>
                <StoSettlementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/finance/customer-settlement"
            element={
              <ProtectedRoute allowedRoles={[6]} strictRoles={true}>
                <CustomerSettlementPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/finance/sto-ar-report"
            element={
              <ProtectedRoute allowedRoles={[6, 10, 14]}>
                <StoArReportPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/finance"
            element={
              <ProtectedRoute allowedRoles={[1, 5, 8]}>
                <UnderConstructionPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/finance/invoices-report"
            element={
              <ProtectedRoute allowedRoles={[1, 3, 5, 6, 8, 14]}>
                <InvoicesReportPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/finance/invoices/print/:invoiceId"
            element={
              <ProtectedRoute allowedRoles={[1, 3, 5, 6, 8, 14]}>
                <PurchaseInvoicePrint />
              </ProtectedRoute>
            }
          />
          <Route
            path="/laundry"
            element={
              <ProtectedRoute allowedRoles={[3, 4, 8]}>
                <UnderConstructionPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/users"
            element={
              <ProtectedRoute allowedRoles={[2, 6, 8]}>
                <UserManagementPage />
              </ProtectedRoute>
            }
          />

          {/* Tutorial Aplikasi (User Guide) */}
          <Route
            path="/tutorial"
            element={
              <ProtectedRoute>
                <TutorialPage />
              </ProtectedRoute>
            }
          />

          {/* Change Password Page */}
          <Route
            path="/change-password"
            element={
              <ProtectedRoute>
                <ChangePasswordPage />
              </ProtectedRoute>
            }
          />

          {/* =========================================
              WEB DATA MODULE (Web Facilities Master)
             ========================================= */}
          <Route
            path="/web/facilities"
            element={
              <ProtectedRoute allowedRoles={[5, 8, 18, 13]}>
                <MasterFacilitiesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/web/gallery"
            element={
              <ProtectedRoute allowedRoles={[5, 8, 18, 13]}>
                <GalleryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/web/services"
            element={
              <ProtectedRoute allowedRoles={[5, 8, 18, 13]}>
                <ServicesMenuPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/web/news-promo"
            element={
              <ProtectedRoute allowedRoles={[5, 8, 18, 13]}>
                <NewsPromoPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/web/testimonials"
            element={
              <ProtectedRoute allowedRoles={[5, 8, 18, 13]}>
                <UserTestimonialsPage />
              </ProtectedRoute>
            }
          />

          {/* CRM Routes */}
          <Route
            path="/crm/inbox-outlet"
            element={
              <ProtectedRoute allowedRoles={[5, 6, 8, 13, 19]}>
                <CrmInboxOutletPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/crm/inbox-holding"
            element={
              <ProtectedRoute allowedRoles={[10, 8, 18]}>
                <CrmInboxHoldingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/crm/whatsapp-outlet"
            element={
              <ProtectedRoute allowedRoles={[5, 6, 8, 13, 14, 19]} strictRoles>
                <WhatsAppOutletPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/crm/whatsapp-holding"
            element={
              <ProtectedRoute allowedRoles={[5, 8, 13, 18, 20]} strictRoles>
                <WhatsAppHoldingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/crm/guest-rating-report"
            element={
              <ProtectedRoute allowedRoles={[5, 8, 13, 14, 15, 18, 20]} strictRoles>
                <GuestRatingReportPage />
              </ProtectedRoute>
            }
          />


          {/* HRD Evaluasi TR Routes */}
          <Route
            path="/hrd/karyawan-info"
            element={
              <ProtectedRoute allowedRoles={[2, 5, 6, 8, 13, 14, 15]}>
                <KaryawanInfoPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/hrd/tr-kategori"
            element={
              <ProtectedRoute allowedRoles={[2, 8, 16]}>
                <TrCategoryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hrd/tr-variabel"
            element={
              <ProtectedRoute allowedRoles={[2, 8, 16]}>
                <TrVariablePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hrd/tr-buat-evaluasi"
            element={
              <ProtectedRoute allowedRoles={[8, 15, 16]}>
                <TrCreateEvaluationPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hrd/tr-laporan"
            element={
              <ProtectedRoute allowedRoles={[2, 5, 6, 8, 13, 14, 15, 16]}>
                <TrReportListPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hrd/tr-performa"
            element={
              <ProtectedRoute allowedRoles={[2, 5, 6, 8, 13, 14, 15, 16, 20]} strictRoles>
                <TrPerformancePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hrd/master-faults"
            element={
              <ProtectedRoute allowedRoles={[2, 5, 8, 15, 16]}>
                <MasterFaultsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hrd/tr-faults"
            element={
              <ProtectedRoute allowedRoles={[5, 8, 14, 15, 16]}>
                <TrFaultsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hrd/report-tr-faults"
            element={
              <ProtectedRoute allowedRoles={[2, 5, 6, 8, 13, 14, 15, 16, 19]}>
                <ReportTrFaultsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hrd/kpi-variable"
            element={
              <ProtectedRoute allowedRoles={[2, 5, 8, 13, 14]}>
                <KpiVariablePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hrd/kpi-master-faults"
            element={
              <ProtectedRoute allowedRoles={[2, 5, 8, 13, 14]}>
                <KpiMasterFaultsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hrd/employee-faults"
            element={
              <ProtectedRoute allowedRoles={[2, 5, 6, 8, 14]}>
                <EmployeeFaultsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hrd/employee-kpi"
            element={
              <ProtectedRoute allowedRoles={[2, 5, 6, 8, 14]}>
                <EmployeeKpiPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hrd/report-employee-faults"
            element={
              <ProtectedRoute allowedRoles={[2, 5, 6, 8, 13, 14]}>
                <ReportEmployeeFaultsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hrd/report-employee-kpi"
            element={
              <ProtectedRoute allowedRoles={[2, 5, 6, 8, 13, 14]}>
                <ReportEmployeeKpiPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/announcements"
            element={
              <ProtectedRoute allowedRoles={[8]} strictRoles>
                <AnnouncementsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <NotificationsPage />
              </ProtectedRoute>
            }
          />

          {/* Unauthorized Page */}
          <Route
            path="/unauthorized"
            element={
              <div className="flex min-h-screen items-center justify-center">
                <div className="text-center">
                  <h1 className="text-2xl font-bold text-destructive">Unauthorized</h1>
                  <p className="text-muted-foreground mt-2">You don't have permission to access this page.</p>
                </div>
              </div>
            }
          />

          {/* Default redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* 404 */}
          <Route
            path="*"
            element={
              <div className="flex min-h-screen items-center justify-center">
                <div className="text-center">
                  <h1 className="text-2xl font-bold">404</h1>
                  <p className="text-muted-foreground mt-2">Page not found</p>
                </div>
              </div>
            }
          />
        </Routes>

        {/* Toast Notifications & PWA Install Banner */}
        <Toaster position="top-right" richColors />
        <PWAInstallBanner />
      </BrowserRouter>
    </QueryClientProvider >
  )
}

export default App
