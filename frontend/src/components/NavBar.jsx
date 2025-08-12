import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getQueueLength, triggerSync, isOnline } from '../utils/offline';

export default function NavBar() {
  const navigate = useNavigate();
  const access = localStorage.getItem('access');
  const [online, setOnline] = useState(isOnline());
  const [qlen, setQlen] = useState(getQueueLength());

  useEffect(() => {
    const onStatus = () => setOnline(isOnline());
    const onInterval = setInterval(() => setQlen(getQueueLength()), 3000);
    window.addEventListener('online', onStatus);
    window.addEventListener('offline', onStatus);
    return () => {
      window.removeEventListener('online', onStatus);
      window.removeEventListener('offline', onStatus);
      clearInterval(onInterval);
    };
  }, []);
  const onLogout = () => {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
    navigate('/login');
  };

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-light">
      <div className="container-fluid">
        <Link className="navbar-brand d-flex align-items-center gap-2" to="/">
          <i className="bi bi-people-fill"></i>
          <span>Programa Social</span>
        </Link>
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto">
            {access && (
              <>
                <li className="nav-item"><Link className="nav-link" to="/form"><i className="bi bi-ui-checks-grid me-1"></i>Formulário</Link></li>
                <li className="nav-item"><Link className="nav-link" to="/dashboard"><i className="bi bi-speedometer2 me-1"></i>Dashboard</Link></li>
                <li className="nav-item"><Link className="nav-link" to="/admin"><i className="bi bi-shield-lock me-1"></i>Admin</Link></li>
              </>
            )}
            {!access && (
              <>
                <li className="nav-item"><Link className="nav-link" to="/login"><i className="bi bi-box-arrow-in-right me-1"></i>Login</Link></li>
                <li className="nav-item"><Link className="nav-link" to="/register"><i className="bi bi-person-plus me-1"></i>Registrar</Link></li>
              </>
            )}
          </ul>
          {access && (
            <div className="d-flex align-items-center gap-2">
              <span className={`badge ${online ? 'bg-success' : 'bg-secondary'}`} title={online ? 'Online' : 'Offline'}>
                <i className={`bi ${online ? 'bi-wifi' : 'bi-wifi-off'} me-1`}></i>
                {online ? 'Online' : 'Offline'}
              </span>
              <span className="badge bg-info" title="Itens na fila de sincronização"><i className="bi bi-arrow-repeat me-1"></i>Fila: {qlen}</span>
              <button className="btn btn-sm btn-outline-primary" onClick={() => triggerSync()} disabled={!online || qlen === 0}>
                <i className="bi bi-cloud-upload me-1"></i>Sincronizar
              </button>
              <button className="btn btn-outline-danger" onClick={onLogout}><i className="bi bi-box-arrow-right me-1"></i>Sair</button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
