import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { Role } from '@/types';
import Dashboard from '@/pages/Dashboard';

const DashboardOrProfile = () => {
  const { user } = useSelector((state: RootState) => state.auth);

  // STAFF пользователи редиректятся на свой профиль
  if (user?.role === Role.STAFF) {
    return <Navigate to="/my-profile" replace />;
  }

  // Остальные видят Dashboard
  return <Dashboard />;
};

export default DashboardOrProfile;
