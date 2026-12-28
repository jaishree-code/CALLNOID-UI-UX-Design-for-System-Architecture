import { GlobalSearchModal } from './components/GlobalSearchModal';
import { LoginPage } from './components/LoginPage';
import { PortalLayout } from './components/PortalLayout';
import { PortalProvider, usePortal } from './context/PortalContext';
import { AdminDashboard } from './pages/AdminDashboard';
import { CheckProductAnalysisPage } from './pages/CheckProductAnalysisPage';
import { CheckReportPage } from './pages/CheckReportPage';
import { DataUploadPage } from './pages/DataUploadPage';
import { EmployeeDashboard } from './pages/EmployeeDashboard';
import { EmployeeManagePage } from './pages/EmployeeManagePage';
import { FileUploadPage } from './pages/FileUploadPage';
import { GenerateEmailPage } from './pages/GenerateEmailPage';
import { HardwareMonitoringPage } from './pages/HardwareMonitoringPage';
import { SearchFilePage } from './pages/SearchFilePage';
import { TeamChatPage } from './pages/TeamChatPage';

function PortalRouter() {
  const { user, activePage } = usePortal();

  if (!user) {
    return <LoginPage />;
  }

  const renderPage = () => {
    switch (activePage) {
      case 'admin-dashboard':
        return <AdminDashboard />;
      case 'employee-manage':
        return <EmployeeManagePage />;
      case 'generate-email':
        return <GenerateEmailPage />;
      case 'employee-dashboard':
        return <EmployeeDashboard />;
      case 'team-chat':
        return <TeamChatPage />;
      case 'file-upload':
        return <FileUploadPage />;
      case 'data-upload':
        return <DataUploadPage />;
      case 'search-file':
        return <SearchFilePage />;
      case 'check-report':
        return <CheckReportPage />;
      case 'product-analysis':
        return <CheckProductAnalysisPage />;
      case 'hardware-monitoring':
        return <HardwareMonitoringPage />;
      default:
        return user.role === 'admin' ? <AdminDashboard /> : <EmployeeDashboard />;
    }
  };

  return (
    <PortalLayout>
      {renderPage()}
      <GlobalSearchModal />
    </PortalLayout>
  );
}

export default function App() {
  return (
    <PortalProvider>
      <PortalRouter />
    </PortalProvider>
  );
}
