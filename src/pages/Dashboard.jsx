import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../services/api';

function Dashboard() {
    const navigate = useNavigate();
    
    // Ambil data user dari localStorage data basic masa login
    const user = JSON.parse(localStorage.getItem('user'));
    
    // Simpan stats dokumen dalam satu object supaya senang manage loading state
    const [stats, setStats] = useState({
        totalDocuments: 0,
        loading: true,
    });

    // Simpan data user yang lebih detail (contoh: department name) dari API
    const [currentUser, setCurrentUser] = useState(user);

    // TUNJUK total dokumen base on user role
    const fetchStats = async () => {
        try {
            const response = await api.get('/documents');
            setStats({
                totalDocuments: response.data.total,
                loading: false,
            });
        } catch (err) {
            console.error('Error fetching stats:', err);
            setStats({ ...stats, loading: false });
        }
    };

    const fetchUserInfo = async () => {
        try {
            const response = await api.get('/user');
            setCurrentUser(response.data);
        } catch (err) {
            console.error('Error:', err);
        }
    };

    // Jalankan kedua-dua function ni sekali gus masa mula masuk Dashboard
    useEffect(() => {
        fetchStats();
        fetchUserInfo();
    }, []);

    // Helper untuk warna badge ikut pangkat user
    const getRoleBadgeColor = (role) => {
        switch (role) {
            case 'admin': return 'bg-red-100 text-red-800 border border-red-200';
            case 'manager': return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
            case 'employee': return 'bg-green-100 text-green-800 border border-green-200';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 font-['Poppins']">
            <Navbar />

            <div className="max-w-6xl mx-auto px-6 py-8">
                
                {/* Welcome Card Papar nama dan role user */}
                <div className="bg-white rounded-lg shadow p-6 mb-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800">
                                Welcome back, {user?.name}!
                            </h2>
                            <p className="text-gray-500 mt-1 italic text-sm">
                                ABC Corporation - Nexus Document Portal
                            </p>
                        </div>
                        {/* Badge Role */}
                        <span className={`px-4 py-2 rounded-full text-sm font-bold shadow-sm ${getRoleBadgeColor(user?.role)}`}>
                            {user?.role?.toUpperCase()}
                        </span>
                    </div>
                </div>

                {/* Statistics Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    
                    {/* Jumlah Dokumen */}
                    <div className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm font-medium">Accessible Documents</p>
                                <p className="text-3xl font-bold text-blue-900 mt-1">
                                    {stats.loading ? '...' : stats.totalDocuments}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Role User */}
                    <div className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm font-medium">Your Role</p>
                                <p className="text-3xl font-bold text-blue-900 mt-1 capitalize">
                                    {user?.role}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Nama Department  */}
                    <div className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm font-medium">Department</p>
                                <p className="text-xl font-bold text-blue-900 mt-1 truncate">
                                    {currentUser?.department?.name || 'Not Assigned'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Button shortcut ke page lain */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Quick Actions</h3>
                    <div className="flex flex-wrap gap-4">
                        <button
                            onClick={() => navigate('/documents')}
                            className="bg-blue-900 text-white px-6 py-2 rounded-lg font-medium hover:bg-blue-800 transition shadow-sm"
                        >
                            Browse Documents
                        </button>
                        
                        {/*  Hanya Admin & Manager boleh nampak button Upload */}
                        {(user?.role === 'admin' || user?.role === 'manager') && (
                            <button
                                onClick={() => navigate('/documents/upload')}
                                className="bg-green-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-green-700 transition shadow-sm"
                            >
                                Upload Document
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;