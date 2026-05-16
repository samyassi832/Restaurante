import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

export const submitFeedback = (rating) => api.post('/feedback', { rating });

export default api;
