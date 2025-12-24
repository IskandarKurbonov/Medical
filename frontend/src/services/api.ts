import axios, { AxiosError } from 'axios';
import type {
  User,
  Employee,
  FieldTemplate,
  EmployeeCard,
  MedicalNorm,
  Notification,
  DashboardStatistics,
  LoginCredentials,
  AuthResponse,
  ESMOIndicator,
  CardTemplate,
  SickLeave,
  SickLeaveStatus,
} from '@/types';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as any;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const { data } = await axios.post(`${API_BASE_URL}/auth/refresh`, null, {
          headers: { Authorization: `Bearer ${refreshToken}` },
        });

        localStorage.setItem('accessToken', data.accessToken);
        localStorage.setItem('refreshToken', data.refreshToken);

        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

// Auth API
export const authAPI = {
  login: (credentials: LoginCredentials) =>
    api.post<AuthResponse>('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  me: () => api.post('/auth/me'),
  changePassword: (data: { currentPassword: string; newPassword: string }) =>
    api.post('/auth/change-password', data),
};

// Users API
export const usersAPI = {
  getAll: (params?: any) => api.get<User[]>('/users', { params }),
  getOne: (id: string) => api.get<User>(`/users/${id}`),
  create: (data: any) => api.post<User>('/users', data),
  update: (id: string, data: any) => api.patch<User>(`/users/${id}`, data),
  delete: (id: string) => api.delete(`/users/${id}`),
};

// Employees API
export const employeesAPI = {
  getAll: (params?: any) => api.get<Employee[]>('/employees', { params }),
  getOne: (id: string) => api.get<Employee>(`/employees/${id}`),
  create: (data: any) => api.post<Employee>('/employees', data),
  update: (id: string, data: any) => api.patch<Employee>(`/employees/${id}`, data),
  delete: (id: string) => api.delete(`/employees/${id}`),
  uploadPhoto: (id: string, formData: FormData) =>
    api.post<Employee>(`/employees/${id}/upload-photo`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
};

// Field Templates API
export const fieldTemplatesAPI = {
  getAll: () => api.get<FieldTemplate[]>('/field-templates'),
  getOne: (id: string) => api.get<FieldTemplate>(`/field-templates/${id}`),
  create: (data: any) => api.post<FieldTemplate>('/field-templates', data),
  update: (id: string, data: any) => api.patch<FieldTemplate>(`/field-templates/${id}`, data),
  delete: (id: string) => api.delete(`/field-templates/${id}`),
  reorder: (templateIds: string[]) => api.put('/field-templates/reorder', { templateIds }),
};

// Employee Cards API
export const employeeCardsAPI = {
  getAll: (params?: any) => api.get<EmployeeCard[]>('/employee-cards', { params }),
  getOne: (id: string) => api.get<EmployeeCard>(`/employee-cards/${id}`),
  create: (data: any) => api.post<EmployeeCard>('/employee-cards', data),
  update: (id: string, data: any) => api.patch<EmployeeCard>(`/employee-cards/${id}`, data),
  delete: (id: string) => api.delete(`/employee-cards/${id}`),
  exportExcel: (id: string) => api.post(`/employee-cards/export/excel/${id}`, {}, { responseType: 'blob' }),
  exportZip: (cardIds: string[]) => api.post('/employee-cards/export/zip', { cardIds }, { responseType: 'blob' }),
};

// Files API
export const filesAPI = {
  upload: (file: File, employeeCardId: string, fieldName?: string) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('employeeCardId', employeeCardId);
    if (fieldName) formData.append('fieldName', fieldName);
    return api.post('/files/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getAll: (params?: any) => api.get('/files', { params }),
  getOne: (id: string) => api.get(`/files/${id}`),
  download: (id: string) => api.get(`/files/${id}/download`, { responseType: 'blob' }),
  delete: (id: string) => api.delete(`/files/${id}`),
};

// Medical Norms API
export const medicalNormsAPI = {
  getAll: (params?: any) => api.get<MedicalNorm[]>('/medical-norms', { params }),
  getOne: (id: string) => api.get<MedicalNorm>(`/medical-norms/${id}`),
  findByParameter: (parameter: string) => api.get<MedicalNorm[]>(`/medical-norms/by-parameter/${parameter}`),
  create: (data: any) => api.post<MedicalNorm>('/medical-norms', data),
  update: (id: string, data: any) => api.patch<MedicalNorm>(`/medical-norms/${id}`, data),
  delete: (id: string) => api.delete(`/medical-norms/${id}`),
};

// Notifications API
export const notificationsAPI = {
  getAll: (params?: any) => api.get<Notification[]>('/notifications', { params }),
  markAsRead: (id: string) => api.patch(`/notifications/${id}/read`),
  markAllAsRead: () => api.patch('/notifications/read-all'),
  delete: (id: string) => api.delete(`/notifications/${id}`),
};

// Dashboard API
export const dashboardAPI = {
  getStatistics: () => api.get<DashboardStatistics>('/dashboard/statistics'),
  getEmployeesByDepartment: () => api.get('/dashboard/employees-by-department'),
  getExamTrends: () => api.get('/dashboard/exam-trends'),
};

// Audit Log API
export const auditLogAPI = {
  getAll: (params?: any) => api.get('/audit-log', { params }),
};

// Backup API
export const backupAPI = {
  create: () => api.post('/backup/create'),
  list: () => api.get('/backup/list'),
  download: (filename: string) => api.get(`/backup/download/${filename}`, { responseType: 'blob' }),
  delete: (filename: string) => api.delete(`/backup/${filename}`),
};

// ESMO Indicators API
export const esmoIndicatorsAPI = {
  getAll: (cardId: string) => api.get<ESMOIndicator[]>(`/esmo-indicators?employeeCardId=${cardId}`),
  getOne: (id: string) => api.get<ESMOIndicator>(`/esmo-indicators/${id}`),
  create: (data: any) => api.post<ESMOIndicator>('/esmo-indicators', data),
  update: (id: string, data: any) => api.patch<ESMOIndicator>(`/esmo-indicators/${id}`, data),
  delete: (id: string) => api.delete(`/esmo-indicators/${id}`),
};

// Card Templates API
export const cardTemplatesAPI = {
  getAll: () => api.get<CardTemplate[]>('/card-templates'),
  getOne: (id: string) => api.get<CardTemplate>(`/card-templates/${id}`),
  create: (data: any) => api.post<CardTemplate>('/card-templates', data),
  update: (id: string, data: any) => api.patch<CardTemplate>(`/card-templates/${id}`, data),
  delete: (id: string) => api.delete(`/card-templates/${id}`),
};

// Sick Leaves API
export const sickLeavesAPI = {
  getAll: (params?: any) => api.get<SickLeave[]>('/sick-leaves', { params }),
  getOne: (id: string) => api.get<SickLeave>(`/sick-leaves/${id}`),
  create: (formData: FormData) => api.post<SickLeave>('/sick-leaves', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  update: (id: string, data: any) => api.patch<SickLeave>(`/sick-leaves/${id}`, data),
  review: (id: string, data: { status: SickLeaveStatus; reviewNotes?: string }) =>
    api.patch<SickLeave>(`/sick-leaves/${id}/review`, data),
  delete: (id: string) => api.delete(`/sick-leaves/${id}`),
};

// Settings API
export const settingsAPI = {
  get: () => api.get('/settings'),
  update: (data: any) => api.patch('/settings', data),
  uploadFile: (field: string, file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/settings/upload/${field}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

// Profile API (for STAFF users)
export const profileAPI = {
  getMe: () => api.get('/profile/me'),
  getMyCards: () => api.get('/profile/my-cards'),
  updateMe: (data: any) => api.patch('/profile/me', data),
  uploadPhoto: (file: File) => {
    const formData = new FormData();
    formData.append('photo', file);
    return api.post('/profile/upload-photo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export default api;
