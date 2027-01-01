import axios from 'axios';
import { toast } from 'sonner';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    } else if (error.response?.status === 409) {
        toast.error('Operation failed: Conflict detected (e.g., linked records exist)');
    } else {
      toast.error(error.response?.data?.detail || 'An error occurred');
    }
    return Promise.reject(error);
  }
);

export default apiClient;
