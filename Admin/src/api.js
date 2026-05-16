import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

export const getClasses = () => api.get('/classes');
export const createClass = (name) => api.post('/classes', { name });
export const deleteClass = (id) => api.delete(`/classes/${id}`);
export const getMeals = () => api.get('/meals');
export const getSchedules = () => api.get('/schedules');
export const createSchedule = (data) => api.post('/schedules', data);
export const getStats = () => api.get('/stats');
export const submitFeedback = (rating) => api.post('/feedback', { rating });

export default api;
