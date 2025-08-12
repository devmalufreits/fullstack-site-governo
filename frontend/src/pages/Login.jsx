import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authApi } from '../services/api';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      const { data } = await authApi.loginByEmail(email, password);
      localStorage.setItem('access', data.access);
      localStorage.setItem('refresh', data.refresh);
      navigate('/dashboard');
    } catch (err) {
      setError('Falha no login. Verifique credenciais.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-12">
        <div className="hero d-flex align-items-center gap-2 mb-4">
          <i className="bi bi-box-arrow-in-right fs-3"></i>
          <div>
            <h5 className="m-0">Bem-vindo de volta</h5>
            <small>Entre com seu e-mail para acessar o sistema.</small>
          </div>
        </div>
      </div>
      <div className="col-12 col-md-6">
        <h3 className="mb-3"><i className="bi bi-person-circle me-2"></i>Login</h3>
        {error && <div className="alert alert-danger">{error}</div>}
        <form onSubmit={onSubmit}>
          <div className="mb-3">
            <label className="form-label">E-mail</label>
            <input type="email" className="form-control" value={email} onChange={(e)=>setEmail(e.target.value)} required />
          </div>
          <div className="mb-3">
            <label className="form-label">Senha</label>
            <input type="password" className="form-control" value={password} onChange={(e)=>setPassword(e.target.value)} required />
          </div>
          <button disabled={loading} className="btn btn-primary"><i className="bi bi-door-open me-2"></i>{loading ? 'Entrando...' : 'Entrar'}</button>
          <Link to="/register" className="btn btn-link ms-2">Registrar</Link>
        </form>
      </div>
    </div>
  );
}
