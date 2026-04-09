import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import {
  BrowserRouter,
  Routes,
  Route,
  Outlet,
  NavLink,
} from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import 'bootstrap/dist/css/bootstrap.min.css';
import '@fortawesome/fontawesome-free/css/all.min.css';
import store from './redux/store';
import SettingPage from './pages/SettingPage';
import LoginPage from './pages/LoginPage';
import DashBordPage from './pages/DashBordPage';
import RatingManagement from './pages/RatingManagement';
import EmployeeManagement from './pages/EmployeeManagement';
import InvoicesManagement from './pages/InvoiceManagement';
import VoucherManagement from './pages/VoucherManagement';
import UserManagement from './pages/UserManagement';
import ManagementPage from './pages/ManagementPage';
import './style/Sidebar.css';
import logo from './assets/logo.png';
import PrivateRoute from './pages/PrivateRoute';

const Sidebar: React.FC = () => {
  const { t } = useTranslation();

  let auth: any = {};
  try {
    auth = JSON.parse(localStorage.getItem('auth') || '{}');
  } catch {}

  const role = auth?.role || 'admin';

  const menu = [
    {
      name: t('sidebar.home'),
      icon: 'fa-home',
      path: '/',
      roles: ['employee', 'admin'],
    },
    {
      name: t('sidebar.orders'),
      icon: 'fa-file-invoice',
      path: '/invoices',
      roles: ['employee', 'admin'],
    },
    {
      name: t('sidebar.management'),
      icon: 'fa-utensils',
      path: '/management',
      roles: ['admin'],
    },
    {
      name: t('sidebar.users'),
      icon: 'fa-user',
      path: '/users',
      roles: ['admin'],
    },
    {
      name: t('sidebar.vouchers'),
      icon: 'fa-ticket-alt',
      path: '/vouchers',
      roles: ['admin'],
    },
    {
      name: t('sidebar.employees'),
      icon: 'fa-users',
      path: '/employees',
      roles: ['admin'],
    },
    {
      name: t('sidebar.rattings'),
      icon: 'fa-star',
      path: '/rattings',
      roles: ['employee', 'admin'],
    },
    {
      name: t('sidebar.settings'),
      icon: 'fa-cog',
      path: '/settings',
      roles: ['employee', 'admin'],
    },
  ];

  const visibleMenu = menu.filter(
    item => !item.roles || item.roles.includes(role),
  );

  return (
    <div
      className="bg-white border-right d-flex flex-column align-items-center py-3"
      style={{ width: '80px', minHeight: '100vh' }}
    >
      <div className="mb-4">
        <img src={logo} alt="logo" style={{ width: 100 }} />
      </div>

      {visibleMenu.map((item, index) => (
        <NavLink
          key={index}
          to={item.path}
          className={({ isActive }) => (isActive ? 'link active' : 'link')}
          title={item.name}
        >
          <i className={`fas ${item.icon} fa-lg`}></i>
        </NavLink>
      ))}
    </div>
  );
};

const MainLayout: React.FC = () => {
  return (
    <div className="d-flex">
      <Sidebar />
      <div className="flex-grow-1 p-3" style={{ minHeight: '100vh' }}>
        <Outlet />
      </div>
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <Provider store={store}>
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />

        {/* Private */}
        <Route element={<PrivateRoute />}>
          <Route element={<MainLayout />}>
            <Route path="/" element={<DashBordPage />} />
            <Route path="/invoices" element={<InvoicesManagement />} />
            <Route path="/management" element={<ManagementPage />} />
            <Route path="/users" element={<UserManagement />} />
            <Route path="/vouchers" element={<VoucherManagement />} />
            <Route path="/employees" element={<EmployeeManagement />} />
            <Route
              path="/rattings"
              element={<RatingManagement itemId="all" itemType="Combo" />}
            />
            <Route path="/settings" element={<SettingPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  </Provider>,
);
