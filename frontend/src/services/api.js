import axios from 'axios';

const api = axios.create({
  // Using CRA proxy, so use relative baseURL
  baseURL: '/',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;
let pendingRequests = [];

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response && error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refresh = localStorage.getItem('refresh');
      if (!refresh) throw error;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          pendingRequests.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      isRefreshing = true;
      try {
        const { data } = await authApi.refresh(refresh);
        localStorage.setItem('access', data.access);
        isRefreshing = false;
        pendingRequests.forEach((p) => p.resolve(data.access));
        pendingRequests = [];
        originalRequest.headers.Authorization = `Bearer ${data.access}`;
        return api(originalRequest);
      } catch (e) {
        isRefreshing = false;
        pendingRequests.forEach((p) => p.reject(e));
        pendingRequests = [];
        // cleanup and redirect to login if needed
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
        return Promise.reject(e);
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  login: (username, password) => api.post('/api/token/', { username, password }),
  loginByEmail: (email, password) => api.post('/api/token/by-email/', { email, password }),
  refresh: (refresh) => api.post('/api/token/refresh/', { refresh }),
  register: (payload) => api.post('/api/register/', payload),
};

export const inscriptionApi = {
  list: (params = {}) => api.get('/api/inscriptions/', { params }),
  create: (payload) => api.post('/api/inscriptions/', payload),
  update: (id, payload) => api.put(`/api/inscriptions/${id}/`, payload),
  getPdf: (id) => api.get(`/api/inscriptions/${id}/pdf/`, { responseType: 'blob' }),
};

export default api;
