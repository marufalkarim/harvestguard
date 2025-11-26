import axios from 'axios'

// allow base URL to be set through Vite env variables or fallback to origin + /api
const API_BASE = import.meta.env.VITE_API_BASE || (typeof window !== 'undefined' && window.location.origin ? `${window.location.origin}` : 'http://localhost:4000');

const api = axios.create({ baseURL: API_BASE });

export const authHeader = () => { const token = localStorage.getItem('token'); return token ? { Authorization: `Bearer ${token}` } : {} }

export default api
