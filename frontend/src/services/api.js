// API Service — connects React to FastAPI backend
import axios from 'axios';

const BASE_URL = 'http://localhost:8000/api';

const api = axios.create({ baseURL: BASE_URL });

export const getSchema = () => api.get('/schema');

export const runTextQuery = (question, geminiApiKey = '') =>
  api.post('/query', { question, gemini_api_key: geminiApiKey });

export const transcribeAudio = (audioBlob) => {
  const formData = new FormData();
  formData.append('audio', audioBlob, 'recording.wav');
  return api.post('/transcribe', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

export const runRawSQL = (sql) => api.post('/run-sql', { sql });

export const validateSQL = (sql) => api.post('/validate-sql', { sql });

export default api;
