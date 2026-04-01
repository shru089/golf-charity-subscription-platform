import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 — auto logout
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// ===== AUTH =====
export const signup = (data) => API.post('/auth/signup', data);
export const login = (data) => API.post('/auth/login', data);
export const getMe = () => API.get('/auth/me');

// ===== USER =====
export const getProfile = () => API.get('/user/profile');
export const updateProfile = (data) => API.put('/user/profile', data);
export const subscribe = (plan) => API.post('/user/subscribe', { plan });
export const cancelSubscription = () => API.post('/user/cancel-subscription');
export const getScores = () => API.get('/user/scores');
export const addScore = (data) => API.post('/user/scores', data);
export const editScore = (scoreId, data) => API.put(`/user/scores/${scoreId}`, data);
export const deleteScore = (scoreId) => API.delete(`/user/scores/${scoreId}`);
export const updateCharity = (data) => API.put('/user/charity', data);
export const getWinnings = () => API.get('/user/winnings');
export const uploadWinningProof = (winningId, proofUrl) =>
  API.post(`/user/winnings/${winningId}/proof`, { proofUrl });

// ===== DRAW =====
export const getDrawResults = (page = 1) => API.get(`/draw/results?page=${page}`);
export const getLatestDraw = () => API.get('/draw/latest');
export const simulateDraw = (data) => API.post('/draw/simulate', data);
export const publishDraw = (drawId) => API.post(`/draw/publish/${drawId}`);
export const runDraw = (data) => API.post('/draw/run', data);
export const getSimulations = () => API.get('/draw/simulations');
export const deleteDraw = (drawId) => API.delete(`/draw/${drawId}`);

// ===== CHARITY =====
export const getCharities = (params) => API.get('/charity', { params });
export const getCharityBySlug = (slug) => API.get(`/charity/${slug}`);
export const createCharity = (data) => API.post('/charity', data);
export const updateCharityAdmin = (id, data) => API.put(`/charity/${id}`, data);
export const deleteCharityAdmin = (id) => API.delete(`/charity/${id}`);

// ===== ADMIN =====
export const getAdminStats = () => API.get('/admin/stats');
export const getAdminUsers = (params) => API.get('/admin/users', { params });
export const getAdminUser = (id) => API.get(`/admin/users/${id}`);
export const updateAdminUser = (id, data) => API.put(`/admin/users/${id}`, data);
export const editAdminUserScores = (id, scores) => API.put(`/admin/users/${id}/scores`, { scores });
export const getAdminWinners = (params) => API.get('/admin/winners', { params });
export const verifyWinner = (drawId, winnerId, action) =>
  API.put(`/admin/winners/${drawId}/${winnerId}/verify`, { action });
export const markWinnerPaid = (drawId, winnerId) =>
  API.put(`/admin/winners/${drawId}/${winnerId}/pay`);

export default API;
