import { Navigate, Outlet } from 'react-router-dom';

const PrivateRoute: React.FC = () => {
  let auth: any = {};
  try {
    auth = JSON.parse(localStorage.getItem('auth') || '{}');
  } catch {}

  const token = auth?.accesstoken;

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default PrivateRoute;
