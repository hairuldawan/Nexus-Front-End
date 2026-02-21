import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Documents from './pages/Documents.jsx';
import UploadDocument from './pages/UploadDocument.jsx';
import DocumentDetail from './pages/DocumentDetail.jsx';
import EditDocument from './pages/EditDocument.jsx';



// Halang user akses kalau takda token
// redirect semula ke /login
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');
  if (!token) {
    return <Navigate to="/login" />;
  }
  return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* public route - laluan yang bole akses oleh semua orang */}
        <Route path="/login" element={<Login />} />

        {
        /* protected rout laluan yang boleh akses oleh orang yang ada token */}
        <Route path="/dashboard" element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        } />
        <Route path="/documents" element={
          <ProtectedRoute>
            <Documents />
          </ProtectedRoute>
        } />
        <Route path="/documents/upload" element={
          <ProtectedRoute>
            <UploadDocument />
          </ProtectedRoute>
        } />

        <Route path="/documents/:id/edit" element={
          <ProtectedRoute>
            <EditDocument />
          </ProtectedRoute>
        } />

        <Route path="/documents/:id" element={
          <ProtectedRoute>
            <DocumentDetail />
          </ProtectedRoute>
        } />

        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;