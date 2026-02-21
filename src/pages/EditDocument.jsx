import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../services/api';

function EditDocument() {
    // Ambil ID dokumen dari URL browser
    const { id } = useParams();
    const navigate = useNavigate();

    // Setup state untuk dropdown dan loading
    const [categories, setCategories] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(false);      
    const [fetching, setFetching] = useState(true);     
    const [error, setError] = useState('');

    // State form data sedia ada yang kita nak edit nanti
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        category_id: '',
        department_id: '',
        access_level: 'public',
    });

    // Masa page load terus tarik data dokumen sedia ada & list untuk dropdown
    useEffect(() => {
        fetchDocument();
        fetchCategories();
        fetchDepartments();
    }, [id]); // Re-run kalau ID berubah

    // Tarik data spesifik dokumen ni dari backend untuk dipaparkan dalam form
    const fetchDocument = async () => {
        try {
            const response = await api.get(`/documents/${id}`);
            const doc = response.data;
            
            // Masukkan data asal dokumen ke dalam state formData
            setFormData({
                title: doc.title || '',
                description: doc.description || '',
                category_id: doc.category?.id || '',
                department_id: doc.department?.id || '',
                access_level: doc.access_level || 'public',
            });
        } catch (err) {
            console.error('Error:', err);
            // Kalau doc tak jumpa, redirect user semula ke list
            navigate('/documents');
        } finally {
            setFetching(false); // bila dah habis tarik data hilangkan loading screen
        }
    };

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

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // Submit edited guna PATCH dan hanya hantar object formData sahaja tak perlu multipart
    const handleSubmit = async () => {
        setLoading(true);
        setError('');

        try {
            await api.patch(`/documents/${id}`, formData);
            // Once save balik ke page detail dokumen tu
            navigate(`/documents/${id}`);
        } catch (err) {
            setError(err.response?.data?.message || 'Update failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <div className="min-h-screen bg-gray-100">
                <Navbar />
                <div className="text-center py-12 text-gray-500 font-['Poppins']">Loading data...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100 font-['Poppins']">
            <Navbar />

            <div className="max-w-2xl mx-auto px-6 py-8">
                <div className="bg-white rounded-lg shadow p-6">
                    {/* Header Section */}
                    <div className="flex items-center gap-3 mb-6">
                        <button
                            onClick={() => navigate(`/documents/${id}`)}
                            className="text-gray-500 hover:text-gray-700"
                        >
                            ← Back
                        </button>
                        <h2 className="text-2xl font-bold text-gray-800">✏️ Edit Document</h2>
                    </div>

                    {/* Mesej Error */}
                    {error && (
                        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
                            {error}
                        </div>
                    )}

                    {/* Form Input Fields */}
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
                            <select
                                name="department_id"
                                value={formData.department_id}
                                onChange={handleChange}
                                className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
                            >
                                <option value="">Select Department</option>
                                {departments.map(dept => (
                                    <option key={dept.id} value={dept.id}>{dept.name}</option>
                                ))}
                            </select>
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

                        {/* Reminder: Backend tak allow tukar file dalam function ni */}
                        <p className="text-sm text-gray-500 bg-gray-50 p-3 rounded">
                            ℹ️ Note: File cannot be changed. Only metadata can be edited.
                        </p>

                        {/* Action Buttons */}
                        <div className="flex gap-3 pt-2">
                            <button
                                onClick={handleSubmit}
                                disabled={loading}
                                className="flex-1 bg-blue-900 text-white py-2 rounded-lg font-medium hover:bg-blue-800 disabled:opacity-50 transition"
                            >
                                {loading ? 'Saving...' : '💾 Save Changes'}
                            </button>
                            <button
                                onClick={() => navigate(`/documents/${id}`)}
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

export default EditDocument;