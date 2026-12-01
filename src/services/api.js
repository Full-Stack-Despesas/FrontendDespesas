import axios from 'axios';
import { instrument } from '../infra/activityLog';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v2',
    headers: {
        'Content-Type': 'application/json'
    }
})

// Registra cada chamada (tempo, status) para a página Infraestrutura
instrument(api, 'API');

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if(token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config;
})

api.interceptors.response.use(
    (response) =>  response,
    (error) => {
        if (error.response?.status === 401) {
            return
        }
        if (error.response?.status === 500) {
            return
        }
        return Promise.reject(error);
    }
)

export default api