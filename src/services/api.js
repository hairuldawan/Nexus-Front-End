import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:8000/api/v1',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Setiap kali panggil API, function ni akan jalan dulu untuk check token
api.interceptors.request.use((config) => {
    // Ambil token yang kita simpan masa login tadi
    const token = localStorage.getItem('token');
    
    // Kalau token ada, kita letak dalam 'Header' sebagai Bearer token
    // Ini supaya backend tahu siapa yang hantar request
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

// Function ni untuk dulu response sebelum sampai ke code catch
api.interceptors.response.use(
    (response) => response, // request berjaya (200 OK)
    (error) => {
        // Kalau backend hantar status 401 Unauthorized/Token expired
        if (error.response?.status === 401) {
            // Delete token dalam localstorage bila token dah tak boleh guna
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            
            // return ke login kalau tak berjaya login
            window.location.href = '/login';
        }
        
        // error message
        return Promise.reject(error);
    }
);

export default api;