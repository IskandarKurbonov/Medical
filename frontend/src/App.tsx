import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { RootState, AppDispatch } from './store';
import { getCurrentUser } from './store/slices/authSlice';
import MainLayout from './components/Layout/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardOrProfile from './components/DashboardOrProfile';
import Login from './pages/Login';
import Users from './pages/Users';
import Employees from './pages/Employees';
import FieldTemplates from './pages/FieldTemplates';
import EmployeeCards from './pages/EmployeeCards';
import MedicalNorms from './pages/MedicalNorms';
import Notifications from './pages/Notifications';
import AuditLog from './pages/AuditLog';
import Backup from './pages/Backup';
import CardTemplates from './pages/CardTemplates';
import SickLeaves from './pages/SickLeaves';
import MySickLeaves from './pages/MySickLeaves';
import Settings from './pages/Settings';
import MyProfile from './pages/MyProfile';

function App() {
  const dispatch = useDispatch<AppDispatch>();
  const { token, user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (token && !user) {
      dispatch(getCurrentUser());
    }
  }, [token, user, dispatch]);

  return (
    <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/login" element={token ? <Navigate to="/" /> : <Login />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardOrProfile />} />
          <Route path="users" element={<Users />} />
          <Route path="employees" element={<Employees />} />
          <Route path="field-templates" element={<FieldTemplates />} />
          <Route path="card-templates" element={<CardTemplates />} />
          <Route path="employee-cards" element={<EmployeeCards />} />
          <Route path="medical-norms" element={<MedicalNorms />} />
          <Route path="sick-leaves" element={<SickLeaves />} />
          <Route path="my-sick-leaves" element={<MySickLeaves />} />
          <Route path="my-profile" element={<MyProfile />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="audit-log" element={<AuditLog />} />
          <Route path="backup" element={<Backup />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
