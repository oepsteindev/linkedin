import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const createReport = async (reportData) => {
  const response = await api.post('/reports', reportData);
  return response.data;
};

export const getReports = async (params = {}) => {
  const response = await api.get('/reports', { params });
  return response.data;
};

export const updateReportStatus = async (id, status, adminKey) => {
  const response = await api.patch(`/reports/${id}/status`,
    { status },
    {
      headers: {
        'x-admin-key': adminKey,
      },
    }
  );
  return response.data;
};

export const deleteReport = async (id, adminKey) => {
  const response = await api.delete(`/reports/${id}`, {
    headers: {
      'x-admin-key': adminKey,
    },
  });
  return response.data;
};

export default api;
