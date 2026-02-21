import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function Login() {
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: '',
        password: '',
    });


    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);


    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // function handle submit
    const handleSubmit = async (e) => {
        e.preventDefault(); // Elak page refresh
        setLoading(true);   // button akan jadi disabled
        setError('');       // Clear error lama kalau ada

        try {
            // Hantar data email & password ke backend
            const response = await api.post('/login', formData);
            const { token, user } = response.data;

            // Simpan token & info user dalam localstorage supaya tak hilang bila refresh
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            // Pergi ke dashboard kalau login berjaya
            navigate('/dashboard');
        } catch (err) {
            // Handle error ikut status code dari server
            if (err.response?.status === 422) {
                setError('Please fill in all required fields.');
            } else if (err.response?.status === 401) {
                setError('Invalid email or password.');
            } else {
                setError('Something went wrong. Please try again.');
            }
        } finally {
            setLoading(false); // Stop loading tak kira berjaya atau gagal
        }
    };

    return (
        /* Container Utama: Buat semua benda center (tengah-tengah) */
        <div className="min-h-screen bg-gray-50 flex items-center justify-center font-['Poppins']">
            
            <div className="w-full max-w-sm px-6 text-center">
                
                {/* Tajuk size 24px, bold, arak bawah 24px */}
                <h1 className="text-[24px] font-bold text-gray-900 mb-[24px]">
                    Nexus Portal
                </h1>

                {/* Box Error - Keluar hanya kalau ada error */}
                {error && (
                    <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded-lg text-sm">
                        {error}
                    </div>
                )}

                {/* Form Mula */}
                <form onSubmit={handleSubmit} className="flex flex-col">
                    
                    {/* Input Email: Guna font 16px border & placeholder #8c8c8c, radius 8px */}
                    <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="Email"
                        className="w-full px-4 py-3 border border-[#8c8c8c] rounded-[8px] text-[16px] placeholder-[#8c8c8c] focus:outline-none focus:border-[#80B2EF]"
                        required
                    />

                    {/* Gap */}
                    <div className="h-[16px]"></div>

                    {/* Input Password */}
                    <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Password"
                        className="w-full px-4 py-3 border border-[#8c8c8c] rounded-[8px] text-[16px] placeholder-[#8c8c8c] focus:outline-none focus:border-[#80B2EF]"
                        required
                    />

                    {/* Button Login*/}
                    <button
                        type="submit"
                        disabled={loading}
                        style={{ backgroundColor: '#80B2EF' }}
                        className="w-full mt-[24px] text-white py-3 rounded-[8px] font-bold text-[16px] hover:opacity-90 disabled:opacity-50 transition-all"
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                    
                </form>
            </div>
        </div>
    );
}

export default Login;