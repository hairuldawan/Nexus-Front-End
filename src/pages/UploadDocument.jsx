import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../services/api';

function UploadDocument() {
    const navigate = useNavigate();
    
    // Ambil data user dari storage untuk check role/department
    const user = JSON.parse(localStorage.getItem('user'));
    
    // State simpan senarai dropdown dari API
    const [categories, setCategories] = useState([]);
    const [departments, setDepartments] = useState([]);
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Setup initial data form. Kalau user tu manager, department lock terus ke dept dia.
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category_id: '',
        department_id: user?.role === 'manager' ? user?.department_id : '',
        access_level: 'public',
        file: null,
    });

    // Load semua list kategori & department masa page mula2 buka
    useEffect(() => {
        fetchCategories();
        fetchDepartments();
    }, []);

    const fetchCategories = async () => {
        try {
            const response = await api.get('/categories');
            setCategories(response.data);
        } catch (err) {
            console.error('Error:', err);
        }
    };

    const fetchDepartments = async () => {
        try {
            const response = await api.get('/departments');
            setDepartments(response.data);
        } catch (err) {
            console.error('Error:', err);
        }
    };

    // Update bila user taip kat input
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Handle input file secara berasingan sebab bukan string
    const handleFileChange = (e) => {
        setFormData({ ...formData, file: e.target.files[0] });
    };

    const handleSubmit = async () => {
        setLoading(true);
        setError('');

        try {
            // Guna FormData sebab hantar file
            const data = new FormData();
            data.append('title', formData.title);
            data.append('description', formData.description);
            data.append('category_id', formData.category_id);
            data.append('department_id', formData.department_id);
            data.append('access_level', formData.access_level);
            data.append('file', formData.file);

            // POST data ke backend
            await api.post('/documents', data, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            // Berjaya upload, hantar user pergi list dokumen
            navigate('/documents');
        } catch (err) {
            // Kalau fail, tarik mesej error dari backend
            setError(err.response?.data?.message || 'Upload failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-100">
            <Navbar />

            <div className="max-w-2xl mx-auto px-6 py-8">
                <div className="bg-white rounded-lg shadow p-6">
                    {/* Header*/}
                    <div className="flex items-center gap-3 mb-6">
                        <button
                            onClick={() => navigate('/documents')}
                            className="text-gray-500 hover:text-gray-700"
                        >
                            ← Back
                        </button>
                        <h2 className="text-2xl font-bold text-gray-800">Upload Document</h2>
                    </div>

                    {/* error hanya muncul kalau ada error state */}
                    {error && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                            {error}
                        </div>
                    )}

                    {/* Form */}
                    <div className="space-y-4">
                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Title *</label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
                                placeholder="Document title"
                            />
                        </div>

                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={3}
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
                                placeholder="Document description"
                            />
                        </div>

                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Category *</label>
                            <select
                                name="category_id"
                                value={formData.category_id}
                                onChange={handleChange}
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
                            >
                                <option value="">Select Category</option>
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.title}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Department *</label>
                            {/* Disabled kalau user tu manager*/}
                            <select
                                name="department_id"
                                value={formData.department_id}
                                onChange={handleChange}
                                disabled={user?.role === 'manager'}
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500 disabled:bg-gray-100"
                            >
                                <option value="">Select Department</option>
                                {departments.map(dept => (
                                    <option key={dept.id} value={dept.id}>{dept.name}</option>
                                ))}
                            </select>
                            {user?.role === 'manager' && (
                                <p className="text-xs text-gray-500 mt-1">
                                    * Managers can only upload to their own department
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-gray-700 font-medium mb-2">Access Level *</label>
                            <select
                                name="access_level"
                                value={formData.access_level}
                                onChange={handleChange}
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
                            >
                                <option value="public">Public - Everyone can view</option>
                                <option value="department">Department - Same department only</option>
                                <option value="private">Private - Admin & uploader only</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-gray-700 font-medium mb-2">File *</label>
                            <input
                                type="file"
                                onChange={handleFileChange}
                                accept=".pdf,.docx,.xlsx,.jpg,.png"
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                Allowed: PDF, DOCX, XLSX, JPG, PNG (Max: 10MB)
                            </p>
                        </div>

                        {/* button upload dan cancel */}
                        <div className="flex gap-3 pt-2">
                            <button
                                onClick={handleSubmit}
                                disabled={loading}
                                className="flex-1 bg-green-600 text-white py-2 rounded-lg font-medium hover:bg-green-700 disabled:opacity-50 transition"
                            >
                                {loading ? 'Uploading...' : 'Upload Document'}
                            </button>
                            <button
                                onClick={() => navigate('/documents')}
                                className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-300 transition"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default UploadDocument;