import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('medilink_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle 401 responses
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('medilink_token');
      localStorage.removeItem('medilink_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

export default api;

// ============ Auth API ============
export const authAPI = {
  register: (data: { name: string; email: string; phone: string; password: string; role?: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
};

// ============ Queue API ============
export const queueAPI = {
  join: (data: { hospitalId: string; departmentId: string; doctorId?: string }) =>
    api.post('/queue/join', data),
  getStatus: (hospitalId: string) =>
    api.get(`/queue/status/${hospitalId}`),
  advance: (tokenId: string) =>
    api.patch(`/queue/advance/${tokenId}`),
  getMyToken: () =>
    api.get('/queue/my-token'),
};

// ============ Hospitals API ============
export const hospitalsAPI = {
  getAll: () => api.get('/hospitals'),
  getById: (id: string) => api.get(`/hospitals/${id}`),
  getLoad: (id: string) => api.get(`/hospitals/${id}/load`),
  getDepartments: (id: string) => api.get(`/hospitals/${id}/departments`),
  create: (data: any) => api.post('/hospitals', data),
};

// ============ Records API ============
export const recordsAPI = {
  getPatientRecords: (patientId: string, page = 1) =>
    api.get(`/patient/${patientId}/records?page=${page}`),
  createRecord: (data: any) =>
    api.post('/records', data),
  uploadLabReport: (data: any) =>
    api.post('/records/lab-report', data),
  getLabReports: (patientId: string) =>
    api.get(`/patient/${patientId}/lab-reports`),
  getEMC: (patientId: string) =>
    api.get(`/patient/${patientId}/emc`),
  upsertEMC: (patientId: string, data: any) =>
    api.post(`/patient/${patientId}/emc`, data),
};

// ============ Analytics API ============
export const analyticsAPI = {
  getKPIs: () => api.get('/analytics/kpi'),
  getResources: () => api.get('/analytics/resources'),
};

// ============ Appointments API ============
export const appointmentsAPI = {
  create: (data: any) => api.post('/appointments', data),
  getMy: () => api.get('/appointments/my'),
  updateStatus: (id: string, status: string) =>
    api.patch(`/appointments/${id}/status`, { status }),
};
