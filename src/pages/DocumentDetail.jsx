import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Navbar from '../components/Navbar';
import api from '../services/api';

function DocumentDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem('user'));
    const [document, setDocument] = useState(null);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState(false);

    useEffect(() => {
        fetchDocument();
    }, [id]);

    const fetchDocument = async () => {
        try {
            const response = await api.get(`/documents/${id}`);
            setDocument(response.data);
        } catch (err) {
            console.error('Error:', err);
            navigate('/documents');
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = async () => {
        try {
            const response = await api.get(`/documents/${id}/download`, {
                responseType: 'blob',
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = window.document.createElement('a');
            link.href = url;
            link.setAttribute('download', document.file_name);
            window.document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error('Download error:', err);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm('Are you sure you want to delete this document?')) return;

        setDeleting(true);
        try {
            await api.delete(`/documents/${id}`);
            navigate('/documents');
        } catch (err) {
            console.error('Delete error:', err);
            alert('Failed to delete document.');
        } finally {
            setDeleting(false);
        }
    };

    const canDelete = () => {
        if (!user || !document) return false;
        if (user.role === 'admin') return true;
        if (user.role === 'manager' && document.uploader?.id === user.id) return true;
        return false;
    };

    const getAccessBadge = (level) => {
        switch (level) {
            case 'public': return 'bg-green-100 text-green-800';
            case 'department': return 'bg-yellow-100 text-yellow-800';
            case 'private': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-100">
                <Navbar />
                <div className="text-center py-12 text-gray-500">Loading...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-100">
            <Navbar />

            <div className="max-w-3xl mx-auto px-6 py-8">
                <div className="bg-white rounded-lg shadow p-6">
                    {/* Header */}
                    <div className="flex items-center gap-3 mb-6">
                        <button
                            onClick={() => navigate('/documents')}
                            className="text-gray-500 hover:text-gray-700"
                        >
                            ← Back
                        </button>
                        <h2 className="text-2xl font-bold text-gray-800">Document Detail</h2>
                    </div>

                    {/* Document Info */}
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-xl font-bold text-gray-800">{document?.title}</h3>
                            <p className="text-gray-500 mt-1">{document?.description}</p>
                        </div>

                        <hr />

                        {/* Details Grid */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-gray-500">File Name</p>
                                <p className="font-medium">{document?.file_name}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">File Type</p>
                                <p className="font-medium uppercase">{document?.file_type}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">File Size</p>
                                <p className="font-medium">{formatFileSize(document?.file_size)}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Downloads</p>
                                <p className="font-medium">{document?.download_count} times</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Category</p>
                                <p className="font-medium">{document?.category?.title}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Department</p>
                                <p className="font-medium">{document?.department?.name}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Uploaded By</p>
                                <p className="font-medium">{document?.uploader?.name}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Access Level</p>
                                <span className={`text-xs px-2 py-1 rounded-full font-medium ${getAccessBadge(document?.access_level)}`}>
                                    {document?.access_level}
                                </span>
                            </div>
                        </div>

                        <hr />

                        {/* Action Buttons */}
                        <div className="flex gap-3">
                            <button
                                onClick={handleDownload}
                                className="bg-blue-900 text-white px-6 py-2 rounded-lg hover:bg-blue-800 transition"
                            >
                                Download
                            </button>

                            {canDelete() && (
                                <button
                                    onClick={() => navigate(`/documents/${id}/edit`)}
                                    className="bg-yellow-500 text-white px-6 py-2 rounded-lg hover:bg-yellow-600 transition"
                                >
                                    Edit
                                </button>
                            )}

                            {canDelete() && (
                                <button
                                    onClick={handleDelete}
                                    disabled={deleting}
                                    className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50 transition"
                                >
                                    {deleting ? 'Deleting...' : 'Delete'}
                                </button>
                            )}


                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default DocumentDetail;