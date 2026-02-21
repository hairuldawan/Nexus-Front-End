import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

function Navbar() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));

    const handleLogout = async () => {
        try {
            await api.post('/logout');
        } catch (err) {
            console.error('Logout error:', err);
        } finally {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            navigate('/login');
        }
    };

    const getRoleBadgeColor = (role) => {
        switch (role) {
            case 'admin': return 'bg-red-100 text-red-800';
            case 'manager': return 'bg-yellow-100 text-yellow-800';
            case 'employee': return 'bg-green-100 text-green-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <nav className="bg-blue-900 text-white px-6 py-4 flex justify-between items-center shadow-md">
            {/* Left - Logo */}
            <div className="flex items-center gap-6">
                <h1 className="text-xl font-bold">Nexus Portal</h1>
                <div className="flex gap-4">
                    <Link to="/dashboard" className="hover:text-blue-200 transition">
                        Dashboard
                    </Link>
                    <Link to="/documents" className="hover:text-blue-200 transition">
                        Documents
                    </Link>
                </div>
            </div>

            {/* Right - User info & logout */}
            <div className="flex items-center gap-4">
                <span className="text-sm">{user?.name}</span>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${getRoleBadgeColor(user?.role)}`}>
                    {user?.role?.toUpperCase()}
                </span>
                <button
                    onClick={handleLogout}
                    className="bg-white text-blue-900 px-3 py-1 rounded text-sm font-medium hover:bg-blue-100 transition"
                >
                    Logout
                </button>
            </div>
        </nav>
    );
}

export default Navbar;