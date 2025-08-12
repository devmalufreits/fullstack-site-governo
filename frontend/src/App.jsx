import React, { useEffect } from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import InscriptionForm from './pages/InscriptionForm';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';
import NavBar from './components/NavBar';
import { processQueue, setupOnlineListener, setWorker } from './utils/offline';
import { inscriptionApi } from './services/api';

const isAuthenticated = () => !!localStorage.getItem('access');

function PrivateRoute({ children }) {
  return isAuthenticated() ? children : <Navigate to="/login" replace />;
}

export default function App() {
  useEffect(() => {
    const worker = async (item) => {
      if (item.action === 'create') {
        await inscriptionApi.create(item.payload);
      } else if (item.action === 'update' && item.id) {
        await inscriptionApi.update(item.id, item.payload);
      }
    };
    setWorker(worker);
    setupOnlineListener(worker);
    // Try to process on mount as well
    processQueue(worker);
    const id = setInterval(() => processQueue(worker), 15000);
    return () => clearInterval(id);
  }, []);

  return (
    <div>
      <NavBar />
      <div className="container py-3">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/form" element={<PrivateRoute><InscriptionForm /></PrivateRoute>} />
          <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
          <Route path="/admin" element={<PrivateRoute><Admin /></PrivateRoute>} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<div>404 - <Link to="/">Home</Link></div>} />
        </Routes>
      </div>
    </div>
  );
}
