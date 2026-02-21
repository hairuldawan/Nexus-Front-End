import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../services/api';

function Documents() {
    const navigate = useNavigate();
    
    // Ambil info user untuk check permission siapa boleh upload
    const user = JSON.parse(localStorage.getItem('user'));
    
    // State untuk simpan data dari API
    const [documents, setDocuments] = useState([]);
    const [categories, setCategories] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    
    // State untuk simpan apa yang user pilih kat bahagian filter/search
    const [filters, setFilters] = useState({
        search: '',
        category_id: '',
        department_id: '',
    });

    // Masa page mula2 load, tarik semua data yang patut ada
    useEffect(() => {
        fetchDocuments();
        fetchCategories();
        fetchDepartments();
    }, []);

    // Function tarik list dokumen.
    const fetchDocuments = async (params = {}) => {
        setLoading(true);
        try {
            // Hantar params (search/category) dalam URL sebagai query string
            const response = await api.get('/documents', { params });
            setDocuments(response.data.documents);
        } catch (err) {
            console.error('Error fetching documents:', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const response = await api.get('/categories');
            setCategories(response.data);
        } catch (err) {
            console.error('Error fetching categories:', err);
        }
    };

    const fetchDepartments = async () => {
        try {
            const response = await api.get('/departments');
            setDepartments(response.data);
        } catch (err) {
            console.error('Error fetching departments:', err);
        }
    };

    // Bila tekan search kumpulkan filter yang ada user guna shaja
    const handleSearch = () => {
        const params = {};
        if (filters.search) params.search = filters.search;
        if (filters.category_id) params.category_id = filters.category_id;
        if (filters.department_id) params.department_id = filters.department_id;
        fetchDocuments(params);
    };

    // Reset filter
    const handleReset = () => {
        setFilters({ search: '', category_id: '', department_id: '' });
        fetchDocuments();
    };

    // Helper untuk tentukan warna badge ikut tahap akses dokumen
    const getAccessBadge = (level) => {
        switch (level) {
            case 'public': return 'bg-green-100 text-green-800';
            case 'department': return 'bg-yellow-100 text-yellow-800';
            case 'private': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    // Tukar saiz file dari bytes ke KB/MB untuk user mudah faham
    const formatFileSize = (bytes) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    return (
        <div className="min-h-screen bg-gray-100 font-['Poppins']">
            <Navbar />

            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Title & Button Upload hanya Admin dan Manager namoak */}
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">Documents</h2>
                    {(user?.role === 'admin' || user?.role === 'manager') && (
                        <button
                            onClick={() => navigate('/documents/upload')}
                            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition font-medium"
                        >
                            Upload Document
                        </button>
                    )}
                </div>

                {/* Update filter secara realtime */}
                <div className="bg-white rounded-lg shadow p-4 mb-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <input
                            type="text"
                            placeholder="Search documents..."
                            value={filters.search}
                            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                            className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
                        />
                        <select
                            value={filters.category_id}
                            onChange={(e) => setFilters({ ...filters, category_id: e.target.value })}
                            className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
                        >
                            <option value="">All Categories</option>
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.title}</option>
                            ))}
                        </select>
                        <select
                            value={filters.department_id}
                            onChange={(e) => setFilters({ ...filters, department_id: e.target.value })}
                            className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-blue-500"
                        >
                            <option value="">All Departments</option>
                            {departments.map(dept => (
                                <option key={dept.id} value={dept.id}>{dept.name}</option>
                            ))}
                        </select>
                        <div className="flex gap-2">
                            <button
                                onClick={handleSearch}
                                className="flex-1 bg-blue-900 text-white px-4 py-2 rounded-lg hover:bg-blue-800 transition"
                            >
                                Search
                            </button>
                            <button
                                onClick={handleReset}
                                className="flex-1 bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300 transition"
                            >
                                Reset
                            </button>
                        </div>
                    </div>
                </div>

                {/* Loop data dokumen dalam baris table */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    {loading ? (
                        <div className="text-center py-12 text-gray-500">Loading documents...</div>
                    ) : documents.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">No documents found.</div>
                    ) : (
                        <table className="w-full">
                            <thead className="bg-blue-900 text-white text-sm">
                                <tr>
                                    <th className="px-4 py-3 text-left">Title</th>
                                    <th className="px-4 py-3 text-left">Category</th>
                                    <th className="px-4 py-3 text-left">Department</th>
                                    <th className="px-4 py-3 text-left">Access</th>
                                    <th className="px-4 py-3 text-left">Size</th>
                                    <th className="px-4 py-3 text-left">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {documents.map((doc, index) => (
                                    <tr key={doc.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50 hover:bg-blue-50 transition'}>
                                        <td className="px-4 py-3">
                                            <p className="font-medium text-gray-800">{doc.title}</p>
                                            <p className="text-[10px] text-gray-400 uppercase tracking-wider">{doc.file_name}</p>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-600">
                                            {doc.category?.title}
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-600">
                                            {doc.department?.name}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`text-[11px] px-2 py-1 rounded-full font-bold uppercase ${getAccessBadge(doc.access_level)}`}>
                                                {doc.access_level}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-gray-600">
                                            {formatFileSize(doc.file_size)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <button
                                                onClick={() => navigate(`/documents/${doc.id}`)}
                                                className="bg-blue-900 text-white px-4 py-1.5 rounded-md text-sm hover:bg-blue-800 transition shadow-sm"
                                            >
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* Show total dokument */}
                {!loading && (
                    <p className="text-gray-500 text-sm mt-3 italic">
                        Showing {documents.length} document(s)
                    </p>
                )}
            </div>
        </div>
    );
}

export default Documents;